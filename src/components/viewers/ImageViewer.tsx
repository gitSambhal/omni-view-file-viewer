/**
 * @license Apache-2.0
 * Developer: Suhail Akhtar (https://suhail.top)
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  Image as ImageIcon,
  ZoomIn,
  ZoomOut,
  RotateCw,
  RefreshCw,
  Sun,
  Sliders,
  Info,
  Download,
  Move,
  ChevronLeft,
  ChevronRight,
  Maximize2
} from 'lucide-react';
import { formatFileSize } from '../../services/fileDetector';
import { TabFile } from '../../types/file';

interface ImageViewerProps {
  objectUrl?: string;
  dataUrl?: string;
  arrayBuffer?: ArrayBuffer;
  textContent?: string;
  filename: string;
  size: number;
  allMediaTabs?: TabFile[];
  currentMediaIndex?: number;
  onNavigateMedia?: (direction: 'prev' | 'next') => void;
  onOpenGalleryMode?: () => void;
}

export const ImageViewer: React.FC<ImageViewerProps> = ({
  objectUrl,
  dataUrl,
  arrayBuffer,
  textContent,
  filename,
  size,
  allMediaTabs = [],
  currentMediaIndex = -1,
  onNavigateMedia,
  onOpenGalleryMode
}) => {
  const [imgSrc, setImgSrc] = useState<string>('');
  const [zoom, setZoom] = useState<number>(100);
  const [rotation, setRotation] = useState<number>(0);
  const [background, setBackground] = useState<'checker' | 'dark' | 'light'>('checker');
  const [inverted, setInverted] = useState<boolean>(false);
  const [dimensions, setDimensions] = useState<{ width: number; height: number } | null>(null);
  const [showMetadata, setShowMetadata] = useState<boolean>(false);

  // Drag Panning state
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (objectUrl) {
      setImgSrc(objectUrl);
    } else if (dataUrl) {
      setImgSrc(dataUrl);
    } else if (textContent && textContent.trim().startsWith('<svg')) {
      const blob = new Blob([textContent], { type: 'image/svg+xml' });
      const url = URL.createObjectURL(blob);
      setImgSrc(url);
      return () => URL.revokeObjectURL(url);
    } else if (arrayBuffer) {
      const blob = new Blob([arrayBuffer]);
      const url = URL.createObjectURL(blob);
      setImgSrc(url);
      return () => URL.revokeObjectURL(url);
    }
  }, [objectUrl, dataUrl, textContent, arrayBuffer]);

  // Keyboard navigation listener (Arrow keys)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === 'ArrowLeft' && onNavigateMedia) {
        e.preventDefault();
        onNavigateMedia('prev');
      } else if (e.key === 'ArrowRight' && onNavigateMedia) {
        e.preventDefault();
        onNavigateMedia('next');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onNavigateMedia]);

  // Handle Mouse Wheel Zooming
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const zoomFactor = e.deltaY < 0 ? 1.15 : 0.85;
    setZoom(prevZoom => {
      const newZoom = Math.min(1000, Math.max(10, Math.round(prevZoom * zoomFactor)));
      return newZoom;
    });
  };

  // Mouse Drag Panning
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return; // Left click only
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

  const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    setDimensions({ width: img.naturalWidth, height: img.naturalHeight });
  };

  const handleReset = () => {
    setZoom(100);
    setRotation(0);
    setInverted(false);
    setPan({ x: 0, y: 0 });
  };

  const hasMultipleMedia = allMediaTabs.length > 1;

  return (
    <div className="flex flex-col flex-1 h-full min-h-0 min-w-0 bg-background text-foreground overflow-hidden select-none transition-colors">
      {/* Image Header Controls */}
      <div className="flex flex-wrap items-center justify-between px-3 py-1.5 bg-card border-b border-border gap-2 min-h-[38px]">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground whitespace-nowrap">
            <ImageIcon className="w-3.5 h-3.5 text-primary shrink-0" />
            <span>Image Studio</span>
          </div>
          {dimensions && (
            <>
              <span className="text-border hidden sm:inline">·</span>
              <span className="text-xs text-muted-foreground font-mono tabular-nums hidden sm:inline">
                {dimensions.width} × {dimensions.height} px
              </span>
            </>
          )}

          {/* Quick Arrow Key Navigation Switcher if multiple media files exist */}
          {hasMultipleMedia && onNavigateMedia && (
            <div className="flex items-center gap-1 bg-muted/80 px-1.5 py-0.5 rounded-md border border-border text-xs shrink-0">
              <button
                onClick={() => onNavigateMedia('prev')}
                className="p-1 hover:bg-card text-muted-foreground hover:text-foreground rounded transition-colors cursor-pointer"
                title="Previous Media File (← Arrow Left)"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="font-mono tabular-nums text-[11px] font-medium text-foreground px-1">
                {currentMediaIndex + 1} / {allMediaTabs.length}
              </span>
              <button
                onClick={() => onNavigateMedia('next')}
                className="p-1 hover:bg-card text-muted-foreground hover:text-foreground rounded transition-colors cursor-pointer"
                title="Next Media File (→ Arrow Right)"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {/* Launch Lightbox Gallery Mode */}
          {onOpenGalleryMode && (
            <button
              onClick={onOpenGalleryMode}
              className="flex items-center gap-1.5 px-2.5 h-7 bg-accent hover:bg-accent/80 text-accent-foreground border border-primary/25 rounded-md text-xs font-medium cursor-pointer transition-colors whitespace-nowrap shrink-0"
              title="Open Dedicated Fullscreen Media Lightbox Studio"
            >
              <Maximize2 className="w-3.5 h-3.5 text-primary" />
              <span>Media Studio</span>
            </button>
          )}

          {/* Zoom controls */}
          <div className="flex items-center bg-muted/80 rounded-md border border-border p-0.5 shrink-0">
            <button
              onClick={() => setZoom(z => Math.max(10, z - 25))}
              className="p-1 hover:bg-card rounded text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>

            <span className="text-xs font-mono tabular-nums text-foreground w-12 text-center">
              {zoom}%
            </span>

            <button
              onClick={() => setZoom(z => Math.min(1000, z + 25))}
              className="p-1 hover:bg-card rounded text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Rotate */}
          <button
            onClick={() => setRotation(r => (r + 90) % 360)}
            className="w-7 h-7 flex items-center justify-center bg-muted/80 hover:bg-muted text-muted-foreground hover:text-foreground rounded-md border border-border cursor-pointer transition-colors"
            title="Rotate 90°"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>

          {/* Canvas Background toggle */}
          <button
            onClick={() => setBackground(b => (b === 'checker' ? 'dark' : b === 'dark' ? 'light' : 'checker'))}
            className="w-7 h-7 flex items-center justify-center bg-muted/80 hover:bg-muted text-muted-foreground hover:text-foreground rounded-md border border-border cursor-pointer transition-colors"
            title="Change Canvas Background (Checkerboard / Dark / Light)"
          >
            <Sun className="w-3.5 h-3.5" />
          </button>

          {/* Invert */}
          <button
            onClick={() => setInverted(!inverted)}
            className={`w-7 h-7 flex items-center justify-center rounded-md border transition-colors cursor-pointer ${
              inverted
                ? 'bg-primary text-primary-foreground border-primary'
                : 'bg-muted/80 text-muted-foreground hover:text-foreground hover:bg-muted border-border'
            }`}
            title="Invert Colors"
          >
            <Sliders className="w-3.5 h-3.5" />
          </button>

          {/* Metadata */}
          <button
            onClick={() => setShowMetadata(!showMetadata)}
            className={`w-7 h-7 flex items-center justify-center rounded-md border transition-colors cursor-pointer ${
              showMetadata
                ? 'bg-primary text-primary-foreground border-primary'
                : 'bg-muted/80 text-muted-foreground hover:text-foreground hover:bg-muted border-border'
            }`}
            title="Toggle Metadata Inspector"
          >
            <Info className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={handleReset}
            className="w-7 h-7 flex items-center justify-center bg-muted/80 hover:bg-muted text-muted-foreground hover:text-foreground rounded-md border border-border cursor-pointer transition-colors"
            title="Reset Zoom & Pan"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>

          <a
            href={imgSrc}
            download={filename}
            className="flex items-center gap-1.5 px-2.5 h-7 bg-primary hover:bg-primary/90 text-primary-foreground rounded-md text-xs font-medium transition-colors cursor-pointer shadow-2xs whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download</span>
          </a>
        </div>
      </div>

      {/* Main Image Interactive Stage */}
      <div className="flex-1 min-h-0 min-w-0 flex overflow-hidden relative">
        {/* Left Floating Arrow Button */}
        {hasMultipleMedia && onNavigateMedia && (
          <button
            onClick={() => onNavigateMedia('prev')}
            className="absolute left-3 top-1/2 -translate-y-1/2 z-30 w-9 h-9 rounded-lg bg-[#12151C]/90 hover:bg-primary text-zinc-200 hover:text-primary-foreground border border-white/15 transition-colors flex items-center justify-center cursor-pointer"
            title="Previous Media File (← Arrow Left)"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        <div
          ref={stageRef}
          onWheel={handleWheel}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          className={`flex-1 flex items-center justify-center p-6 overflow-hidden cursor-grab active:cursor-grabbing relative ${
            background === 'checker'
              ? 'bg-[radial-gradient(var(--border)_1px,transparent_1px)] [background-size:16px_16px] bg-surface-subtle dark:bg-[#090B0F]'
              : background === 'light'
              ? 'bg-white'
              : 'bg-[#090B0F]'
          }`}
        >
          {imgSrc ? (
            <div
              style={{
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom / 100}) rotate(${rotation}deg)`,
                filter: inverted ? 'invert(1)' : 'none',
                transition: isDragging ? 'none' : 'transform 0.1s ease-out'
              }}
              className="inline-block transform-gpu"
            >
              <img
                src={imgSrc || undefined}
                alt={filename}
                onLoad={handleImageLoad}
                draggable={false}
                className="max-w-none rounded border border-border/40 pointer-events-none select-none"
              />
            </div>
          ) : (
            <div className="text-muted-foreground text-xs">Loading image asset...</div>
          )}

          {/* Mouse Wheel Zoom & Keyboard Navigation Guide */}
          <div className="absolute bottom-3 left-3 bg-[#12151C]/95 text-zinc-300 text-[11px] font-mono px-2.5 py-1 rounded-md border border-white/10 flex items-center gap-1.5 pointer-events-none">
            <Move className="w-3 h-3 text-primary" />
            <span>Scroll Zoom · Drag Pan</span>
            {hasMultipleMedia && (
              <>
                <span className="text-zinc-600">·</span>
                <span className="text-zinc-100 font-medium">← / → Navigate</span>
              </>
            )}
          </div>
        </div>

        {/* Right Floating Arrow Button */}
        {hasMultipleMedia && onNavigateMedia && (
          <button
            onClick={() => onNavigateMedia('next')}
            className="absolute right-3 top-1/2 -translate-y-1/2 z-30 w-9 h-9 rounded-lg bg-[#12151C]/90 hover:bg-primary text-zinc-200 hover:text-primary-foreground border border-white/15 transition-colors flex items-center justify-center cursor-pointer"
            title="Next Media File (→ Arrow Right)"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}

        {/* Metadata Inspector Sidebar */}
        {showMetadata && (
          <div className="w-64 bg-card border-l border-border p-4 space-y-4 overflow-auto font-mono text-xs text-card-foreground shrink-0">
            <h4 className="font-display font-semibold text-foreground flex items-center gap-2 text-xs">
              <Info className="w-3.5 h-3.5 text-primary" />
              <span>Image Metadata</span>
            </h4>
            <div className="space-y-2 tabular-nums">
              <div className="flex justify-between border-b border-border pb-1.5 gap-2">
                <span className="text-muted-foreground">File Name</span>
                <span className="truncate max-w-[120px] font-medium text-foreground">{filename}</span>
              </div>
              <div className="flex justify-between border-b border-border pb-1.5 gap-2">
                <span className="text-muted-foreground">Dimensions</span>
                <span className="text-foreground">{dimensions ? `${dimensions.width} × ${dimensions.height}` : 'N/A'}</span>
              </div>
              <div className="flex justify-between border-b border-border pb-1.5 gap-2">
                <span className="text-muted-foreground">Aspect Ratio</span>
                <span className="text-foreground">
                  {dimensions ? (dimensions.width / dimensions.height).toFixed(2) : 'N/A'}
                </span>
              </div>
              <div className="flex justify-between border-b border-border pb-1.5 gap-2">
                <span className="text-muted-foreground">File Size</span>
                <span className="text-foreground">{formatFileSize(size)}</span>
              </div>
              <div className="flex justify-between border-b border-border pb-1.5 gap-2">
                <span className="text-muted-foreground">Zoom</span>
                <span className="text-foreground">{zoom}%</span>
              </div>
              <div className="flex justify-between border-b border-border pb-1.5 gap-2">
                <span className="text-muted-foreground">Rotation</span>
                <span className="text-foreground">{rotation}°</span>
              </div>
              <div className="flex justify-between border-b border-border pb-1.5 gap-2">
                <span className="text-muted-foreground">Color Filter</span>
                <span className="text-foreground">{inverted ? 'Inverted' : 'Normal'}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
