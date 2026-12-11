/**
 * @license Apache-2.0
 * Developer: Suhail Akhtar (https://suhail.top)
 * OmniView Dedicated Media Gallery & Lightbox Studio
 * Supports seamless Arrow Key (← / →) navigation, Slideshow, Filmstrip Carousel,
 * Grid Gallery View, and unified Image/Video/Audio playback.
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  Video as VideoIcon,
  Music as MusicIcon,
  Maximize2,
  Minimize2,
  Play,
  Pause,
  RotateCw,
  ZoomIn,
  ZoomOut,
  Grid,
  Sliders,
  Download,
  Info,
  X,
  Move,
  Volume2,
  VolumeX,
  Clock,
  Layers,
  RefreshCw,
  Sun,
  Eye,
  Film,
  Music
} from 'lucide-react';
import { TabFile } from '../../types/file';
import { formatFileSize } from '../../services/fileDetector';

interface MediaGalleryViewerProps {
  mediaFiles: TabFile[];
  currentIndex: number;
  isOpen: boolean;
  onClose: () => void;
  onSelectIndex: (index: number) => void;
  onNavigate: (direction: 'prev' | 'next') => void;
  onDownloadFile?: (id: string) => void;
}

export const MediaGalleryViewer: React.FC<MediaGalleryViewerProps> = ({
  mediaFiles,
  currentIndex,
  isOpen,
  onClose,
  onSelectIndex,
  onNavigate,
  onDownloadFile
}) => {
  const currentFile = mediaFiles[currentIndex] || null;

  // View & Lightbox Mode States
  const [viewMode, setViewMode] = useState<'stage' | 'grid'>('stage');
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showMetadata, setShowMetadata] = useState<boolean>(false);
  const [showFilmstrip, setShowFilmstrip] = useState<boolean>(true);

  // Image Specific States
  const [zoom, setZoom] = useState<number>(100);
  const [rotation, setRotation] = useState<number>(0);
  const [background, setBackground] = useState<'checker' | 'dark' | 'light'>('dark');
  const [inverted, setInverted] = useState<boolean>(false);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [imgDimensions, setImgDimensions] = useState<{ width: number; height: number } | null>(null);

  // Slideshow States
  const [isSlideshowActive, setIsSlideshowActive] = useState<boolean>(false);
  const [slideshowInterval, setSlideshowInterval] = useState<number>(3); // seconds
  const [slideshowProgress, setSlideshowProgress] = useState<number>(0);
  const slideshowTimerRef = useRef<NodeJS.Timeout | null>(null);
  const progressTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Media (Video / Audio) States
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [volume, setVolume] = useState<number>(1);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const mediaRef = useRef<HTMLMediaElement | null>(null);
  const filmstripRef = useRef<HTMLDivElement | null>(null);

  // Reset transforms whenever active image changes
  useEffect(() => {
    setZoom(100);
    setRotation(0);
    setInverted(false);
    setPan({ x: 0, y: 0 });
    setImgDimensions(null);
    setIsPlaying(false);
    setCurrentTime(0);
  }, [currentIndex]);

  // Scroll active filmstrip item into view
  useEffect(() => {
    if (filmstripRef.current && showFilmstrip) {
      const activeEl = filmstripRef.current.children[currentIndex] as HTMLElement;
      if (activeEl) {
        activeEl.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
          inline: 'center'
        });
      }
    }
  }, [currentIndex, showFilmstrip]);

  // Handle Keyboard Navigation
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!isOpen) return;

      const target = e.target as HTMLElement;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onNavigate('prev');
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        onNavigate('next');
      } else if (e.key === 'Escape') {
        e.preventDefault();
        if (isFullscreen) {
          setIsFullscreen(false);
        } else {
          onClose();
        }
      } else if (e.key === ' ') {
        e.preventDefault();
        if (currentFile?.category === 'image') {
          setIsSlideshowActive(prev => !prev);
        } else if (mediaRef.current) {
          if (mediaRef.current.paused) {
            mediaRef.current.play().catch(() => {});
            setIsPlaying(true);
          } else {
            mediaRef.current.pause();
            setIsPlaying(false);
          }
        }
      } else if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        setIsFullscreen(prev => !prev);
      } else if (e.key.toLowerCase() === 'r' && currentFile?.category === 'image') {
        e.preventDefault();
        setRotation(r => (r + 90) % 360);
      } else if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        setZoom(z => Math.min(1000, z + 25));
      } else if (e.key === '-') {
        e.preventDefault();
        setZoom(z => Math.max(10, z - 25));
      }
    },
    [isOpen, onNavigate, onClose, isFullscreen, currentFile]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  // Slideshow Logic
  useEffect(() => {
    if (!isSlideshowActive || !isOpen || mediaFiles.length <= 1) {
      if (slideshowTimerRef.current) clearInterval(slideshowTimerRef.current);
      if (progressTimerRef.current) clearInterval(progressTimerRef.current);
      setSlideshowProgress(0);
      return;
    }

    setSlideshowProgress(0);
    const stepMs = 50;
    const totalMs = slideshowInterval * 1000;
    let elapsed = 0;

    progressTimerRef.current = setInterval(() => {
      elapsed += stepMs;
      setSlideshowProgress(Math.min(100, (elapsed / totalMs) * 100));
    }, stepMs);

    slideshowTimerRef.current = setInterval(() => {
      onNavigate('next');
      elapsed = 0;
    }, totalMs);

    return () => {
      if (slideshowTimerRef.current) clearInterval(slideshowTimerRef.current);
      if (progressTimerRef.current) clearInterval(progressTimerRef.current);
    };
  }, [isSlideshowActive, isOpen, slideshowInterval, mediaFiles.length, currentIndex, onNavigate]);

  if (!isOpen || !currentFile) return null;

  // Resolve Image/Media Source URL
  const getMediaSource = (file: TabFile) => {
    if (file.objectUrl) return file.objectUrl;
    if (file.dataUrl) return file.dataUrl;
    if (file.textContent && file.textContent.trim().startsWith('<svg')) {
      return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(file.textContent)}`;
    }
    return '';
  };

  const currentSource = getMediaSource(currentFile);
  const isImage = currentFile.category === 'image';
  const isVideo = currentFile.category === 'video';
  const isAudio = currentFile.category === 'audio';

  // Mouse Drag Panning for Images
  const handleWheel = (e: React.WheelEvent) => {
    if (!isImage) return;
    e.preventDefault();
    const zoomFactor = e.deltaY < 0 ? 1.15 : 0.85;
    setZoom(prev => Math.min(1000, Math.max(10, Math.round(prev * zoomFactor))));
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!isImage || e.button !== 0) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPan({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const formatTime = (seconds: number) => {
    if (isNaN(seconds) || seconds < 0) return '0:00';
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div
      ref={containerRef}
      className={`fixed inset-0 z-50 flex flex-col bg-[#080A0E] text-slate-100 font-sans select-none overflow-hidden animate-in fade-in duration-150 ${
        isFullscreen ? 'p-0' : 'p-2 sm:p-3'
      }`}
    >
      {/* Top Header Bar */}
      <div className="flex items-center justify-between px-3.5 py-2 bg-[#12151C] border border-[#1F2430] rounded-[8px] shrink-0 gap-3 z-30 shadow-[inset_0_1px_0_rgba(255,255,255,0.045)]">
        {/* Left: Category & Media File Info */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-2 px-2.5 py-1 rounded-md bg-white/[0.04] border border-white/10 text-slate-200 text-xs font-medium shrink-0 whitespace-nowrap">
            {isImage && <ImageIcon className="w-3.5 h-3.5 text-primary" />}
            {isVideo && <VideoIcon className="w-3.5 h-3.5 text-primary" />}
            {isAudio && <MusicIcon className="w-3.5 h-3.5 text-emerald-400" />}
            <span className="capitalize">{currentFile.category} Studio</span>
          </div>

          <div className="flex flex-col min-w-0">
            <span className="font-display text-sm font-semibold text-slate-100 truncate max-w-[200px] sm:max-w-md">
              {currentFile.name}
            </span>
            <div className="flex items-center gap-2 text-[11px] text-slate-400 font-mono tabular-nums">
              <span>{formatFileSize(currentFile.size)}</span>
              <span className="text-slate-600">·</span>
              <span className="text-slate-200 font-medium">
                {currentIndex + 1} of {mediaFiles.length}
              </span>
              {imgDimensions && (
                <>
                  <span className="text-slate-600">·</span>
                  <span>{imgDimensions.width} × {imgDimensions.height} px</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Center: Quick Prev / Next Arrow Switcher & Counter */}
        <div className="hidden md:flex items-center gap-1 bg-[#0B0D12] px-1.5 py-1 rounded-[6px] border border-[#1F2430]">
          <button
            onClick={() => onNavigate('prev')}
            className="p-1.5 hover:bg-white/10 text-slate-300 hover:text-white rounded-md transition-colors cursor-pointer"
            title="Previous Media File (Left Arrow ←)"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <span className="text-xs font-mono tabular-nums font-medium px-2 text-slate-200">
            {currentIndex + 1} / {mediaFiles.length}
          </span>

          <button
            onClick={() => onNavigate('next')}
            className="p-1.5 hover:bg-white/10 text-slate-300 hover:text-white rounded-md transition-colors cursor-pointer"
            title="Next Media File (Right Arrow →)"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Right: Studio Controls (Grid View, Slideshow, Filmstrip, Fullscreen, Close) */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* View Mode Toggle (Stage / Grid) */}
          <div className="flex items-center bg-[#0B0D12] p-0.5 rounded-[6px] border border-[#1F2430]">
            <button
              onClick={() => setViewMode('stage')}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                viewMode === 'stage'
                  ? 'bg-primary text-primary-foreground'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Lightbox Stage View"
            >
              <Eye className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Stage</span>
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                viewMode === 'grid'
                  ? 'bg-primary text-primary-foreground'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Gallery Grid View"
            >
              <Grid className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Grid</span>
            </button>
          </div>

          {/* Slideshow Toggle for Images */}
          {isImage && (
            <button
              onClick={() => setIsSlideshowActive(!isSlideshowActive)}
              className={`px-2.5 py-1.5 rounded-[6px] text-xs font-medium flex items-center gap-1.5 border transition-colors cursor-pointer whitespace-nowrap ${
                isSlideshowActive
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                  : 'bg-[#0B0D12] text-slate-300 border-[#1F2430] hover:bg-white/5'
              }`}
              title="Auto-Play Media Slideshow (Spacebar)"
            >
              <Clock className="w-3.5 h-3.5 text-emerald-400" />
              <span>{isSlideshowActive ? 'Playing' : 'Slideshow'}</span>
            </button>
          )}

          {/* Filmstrip Toggle */}
          <button
            onClick={() => setShowFilmstrip(!showFilmstrip)}
            className={`w-8 h-8 flex items-center justify-center rounded-[6px] border transition-colors cursor-pointer ${
              showFilmstrip
                ? 'bg-accent text-primary border-primary/40'
                : 'bg-[#0B0D12] text-slate-400 border-[#1F2430] hover:text-white'
            }`}
            title="Toggle Filmstrip Carousel"
          >
            <Layers className="w-4 h-4" />
          </button>

          {/* Metadata Inspector Toggle */}
          <button
            onClick={() => setShowMetadata(!showMetadata)}
            className={`w-8 h-8 flex items-center justify-center rounded-[6px] border transition-colors cursor-pointer ${
              showMetadata
                ? 'bg-primary text-primary-foreground border-primary'
                : 'bg-[#0B0D12] text-slate-400 border-[#1F2430] hover:text-white'
            }`}
            title="Toggle Media Metadata"
          >
            <Info className="w-4 h-4" />
          </button>

          {/* Download File */}
          <button
            onClick={() => onDownloadFile && onDownloadFile(currentFile.id)}
            className="w-8 h-8 flex items-center justify-center bg-[#0B0D12] hover:bg-white/10 text-slate-300 hover:text-white rounded-[6px] border border-[#1F2430] transition-colors cursor-pointer"
            title="Download Media File"
          >
            <Download className="w-4 h-4" />
          </button>

          {/* Fullscreen Toggle */}
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="w-8 h-8 flex items-center justify-center bg-[#0B0D12] hover:bg-white/10 text-slate-300 hover:text-white rounded-[6px] border border-[#1F2430] transition-colors cursor-pointer"
            title="Toggle Fullscreen Cinema Mode (Key F)"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          {/* Close Lightbox */}
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center bg-[#0B0D12] hover:bg-rose-500/20 text-slate-300 hover:text-rose-300 rounded-[6px] border border-[#1F2430] hover:border-rose-500/40 transition-colors cursor-pointer"
            title="Close Lightbox (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Slideshow Progress Bar */}
      {isSlideshowActive && (
        <div className="w-full bg-[#12151C] h-0.5 overflow-hidden shrink-0 mt-1.5">
          <div
            className="bg-emerald-400 h-full transition-all duration-75 ease-linear"
            style={{ width: `${slideshowProgress}%` }}
          />
        </div>
      )}

      {/* Main Interactive Stage Body */}
      <div className="flex-1 min-h-0 min-w-0 flex overflow-hidden relative my-2 rounded-[8px] border border-[#1F2430] bg-[#0B0D12]">
        {viewMode === 'grid' ? (
          /* Thumbnail Grid View */
          <div className="flex-1 p-5 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5 custom-scrollbar">
            {mediaFiles.map((item, idx) => {
              const src = getMediaSource(item);
              const isActive = idx === currentIndex;
              return (
                <div
                  key={item.id}
                  onClick={() => {
                    onSelectIndex(idx);
                    setViewMode('stage');
                  }}
                  className={`group relative flex flex-col bg-[#12151C] rounded-[8px] border overflow-hidden cursor-pointer transition-colors ${
                    isActive
                      ? 'border-primary ring-2 ring-primary/30'
                      : 'border-[#1F2430] hover:border-slate-600'
                  }`}
                >
                  <div className="aspect-video w-full bg-[#080A0E] flex items-center justify-center overflow-hidden relative">
                    {item.category === 'image' && src ? (
                      <img src={src} alt={item.name} className="w-full h-full object-cover" />
                    ) : item.category === 'video' && src ? (
                      <video src={src} className="w-full h-full object-cover pointer-events-none" />
                    ) : (
                      <div className="flex flex-col items-center justify-center text-slate-500">
                        {item.category === 'audio' ? (
                          <MusicIcon className="w-7 h-7 text-emerald-400" />
                        ) : (
                          <Film className="w-7 h-7 text-primary" />
                        )}
                      </div>
                    )}
                    <div className="absolute top-2 left-2 px-1.5 py-0.5 rounded bg-black/75 text-[10px] font-mono tabular-nums text-slate-200 flex items-center gap-1 border border-white/10">
                      {item.category === 'image' && <ImageIcon className="w-3 h-3 text-sky-400" />}
                      {item.category === 'video' && <VideoIcon className="w-3 h-3 text-primary" />}
                      {item.category === 'audio' && <MusicIcon className="w-3 h-3 text-emerald-400" />}
                      <span>#{idx + 1}</span>
                    </div>
                  </div>
                  <div className="p-2.5 flex flex-col bg-[#12151C]">
                    <span className="text-xs font-medium text-slate-200 truncate">{item.name}</span>
                    <span className="text-[10px] text-slate-400 font-mono tabular-nums mt-0.5">{formatFileSize(item.size)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Single Item Stage View */
          <div className="flex-1 flex min-h-0 min-w-0 overflow-hidden relative">
            {/* Left Chevron Button Overlay */}
            <button
              onClick={() => onNavigate('prev')}
              className="absolute left-4 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-[6px] bg-[#12151C]/90 hover:bg-primary text-zinc-200 hover:text-primary-foreground border border-white/15 transition-colors flex items-center justify-center cursor-pointer group"
              title="Previous Media File (← Arrow Left)"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            {/* Center Media Canvas */}
            <div
              onWheel={handleWheel}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              className={`flex-1 flex items-center justify-center p-4 overflow-hidden relative select-none ${
                isImage
                  ? background === 'checker'
                    ? 'bg-[radial-gradient(#3f3f46_1px,transparent_1px)] [background-size:16px_16px] bg-[#0B0D12]'
                    : background === 'light'
                    ? 'bg-zinc-100'
                    : 'bg-[#080A0E]'
                  : 'bg-[#080A0E]'
              }`}
            >
              {isImage && currentSource ? (
                <div
                  style={{
                    transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom / 100}) rotate(${rotation}deg)`,
                    filter: inverted ? 'invert(1)' : 'none',
                    transition: isDragging ? 'none' : 'transform 0.1s ease-out'
                  }}
                  className="inline-block transform-gpu cursor-grab active:cursor-grabbing"
                >
                  <img
                    src={currentSource}
                    alt={currentFile.name}
                    onLoad={e => {
                      const img = e.currentTarget;
                      setImgDimensions({ width: img.naturalWidth, height: img.naturalHeight });
                    }}
                    draggable={false}
                    className="max-w-full max-h-[75vh] object-contain rounded-[6px] border border-white/10 pointer-events-none"
                  />
                </div>
              ) : isVideo && currentSource ? (
                <div className="w-full h-full max-w-5xl flex items-center justify-center p-2">
                  <video
                    ref={el => { mediaRef.current = el; }}
                    src={currentSource}
                    controls
                    autoPlay
                    onTimeUpdate={() => {
                      if (mediaRef.current) setCurrentTime(mediaRef.current.currentTime);
                    }}
                    onLoadedMetadata={() => {
                      if (mediaRef.current) setDuration(mediaRef.current.duration);
                    }}
                    className="max-w-full max-h-[75vh] rounded-[8px] border border-[#1F2430]"
                  />
                </div>
              ) : isAudio && currentSource ? (
                <div className="flex flex-col items-center justify-center p-8 bg-[#12151C] rounded-[8px] border border-[#1F2430] max-w-lg w-full space-y-6">
                  <div className="w-20 h-20 rounded-[8px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                    <MusicIcon className="w-10 h-10" />
                  </div>
                  <div className="text-center space-y-1 w-full">
                    <h3 className="font-display text-lg font-semibold text-zinc-100 truncate px-4">{currentFile.name}</h3>
                    <p className="text-xs text-zinc-400 font-mono tabular-nums">Audio Track · {formatFileSize(currentFile.size)}</p>
                  </div>
                  <audio
                    ref={el => { mediaRef.current = el; }}
                    src={currentSource}
                    controls
                    autoPlay
                    className="w-full"
                  />
                </div>
              ) : (
                <div className="text-zinc-500 text-sm">Loading media asset...</div>
              )}

              {/* Arrow Key Visual Cues Guide */}
              <div className="absolute bottom-3 left-4 bg-[#12151C]/95 text-zinc-300 text-[11px] font-mono px-2.5 py-1 rounded-md border border-white/10 flex items-center gap-2 pointer-events-none">
                <span className="text-zinc-100 font-medium">← / → Navigate</span>
                <span className="text-zinc-600">·</span>
                <span className="text-emerald-400 font-medium">Space Play/Slideshow</span>
                <span className="text-zinc-600">·</span>
                <span className="text-zinc-300">Esc Exit</span>
              </div>
            </div>

            {/* Right Chevron Button Overlay */}
            <button
              onClick={() => onNavigate('next')}
              className="absolute right-4 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-[6px] bg-[#12151C]/90 hover:bg-primary text-zinc-200 hover:text-primary-foreground border border-white/15 transition-colors flex items-center justify-center cursor-pointer group"
              title="Next Media File (→ Arrow Right)"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            {/* Optional Metadata Inspector Panel */}
            {showMetadata && (
              <div className="w-72 bg-[#12151C] border-l border-[#1F2430] p-4 space-y-4 overflow-y-auto text-xs font-mono text-zinc-300 shrink-0">
                <h4 className="font-display font-semibold text-zinc-100 flex items-center gap-2 text-xs border-b border-[#1F2430] pb-2">
                  <Info className="w-3.5 h-3.5 text-primary" />
                  <span>File Metadata</span>
                </h4>
                <div className="space-y-2.5 tabular-nums">
                  <div className="flex justify-between border-b border-[#1F2430] pb-1.5 gap-2">
                    <span className="text-zinc-500">File Name</span>
                    <span className="font-medium text-zinc-100 truncate max-w-[130px]" title={currentFile.name}>
                      {currentFile.name}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-[#1F2430] pb-1.5 gap-2">
                    <span className="text-zinc-500">Category</span>
                    <span className="capitalize text-zinc-200 font-medium">{currentFile.category}</span>
                  </div>
                  <div className="flex justify-between border-b border-[#1F2430] pb-1.5 gap-2">
                    <span className="text-zinc-500">Size</span>
                    <span className="text-zinc-200">{formatFileSize(currentFile.size)}</span>
                  </div>
                  <div className="flex justify-between border-b border-[#1F2430] pb-1.5 gap-2">
                    <span className="text-zinc-500">Extension</span>
                    <span className="uppercase text-zinc-200">{currentFile.extension || 'N/A'}</span>
                  </div>
                  {imgDimensions && (
                    <div className="flex justify-between border-b border-[#1F2430] pb-1.5 gap-2">
                      <span className="text-zinc-500">Resolution</span>
                      <span className="text-zinc-200">{imgDimensions.width} × {imgDimensions.height}</span>
                    </div>
                  )}
                  {duration > 0 && (
                    <div className="flex justify-between border-b border-[#1F2430] pb-1.5 gap-2">
                      <span className="text-zinc-500">Duration</span>
                      <span className="text-zinc-200">{formatTime(duration)}</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Interactive Filmstrip Carousel */}
      {showFilmstrip && mediaFiles.length > 1 && (
        <div
          ref={filmstripRef}
          className="flex items-center gap-2 p-2 bg-[#12151C] border border-[#1F2430] rounded-[8px] overflow-x-auto custom-scrollbar shrink-0 z-30 max-h-24"
        >
          {mediaFiles.map((item, idx) => {
            const src = getMediaSource(item);
            const isActive = idx === currentIndex;
            return (
              <button
                key={item.id}
                onClick={() => onSelectIndex(idx)}
                className={`relative flex items-center gap-2 px-2.5 py-1.5 rounded-[6px] border transition-colors shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-accent border-primary text-white ring-1 ring-primary/40'
                    : 'bg-[#0B0D12] border-[#1F2430] text-zinc-400 hover:text-zinc-200 hover:border-zinc-700'
                }`}
              >
                <div className="w-8 h-8 rounded-md bg-[#12151C] border border-[#1F2430] overflow-hidden flex items-center justify-center shrink-0">
                  {item.category === 'image' && src ? (
                    <img src={src} alt={item.name} className="w-full h-full object-cover" />
                  ) : item.category === 'video' ? (
                    <VideoIcon className="w-4 h-4 text-primary" />
                  ) : (
                    <MusicIcon className="w-4 h-4 text-emerald-400" />
                  )}
                </div>
                <div className="flex flex-col text-left max-w-[105px] min-w-0">
                  <span className="text-xs font-medium truncate">{item.name}</span>
                  <span className="text-[10px] font-mono tabular-nums text-zinc-500">#{idx + 1}</span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
