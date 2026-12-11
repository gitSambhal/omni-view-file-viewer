/**
 * @license Apache-2.0
 * Developer: Suhail Akhtar (https://suhail.top)
 * OmniView File Studio - Professional PDF Reader & Security Decryption Engine
 */

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
  ZoomIn,
  ZoomOut,
  Download,
  FileText,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  AlertTriangle,
  Sidebar,
  Lock,
  Unlock,
  Key,
  Eye,
  EyeOff,
  Printer,
  Search,
  Maximize2,
  Minimize2,
  Info,
  Bookmark,
  Check,
  RefreshCw,
  X,
  ChevronFirst,
  ChevronLast,
  ShieldCheck
} from 'lucide-react';

// Configure PDF.js worker with Vite asset bundle and CDN fallback
if (!pdfjsLib.GlobalWorkerOptions.workerSrc) {
  pdfjsLib.GlobalWorkerOptions.workerSrc =
    pdfWorkerUrl || `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;
}

interface PdfViewerProps {
  objectUrl?: string;
  arrayBuffer?: ArrayBuffer;
  filename: string;
}

interface DocMetadata {
  title?: string;
  author?: string;
  subject?: string;
  creator?: string;
  producer?: string;
  creationDate?: string;
  pdfFormatVersion?: string;
  isEncrypted?: boolean;
}

interface OutlineItem {
  title: string;
  dest?: any;
  items?: OutlineItem[];
}

interface SearchMatch {
  pageIndex: number;
  matchCount: number;
}

export const PdfViewer: React.FC<PdfViewerProps> = ({ objectUrl, arrayBuffer, filename }) => {
  // Document State
  const [pdfDoc, setPdfDoc] = useState<any>(null);
  const [numPages, setNumPages] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageInputVal, setPageInputVal] = useState<string>('1');
  const [zoom, setZoom] = useState<number>(100);
  const [rotation, setRotation] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Decryption & Security State
  const [isEncrypted, setIsEncrypted] = useState<boolean>(false);
  const [isPasswordRequired, setIsPasswordRequired] = useState<boolean>(false);
  const [passwordInput, setPasswordInput] = useState<string>('');
  const [showPasswordText, setShowPasswordText] = useState<boolean>(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [isDecrypting, setIsDecrypting] = useState<boolean>(false);
  const savedPasswordRef = useRef<string>('');

  // HiDPI Quality Rendering State
  const [qualityMode, setQualityMode] = useState<'ultra' | 'high' | 'standard'>('ultra');
  const [showQualityMenu, setShowQualityMenu] = useState<boolean>(false);

  // Sidebar & Navigation Panels
  const [showSidebar, setShowSidebar] = useState<boolean>(false);
  const [sidebarTab, setSidebarTab] = useState<'pages' | 'outline' | 'info'>('pages');
  const [docOutline, setDocOutline] = useState<OutlineItem[]>([]);
  const [metadata, setMetadata] = useState<DocMetadata | null>(null);

  // In-Document Search State
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchResults, setSearchResults] = useState<SearchMatch[]>([]);
  const [currentSearchMatchIndex, setCurrentSearchMatchIndex] = useState<number>(-1);
  const [isSearching, setIsSearching] = useState<boolean>(false);

  // Viewer Layout & Blob URLs
  const [pdfBlobUrl, setPdfBlobUrl] = useState<string>('');
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Refs
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const renderTaskRef = useRef<any>(null);
  const renderInProgressRef = useRef<boolean>(false);
  const passwordInputRef = useRef<HTMLInputElement | null>(null);

  // Track rendered page dimensions for stable DOM container sizing
  const [pageDimensions, setPageDimensions] = useState<{ width: number; height: number } | null>(null);

  // Sync page input display when currentPage changes
  useEffect(() => {
    setPageInputVal(String(currentPage));
  }, [currentPage]);

  // Manage Blob URL for export and print
  useEffect(() => {
    let createdUrl: string | null = null;
    if (objectUrl) {
      setPdfBlobUrl(objectUrl);
    } else if (arrayBuffer && arrayBuffer.byteLength > 0) {
      try {
        const blob = new Blob([arrayBuffer.slice(0)], { type: 'application/pdf' });
        createdUrl = URL.createObjectURL(blob);
        setPdfBlobUrl(createdUrl);
      } catch (e) {
        console.warn('Error generating pdf blob url:', e);
      }
    }
    return () => {
      if (createdUrl) {
        URL.revokeObjectURL(createdUrl);
      }
    };
  }, [objectUrl, arrayBuffer]);

  // Load and Decrypt PDF Document
  const loadPdf = useCallback(
    async (passwordToTry?: string) => {
      try {
        setLoading(true);
        setError(null);
        setPasswordError(null);

        const effectivePassword =
          passwordToTry !== undefined
            ? passwordToTry
            : savedPasswordRef.current
            ? savedPasswordRef.current
            : undefined;

        let loadingTask: any;
        if (objectUrl) {
          loadingTask = pdfjsLib.getDocument({
            url: objectUrl,
            password: effectivePassword,
            cMapUrl: `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/cmaps/`,
            cMapPacked: true,
            standardFontDataUrl: `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/standard_fonts/`,
            enableXfa: true
          });
        } else if (arrayBuffer && arrayBuffer.byteLength > 0) {
          loadingTask = pdfjsLib.getDocument({
            data: new Uint8Array(arrayBuffer.slice(0)),
            password: effectivePassword,
            cMapUrl: `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/cmaps/`,
            cMapPacked: true,
            standardFontDataUrl: `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/standard_fonts/`,
            enableXfa: true
          });
        } else {
          throw new Error('No PDF byte data accessible.');
        }

        const doc = await loadingTask.promise;

        setPdfDoc(doc);
        setNumPages(doc.numPages);
        setCurrentPage(1);
        setIsPasswordRequired(false);
        setPasswordError(null);
        setError(null);
        if (effectivePassword) {
          savedPasswordRef.current = effectivePassword;
          setIsEncrypted(true);
        }

        // Extract metadata & security details
        try {
          const meta = await doc.getMetadata();
          const info = (meta?.info as Record<string, any>) || {};
          setMetadata({
            title: info.Title || undefined,
            author: info.Author || undefined,
            subject: info.Subject || undefined,
            creator: info.Creator || undefined,
            producer: info.Producer || undefined,
            creationDate: info.CreationDate || undefined,
            pdfFormatVersion: info.PDFFormatVersion || undefined,
            isEncrypted: info.IsAcroFormPresent || isEncrypted || !!effectivePassword
          });
        } catch (_) {}

        // Extract outline (Table of Contents)
        try {
          const outline = await doc.getOutline();
          if (outline && outline.length > 0) {
            setDocOutline(outline);
          } else {
            setDocOutline([]);
          }
        } catch (_) {
          setDocOutline([]);
        }
      } catch (err: any) {
        console.warn('PDF Loading status:', err);

        // Check if error is due to password requirement or incorrect password
        const isPwException =
          err.name === 'PasswordException' ||
          err.code === 1 ||
          err.code === 2 ||
          err.message?.toLowerCase().includes('password');

        if (isPwException) {
          setIsEncrypted(true);
          setIsPasswordRequired(true);
          if (err.code === 2 || err.message?.toLowerCase().includes('incorrect')) {
            setPasswordError('Incorrect password. Please verify and try again.');
          } else {
            setPasswordError(null);
          }
          setTimeout(() => passwordInputRef.current?.focus(), 100);
        } else {
          setError(err.message || 'Could not parse PDF document.');
        }
      } finally {
        setLoading(false);
        setIsDecrypting(false);
      }
    },
    [arrayBuffer, objectUrl]
  );

  // Initial load
  useEffect(() => {
    loadPdf();
  }, [loadPdf]);

  // Handle password submission to decrypt document
  const handleUnlockSubmit = async (e?: React.FormEvent, directPassword?: string) => {
    if (e) e.preventDefault();
    const pw = directPassword !== undefined ? directPassword : passwordInput;
    if (!pw.trim() && pw.length === 0) {
      setPasswordError('Please enter a password.');
      return;
    }
    setIsDecrypting(true);
    setPasswordError(null);
    savedPasswordRef.current = pw;
    await loadPdf(pw);
  };

  // Re-lock document
  const handleRelockDocument = () => {
    savedPasswordRef.current = '';
    setPasswordInput('');
    setIsPasswordRequired(true);
    setPdfDoc(null);
    setPasswordError(null);
  };

  // High-Quality HiDPI Page Rendering
  useEffect(() => {
    if (!pdfDoc || isPasswordRequired) return;

    let isCancelled = false;

    async function renderPage() {
      // Small frame delay to ensure canvas DOM element is attached after decrypt unlock transition
      await new Promise(r => requestAnimationFrame(r));
      if (isCancelled) return;

      if (!canvasRef.current) {
        await new Promise(r => requestAnimationFrame(r));
        if (isCancelled || !canvasRef.current) return;
      }

      // Cancel previous render task safely
      if (renderTaskRef.current) {
        try {
          renderTaskRef.current.cancel();
        } catch (_) {}
      }

      try {
        renderInProgressRef.current = true;
        const page = await pdfDoc.getPage(currentPage);
        if (isCancelled || !canvasRef.current) return;

        // HiDPI Device Pixel Ratio calculations for razor-sharp text & line work
        const dpr = Math.max(window.devicePixelRatio || 1, 1);
        let effectiveDpr = 1;
        if (qualityMode === 'ultra') {
          // Ultra HD: matches retina display (2.0x to 3.0x physical pixels)
          effectiveDpr = Math.max(dpr, 2.0);
        } else if (qualityMode === 'high') {
          effectiveDpr = Math.max(dpr, 1.5);
        } else {
          effectiveDpr = 1.0;
        }

        // Base display viewport based on zoom level and rotation
        const baseScale = (zoom / 100) * 1.5;
        const viewport = page.getViewport({ scale: baseScale, rotation });

        const displayWidth = Math.floor(viewport.width);
        const displayHeight = Math.floor(viewport.height);
        setPageDimensions({ width: displayWidth, height: displayHeight });

        const canvas = canvasRef.current;
        if (!canvas) return;

        const context = canvas.getContext('2d', { alpha: false });
        if (!context) return;

        // Set high density physical pixels
        canvas.width = Math.floor(viewport.width * effectiveDpr);
        canvas.height = Math.floor(viewport.height * effectiveDpr);

        // Set CSS display pixels
        canvas.style.width = `${displayWidth}px`;
        canvas.style.height = `${displayHeight}px`;

        // Configure graphics context for high quality rendering
        context.imageSmoothingEnabled = true;
        context.imageSmoothingQuality = 'high';

        // Render with hardware transformation matrix
        const transform =
          effectiveDpr !== 1 ? [effectiveDpr, 0, 0, effectiveDpr, 0, 0] : undefined;

        const renderContext = {
          canvasContext: context,
          viewport,
          transform,
          intent: 'display'
        };

        const renderTask = page.render(renderContext);
        renderTaskRef.current = renderTask;

        await renderTask.promise;
      } catch (err: any) {
        if (err.name !== 'RenderingCancelledException') {
          console.warn('PDF Page rendering note:', err);
        }
      } finally {
        renderInProgressRef.current = false;
      }
    }

    renderPage();

    return () => {
      isCancelled = true;
      if (renderTaskRef.current) {
        try {
          renderTaskRef.current.cancel();
        } catch (_) {}
      }
    };
  }, [pdfDoc, currentPage, zoom, rotation, qualityMode, isPasswordRequired]);

  // Fit to Width calculation
  const handleFitWidth = () => {
    if (!containerRef.current || !pdfDoc) return;
    pdfDoc.getPage(currentPage).then((page: any) => {
      const containerWidth = containerRef.current!.clientWidth - 64; // container padding
      const pageViewport = page.getViewport({ scale: 1.5, rotation });
      if (pageViewport.width > 0) {
        const calculatedZoom = Math.round((containerWidth / pageViewport.width) * 100);
        setZoom(Math.max(25, Math.min(300, calculatedZoom)));
      }
    });
  };

  // Fit to Page calculation
  const handleFitPage = () => {
    if (!containerRef.current || !pdfDoc) return;
    pdfDoc.getPage(currentPage).then((page: any) => {
      const containerHeight = containerRef.current!.clientHeight - 64;
      const pageViewport = page.getViewport({ scale: 1.5, rotation });
      if (pageViewport.height > 0) {
        const calculatedZoom = Math.round((containerHeight / pageViewport.height) * 100);
        setZoom(Math.max(25, Math.min(300, calculatedZoom)));
      }
    });
  };

  // Jump to specific page
  const handlePageJumpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const pageNum = parseInt(pageInputVal, 10);
    if (!isNaN(pageNum) && pageNum >= 1 && pageNum <= numPages) {
      setCurrentPage(pageNum);
    } else {
      setPageInputVal(String(currentPage));
    }
  };

  // In-Document Text Search
  const handleSearchExecute = async (queryText?: string) => {
    const term = (queryText !== undefined ? queryText : searchQuery).trim().toLowerCase();
    if (!term || !pdfDoc) {
      setSearchResults([]);
      setCurrentSearchMatchIndex(-1);
      return;
    }

    try {
      setIsSearching(true);
      const matches: SearchMatch[] = [];

      for (let i = 1; i <= pdfDoc.numPages; i++) {
        const page = await pdfDoc.getPage(i);
        const textContent = await page.getTextContent();
        const pageString = textContent.items.map((item: any) => item.str).join(' ').toLowerCase();

        let count = 0;
        let pos = 0;
        while ((pos = pageString.indexOf(term, pos)) !== -1) {
          count++;
          pos += term.length;
        }

        if (count > 0) {
          matches.push({ pageIndex: i, matchCount: count });
        }
      }

      setSearchResults(matches);
      if (matches.length > 0) {
        setCurrentSearchMatchIndex(0);
        setCurrentPage(matches[0].pageIndex);
      } else {
        setCurrentSearchMatchIndex(-1);
      }
    } catch (err) {
      console.warn('PDF search warning:', err);
    } finally {
      setIsSearching(false);
    }
  };

  const handleNextSearchMatch = () => {
    if (searchResults.length === 0) return;
    const nextIdx = (currentSearchMatchIndex + 1) % searchResults.length;
    setCurrentSearchMatchIndex(nextIdx);
    setCurrentPage(searchResults[nextIdx].pageIndex);
  };

  const handlePrevSearchMatch = () => {
    if (searchResults.length === 0) return;
    const prevIdx =
      (currentSearchMatchIndex - 1 + searchResults.length) % searchResults.length;
    setCurrentSearchMatchIndex(prevIdx);
    setCurrentPage(searchResults[prevIdx].pageIndex);
  };

  // Clean Print Trigger (sandbox-safe hidden iframe fallback without window.open)
  const handlePrintDocument = () => {
    if (pdfBlobUrl) {
      const iframe = document.createElement('iframe');
      iframe.style.position = 'fixed';
      iframe.style.right = '0';
      iframe.style.bottom = '0';
      iframe.style.width = '0';
      iframe.style.height = '0';
      iframe.style.border = '0';
      iframe.src = pdfBlobUrl;
      iframe.onload = () => {
        try {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();
        } catch {
          window.print();
        }
        setTimeout(() => iframe.remove(), 1500);
      };
      document.body.appendChild(iframe);
      return;
    }
    window.print();
  };

  // Quick helper for sample password autofill
  const isSampleAuditPdf = filename.toLowerCase().includes('confidential') || filename.toLowerCase().includes('audit');

  return (
    <div
      ref={containerRef}
      className={`flex flex-col flex-1 h-full min-h-0 min-w-0 bg-background text-foreground overflow-hidden transition-colors ${
        isFullscreen ? 'fixed inset-0 z-50' : 'relative'
      }`}
    >
      {/* 1. PDF Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between px-3 py-1 bg-background border-b border-border/60 gap-2 shrink-0 z-10 select-none min-h-9">
        {/* Left Section: Document Tag & Navigation Toggle */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground whitespace-nowrap">
            <FileText className="w-3.5 h-3.5 text-rose-500" />
            <span>PDF</span>
          </div>

          {/* Encryption / Decryption Security Badge */}
          {isEncrypted && (
            <div
              className={`flex items-center gap-1 px-2 py-0.5 rounded-sm text-[11px] font-mono border ${
                isPasswordRequired
                  ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/25'
                  : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25'
              }`}
            >
              {isPasswordRequired ? (
                <>
                  <Lock className="w-3 h-3" />
                  <span>Locked</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-3 h-3" />
                  <span>Decrypted</span>
                  <button
                    onClick={handleRelockDocument}
                    className="ml-1 hover:text-foreground underline cursor-pointer"
                    title="Lock Document"
                  >
                    Lock
                  </button>
                </>
              )}
            </div>
          )}

          {/* Sidebar Toggle */}
          {!isPasswordRequired && numPages > 0 && (
            <button
              onClick={() => setShowSidebar(s => !s)}
              className={`w-7 h-7 rounded-md text-xs border transition-colors cursor-pointer flex items-center justify-center ${
                showSidebar
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-surface-subtle text-muted-foreground hover:text-foreground hover:bg-muted border-border'
              }`}
              title="Toggle Sidebar (Pages, Outline, Metadata)"
            >
              <Sidebar className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Search Toggle */}
          {!isPasswordRequired && numPages > 0 && (
            <button
              onClick={() => setIsSearchOpen(s => !s)}
              className={`w-7 h-7 rounded-md text-xs border transition-colors cursor-pointer flex items-center justify-center ${
                isSearchOpen
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-surface-subtle text-muted-foreground hover:text-foreground hover:bg-muted border-border'
              }`}
              title="Search in PDF"
            >
              <Search className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Center Section: Page Navigation */}
        {!isPasswordRequired && numPages > 0 && (
          <div className="flex items-center gap-1">
            <button
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage(1)}
              className="p-1 rounded-md bg-surface-subtle hover:bg-muted border border-border disabled:opacity-35 text-foreground transition-colors cursor-pointer"
              title="First Page"
            >
              <ChevronFirst className="w-3.5 h-3.5" />
            </button>

            <button
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              className="p-1 rounded-md bg-surface-subtle hover:bg-muted border border-border disabled:opacity-35 text-foreground transition-colors cursor-pointer"
              title="Previous Page"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>

            <form onSubmit={handlePageJumpSubmit} className="flex items-center gap-1 px-1">
              <input
                type="text"
                value={pageInputVal}
                onChange={e => setPageInputVal(e.target.value)}
                onBlur={handlePageJumpSubmit}
                className="w-10 text-center font-mono tabular-nums text-xs py-0.5 bg-surface-subtle border border-border rounded-md text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                title="Type page number and press Enter"
              />
              <span className="text-xs font-mono tabular-nums text-muted-foreground">
                / {numPages}
              </span>
            </form>

            <button
              disabled={currentPage >= numPages}
              onClick={() => setCurrentPage(p => Math.min(numPages, p + 1))}
              className="p-1 rounded-md bg-surface-subtle hover:bg-muted border border-border disabled:opacity-35 text-foreground transition-colors cursor-pointer"
              title="Next Page"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>

            <button
              disabled={currentPage >= numPages}
              onClick={() => setCurrentPage(numPages)}
              className="p-1 rounded-md bg-surface-subtle hover:bg-muted border border-border disabled:opacity-35 text-foreground transition-colors cursor-pointer"
              title="Last Page"
            >
              <ChevronLast className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Right Section: Zoom, Quality Preset, Rotation, Actions */}
        {!isPasswordRequired && numPages > 0 && (
          <div className="flex items-center gap-1.5 flex-wrap">
            {/* HiDPI Quality Selector */}
            <div className="relative">
              <button
                onClick={() => setShowQualityMenu(q => !q)}
                className="flex items-center gap-1 px-2 h-7 bg-surface-subtle hover:bg-muted border border-border rounded-md text-xs font-medium text-foreground cursor-pointer whitespace-nowrap"
                title="Canvas Rendering Quality (HiDPI Retina Mode)"
              >
                <Eye className="w-3.5 h-3.5 text-primary" />
                <span className="hidden sm:inline">
                  {qualityMode === 'ultra' ? 'Ultra HD' : qualityMode === 'high' ? 'High (2x)' : 'Standard'}
                </span>
              </button>

              {showQualityMenu && (
                <div className="absolute right-0 mt-1 w-44 bg-popover text-popover-foreground border border-border rounded-lg py-1 z-30 font-sans text-xs shadow-md">
                  <div className="px-3 py-1 font-medium text-[11px] text-muted-foreground">
                    Rendering Sharpness
                  </div>
                  <button
                    onClick={() => {
                      setQualityMode('ultra');
                      setShowQualityMenu(false);
                    }}
                    className={`w-full px-3 py-1.5 text-left flex items-center justify-between hover:bg-muted cursor-pointer ${
                      qualityMode === 'ultra' ? 'text-primary font-semibold' : ''
                    }`}
                  >
                    <span>Ultra HD (Retina)</span>
                    {qualityMode === 'ultra' && <Check className="w-3 h-3" />}
                  </button>
                  <button
                    onClick={() => {
                      setQualityMode('high');
                      setShowQualityMenu(false);
                    }}
                    className={`w-full px-3 py-1.5 text-left flex items-center justify-between hover:bg-muted cursor-pointer ${
                      qualityMode === 'high' ? 'text-primary font-semibold' : ''
                    }`}
                  >
                    <span>High (1.5x)</span>
                    {qualityMode === 'high' && <Check className="w-3 h-3" />}
                  </button>
                  <button
                    onClick={() => {
                      setQualityMode('standard');
                      setShowQualityMenu(false);
                    }}
                    className={`w-full px-3 py-1.5 text-left flex items-center justify-between hover:bg-muted cursor-pointer ${
                      qualityMode === 'standard' ? 'text-primary font-semibold' : ''
                    }`}
                  >
                    <span>Standard (1.0x)</span>
                    {qualityMode === 'standard' && <Check className="w-3 h-3" />}
                  </button>
                </div>
              )}
            </div>

            {/* Fit Width & Fit Page Quick Actions */}
            <button
              onClick={handleFitWidth}
              className="px-2 h-7 bg-surface-subtle hover:bg-muted text-foreground text-xs rounded-md border border-border cursor-pointer whitespace-nowrap"
              title="Fit to Page Width"
            >
              Fit W
            </button>

            <button
              onClick={handleFitPage}
              className="px-2 h-7 bg-surface-subtle hover:bg-muted text-foreground text-xs rounded-md border border-border cursor-pointer whitespace-nowrap"
              title="Fit to Entire Page"
            >
              Fit H
            </button>

            {/* Zoom Stepper */}
            <div className="flex items-center bg-surface-subtle rounded-md border border-border p-0.5">
              <button
                onClick={() => setZoom(z => Math.max(25, z - 20))}
                className="p-1 hover:bg-card rounded text-muted-foreground hover:text-foreground cursor-pointer"
                title="Zoom Out"
              >
                <ZoomOut className="w-3 h-3" />
              </button>

              <button
                onClick={() => setZoom(100)}
                className="text-[11px] text-foreground font-mono tabular-nums px-1.5 hover:text-primary cursor-pointer"
                title="Reset Zoom to 100%"
              >
                {zoom}%
              </button>

              <button
                onClick={() => setZoom(z => Math.min(300, z + 20))}
                className="p-1 hover:bg-card rounded text-muted-foreground hover:text-foreground cursor-pointer"
                title="Zoom In"
              >
                <ZoomIn className="w-3 h-3" />
              </button>
            </div>

            {/* Rotation */}
            <button
              onClick={() => setRotation(r => (r + 90) % 360)}
              className="w-7 h-7 flex items-center justify-center bg-surface-subtle hover:bg-muted text-muted-foreground hover:text-foreground rounded-md border border-border cursor-pointer"
              title="Rotate Page 90°"
            >
              <RotateCw className="w-3.5 h-3.5" />
            </button>

            {/* Print Button */}
            <button
              onClick={handlePrintDocument}
              className="w-7 h-7 items-center justify-center bg-surface-subtle hover:bg-muted text-muted-foreground hover:text-foreground rounded-md border border-border cursor-pointer hidden md:flex"
              title="Print Document"
            >
              <Printer className="w-3.5 h-3.5" />
            </button>

            {/* Fullscreen Toggle */}
            <button
              onClick={() => setIsFullscreen(f => !f)}
              className="w-7 h-7 flex items-center justify-center bg-surface-subtle hover:bg-muted text-muted-foreground hover:text-foreground rounded-md border border-border cursor-pointer"
              title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
            >
              {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>

            {/* Download */}
            {pdfBlobUrl && (
              <a
                href={pdfBlobUrl}
                download={filename}
                className="flex items-center gap-1 px-2.5 h-7 bg-primary hover:bg-primary/90 text-primary-foreground rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
                title="Download PDF"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Download</span>
              </a>
            )}
          </div>
        )}
      </div>

      {/* 2. In-Document Search Bar (Expandable) */}
      {isSearchOpen && !isPasswordRequired && (
        <div className="bg-surface-subtle border-b border-border px-3 py-1.5 flex items-center justify-between gap-3 text-xs shrink-0">
          <div className="flex items-center gap-2 flex-1 max-w-md">
            <Search className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
            <input
              type="text"
              placeholder="Search text in document..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') handleSearchExecute();
              }}
              className="flex-1 h-7 bg-card border border-border rounded-md px-2.5 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              autoFocus
            />
            <button
              onClick={() => handleSearchExecute()}
              disabled={isSearching}
              className="px-2.5 h-7 bg-primary hover:bg-primary/90 text-primary-foreground rounded-md font-medium cursor-pointer whitespace-nowrap"
            >
              {isSearching ? 'Searching...' : 'Find'}
            </button>
          </div>

          <div className="flex items-center gap-2">
            {searchResults.length > 0 ? (
              <div className="flex items-center gap-1.5 font-mono tabular-nums text-muted-foreground">
                <span>
                  Match {currentSearchMatchIndex + 1} of {searchResults.length} page(s)
                </span>
                <button
                  onClick={handlePrevSearchMatch}
                  className="p-1 rounded bg-card border border-border hover:bg-muted cursor-pointer text-foreground"
                  title="Previous match"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={handleNextSearchMatch}
                  className="p-1 rounded bg-card border border-border hover:bg-muted cursor-pointer text-foreground"
                  title="Next match"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : searchQuery.trim() && !isSearching ? (
              <span className="text-muted-foreground">No matches found</span>
            ) : null}

            <button
              onClick={() => {
                setIsSearchOpen(false);
                setSearchQuery('');
                setSearchResults([]);
              }}
              className="p-1 text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* 3. Main Document Body: Sidebar + Stage */}
      <div className="flex-1 min-h-0 min-w-0 flex overflow-hidden">
        {/* Sidebar: Page Directory, Bookmarks / Outline, Metadata */}
        {showSidebar && !isPasswordRequired && numPages > 0 && (
          <div className="w-60 sm:w-64 bg-card border-r border-border flex flex-col shrink-0 overflow-hidden">
            {/* Sidebar Navigation Tabs */}
            <div className="flex border-b border-border text-xs font-medium text-muted-foreground bg-surface-subtle">
              <button
                onClick={() => setSidebarTab('pages')}
                className={`flex-1 py-2 text-center transition-colors cursor-pointer border-b-2 ${
                  sidebarTab === 'pages'
                    ? 'border-primary text-foreground font-semibold bg-card'
                    : 'border-transparent hover:text-foreground'
                }`}
              >
                Pages ({numPages})
              </button>
              {docOutline.length > 0 && (
                <button
                  onClick={() => setSidebarTab('outline')}
                  className={`flex-1 py-2 text-center transition-colors cursor-pointer border-b-2 ${
                    sidebarTab === 'outline'
                      ? 'border-primary text-foreground font-semibold bg-card'
                      : 'border-transparent hover:text-foreground'
                  }`}
                >
                  Outline
                </button>
              )}
              <button
                onClick={() => setSidebarTab('info')}
                className={`flex-1 py-2 text-center transition-colors cursor-pointer border-b-2 ${
                  sidebarTab === 'info'
                    ? 'border-primary text-foreground font-semibold bg-card'
                    : 'border-transparent hover:text-foreground'
                }`}
              >
                Info
              </button>
            </div>

            {/* Sidebar Content */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {sidebarTab === 'pages' && (
                <div className="grid grid-cols-2 gap-2">
                  {Array.from({ length: numPages }).map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setCurrentPage(i + 1)}
                      className={`p-2 rounded-lg text-center flex flex-col items-center justify-center border transition-colors cursor-pointer ${
                        currentPage === i + 1
                          ? 'border-primary bg-primary/10 text-primary font-semibold'
                          : 'border-border bg-surface-subtle text-muted-foreground hover:text-foreground hover:border-primary/40'
                      }`}
                    >
                      <div className="w-12 h-16 bg-card border border-border rounded mb-1.5 flex items-center justify-center text-[10px] font-mono tabular-nums text-muted-foreground">
                        {i + 1}
                      </div>
                      <span className="text-[11px] font-mono tabular-nums">Page {i + 1}</span>
                    </button>
                  ))}
                </div>
              )}

              {sidebarTab === 'outline' && (
                <div className="space-y-1 text-xs">
                  {docOutline.map((item, idx) => (
                    <div
                      key={idx}
                      className="py-1.5 px-2 rounded-md hover:bg-muted text-foreground truncate cursor-pointer flex items-center gap-1.5"
                    >
                      <Bookmark className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                      <span className="truncate">{item.title}</span>
                    </div>
                  ))}
                </div>
              )}

              {sidebarTab === 'info' && (
                <div className="space-y-3 text-xs">
                  <div>
                    <span className="font-semibold text-muted-foreground block mb-0.5">Filename</span>
                    <span className="text-foreground font-mono break-all">{filename}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-muted-foreground block mb-0.5">Total Pages</span>
                    <span className="text-foreground font-mono tabular-nums">{numPages}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-muted-foreground block mb-0.5">Security &amp; Encryption</span>
                    <span className="inline-flex items-center gap-1 font-mono text-emerald-500">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      {isEncrypted ? 'Password Protected (Decrypted)' : 'Standard (Unencrypted)'}
                    </span>
                  </div>
                  <div>
                    <span className="font-semibold text-muted-foreground block mb-0.5">HiDPI Render Quality</span>
                    <span className="text-foreground font-mono">
                      {qualityMode === 'ultra' ? 'Ultra HD Retina (~2x - 3x)' : qualityMode === 'high' ? 'High (1.5x)' : 'Standard (1.0x)'}
                    </span>
                  </div>
                  {metadata?.title && (
                    <div>
                      <span className="font-semibold text-muted-foreground block mb-0.5">Document Title</span>
                      <span className="text-foreground">{metadata.title}</span>
                    </div>
                  )}
                  {metadata?.author && (
                    <div>
                      <span className="font-semibold text-muted-foreground block mb-0.5">Author</span>
                      <span className="text-foreground">{metadata.author}</span>
                    </div>
                  )}
                  {metadata?.producer && (
                    <div>
                      <span className="font-semibold text-muted-foreground block mb-0.5">PDF Producer</span>
                      <span className="text-foreground font-mono text-[11px]">{metadata.producer}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Center Canvas Stage */}
        <div className="flex-1 min-h-0 min-w-0 bg-surface-subtle dark:bg-[#080A0E] flex justify-center items-start overflow-auto p-4 sm:p-8 transition-colors">
          {/* Decryption Required UI Prompt */}
          {isPasswordRequired ? (
            <div className="w-full max-w-md my-auto p-6 sm:p-8 bg-card rounded-xl border border-border text-center space-y-5 animate-in fade-in duration-150">
              <div className="w-12 h-12 mx-auto rounded-lg bg-amber-500/10 border border-amber-500/25 flex items-center justify-center text-amber-500">
                <Lock className="w-6 h-6" />
              </div>

              <div className="space-y-1.5">
                <h3 className="text-base font-semibold text-foreground">
                  Password-Protected Document
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  <span className="font-mono text-foreground font-semibold">{filename}</span> is encrypted with PDF security. Enter the password to decrypt and render.
                </p>
              </div>

              {/* Sample Hint */}
              {isSampleAuditPdf && (
                <div className="p-2.5 rounded-lg bg-primary/10 border border-primary/25 text-xs text-primary flex items-center justify-between">
                  <span>Hint password: <strong className="font-mono">omniview</strong></span>
                  <button
                    type="button"
                    onClick={() => {
                      setPasswordInput('omniview');
                      handleUnlockSubmit(undefined, 'omniview');
                    }}
                    className="px-2 py-0.5 bg-primary hover:bg-primary/90 text-primary-foreground rounded-sm font-medium cursor-pointer"
                  >
                    Auto-Fill
                  </button>
                </div>
              )}

              {/* Password Input Form */}
              <form onSubmit={handleUnlockSubmit} className="space-y-3.5">
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-muted-foreground">
                    <Key className="w-4 h-4" />
                  </div>
                  <input
                    ref={passwordInputRef}
                    type={showPasswordText ? 'text' : 'password'}
                    placeholder="Enter document password..."
                    value={passwordInput}
                    onChange={e => {
                      setPasswordInput(e.target.value);
                      if (passwordError) setPasswordError(null);
                    }}
                    className="w-full pl-9 pr-10 py-2 bg-surface-subtle border border-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasswordText(t => !t)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-muted-foreground hover:text-foreground cursor-pointer"
                    title={showPasswordText ? 'Hide password' : 'Show password'}
                  >
                    {showPasswordText ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {passwordError && (
                  <div className="p-2.5 rounded-lg bg-destructive/10 border border-destructive/25 text-destructive text-xs font-medium flex items-center justify-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{passwordError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isDecrypting}
                  className="w-full py-2 px-4 bg-primary hover:bg-primary/90 disabled:opacity-50 text-primary-foreground rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isDecrypting ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Decrypting &amp; Loading...</span>
                    </>
                  ) : (
                    <>
                      <Unlock className="w-4 h-4" />
                      <span>Decrypt &amp; Open PDF</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          ) : loading ? (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground space-y-3 my-auto">
              <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
              <p className="text-xs font-mono">Rendering document pages at HiDPI quality...</p>
            </div>
          ) : error ? (
            <div className="max-w-md p-6 bg-destructive/10 border border-destructive/30 rounded-xl text-center space-y-4 my-auto">
              <AlertTriangle className="w-9 h-9 text-destructive mx-auto" />
              <div className="space-y-1">
                <h4 className="font-semibold text-foreground text-base">Unable to Parse PDF</h4>
                <p className="text-xs text-muted-foreground leading-relaxed">{error}</p>
              </div>

              {pdfBlobUrl && (
                <div className="pt-2">
                  <a
                    href={pdfBlobUrl}
                    download={filename}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-md text-xs font-medium transition-colors cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Original PDF</span>
                  </a>
                </div>
              )}
            </div>
          ) : (
            /* HiDPI Paper Canvas Rendering */
            <div
              className="bg-white rounded-sm p-0 border border-border transition-transform my-auto overflow-hidden shrink-0"
              style={{
                width: pageDimensions ? `${pageDimensions.width}px` : 'auto',
                height: pageDimensions ? `${pageDimensions.height}px` : 'auto'
              }}
            >
              <canvas
                ref={canvasRef}
                className="block select-text"
                style={{
                  width: pageDimensions ? `${pageDimensions.width}px` : '100%',
                  height: pageDimensions ? `${pageDimensions.height}px` : 'auto'
                }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
