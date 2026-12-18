/**
 * @license Apache-2.0
 * Developer: Suhail Akhtar (https://suhail.top)
 * OmniView File Studio - 100% Offline & Local File Previewer
 */

import React, { useState, useEffect, useCallback, useRef, useMemo, lazy, Suspense } from 'react';
import { Upload, Columns2, X, Loader2, AlertTriangle, Binary, FileText, Trash2, Download } from 'lucide-react';
import { useTheme } from './hooks/useTheme';
import { useToast } from './hooks/useToast';
import { useLiveSync } from './hooks/useLiveSync';
import { TabFile, FileCategory } from './types/file';
import { detectFileCategory, getFileExtension, probeAmbiguousCategory, formatFileSize } from './services/fileDetector';
import { getFreshDiskFile, readDiskTextWindow } from './services/diskReader';
import { generateSampleWavBlob, generateSampleVideoBlob } from './services/sampleMedia';

import { Header } from './components/Header';
import { DocumentBar } from './components/DocumentBar';
import { Sidebar } from './components/Sidebar';
import { MetadataDrawer } from './components/MetadataDrawer';
import { UnsupportedFallback } from './components/UnsupportedFallback';
import { CommandPalette } from './components/CommandPalette';
import { DropZone } from './components/DropZone';
import { Footer } from './components/Footer';
import { ChangelogModal } from './components/ChangelogModal';
import { LiveSyncModal } from './components/LiveSyncModal';
import { SupportedFormatsModal } from './components/SupportedFormatsModal';
import { OpenFileFromUrlModal } from './components/OpenFileFromUrlModal';
import { PasteFileModal } from './components/PasteFileModal';
import { ToastContainer } from './components/Toast';
import { HexViewer } from './components/HexViewer';
import { ViewerErrorBoundary } from './components/ViewerErrorBoundary';
import { DiskStreamBar } from './components/DiskStreamBar';
import { Button } from './components/ui/button';

import { useFormatSeo } from './hooks/useFormatSeo';


const CodeRunnersModal = lazy(() => import('./components/CodeRunnersModal').then(m => ({ default: m.CodeRunnersModal })));
const NpmTesterModal = lazy(() => import('./components/NpmTesterModal').then(m => ({ default: m.NpmTesterModal })));
const loadSampleFiles = () => import('./services/sampleFiles');
const loadSampleEpub = () => import('./services/sampleEpub');
const PdfViewer = lazy(() => import('./components/viewers/PdfViewer').then(m => ({ default: m.PdfViewer })));
const DocxViewer = lazy(() => import('./components/viewers/DocxViewer').then(m => ({ default: m.DocxViewer })));
const ExcelViewer = lazy(() => import('./components/viewers/ExcelViewer').then(m => ({ default: m.ExcelViewer })));
const PptxViewer = lazy(() => import('./components/viewers/PptxViewer').then(m => ({ default: m.PptxViewer })));
const CodeViewer = lazy(() => import('./components/viewers/CodeViewer').then(m => ({ default: m.CodeViewer })));
const MarkdownViewer = lazy(() => import('./components/viewers/MarkdownViewer').then(m => ({ default: m.MarkdownViewer })));
const DatabaseViewer = lazy(() => import('./components/viewers/DatabaseViewer').then(m => ({ default: m.DatabaseViewer })));
const ImageViewer = lazy(() => import('./components/viewers/ImageViewer').then(m => ({ default: m.ImageViewer })));
const MediaViewer = lazy(() => import('./components/viewers/MediaViewer').then(m => ({ default: m.MediaViewer })));
const ZipViewer = lazy(() => import('./components/viewers/ZipViewer').then(m => ({ default: m.ZipViewer })));
const JsonXmlViewer = lazy(() => import('./components/viewers/JsonXmlViewer').then(m => ({ default: m.JsonXmlViewer })));
const TextViewer = lazy(() => import('./components/viewers/TextViewer').then(m => ({ default: m.TextViewer })));
const LogViewer = lazy(() => import('./components/viewers/LogViewer').then(m => ({ default: m.LogViewer })));
const SubtitleViewer = lazy(() => import('./components/viewers/SubtitleViewer').then(m => ({ default: m.SubtitleViewer })));
const GeoJsonViewer = lazy(() => import('./components/viewers/GeoJsonViewer').then(m => ({ default: m.GeoJsonViewer })));
const EbookViewer = lazy(() => import('./components/viewers/EbookViewer').then(m => ({ default: m.EbookViewer })));
const HttpRestViewer = lazy(() => import('./components/viewers/HttpRestViewer').then(m => ({ default: m.HttpRestViewer })));
const BinaryInspectorViewer = lazy(() => import('./components/viewers/BinaryInspectorViewer').then(m => ({ default: m.BinaryInspectorViewer })));
const FontViewer = lazy(() => import('./components/viewers/FontViewer').then(m => ({ default: m.FontViewer })));
const CertificateViewer = lazy(() => import('./components/viewers/CertificateViewer').then(m => ({ default: m.CertificateViewer })));
const HtmlPreviewViewer = lazy(() => import('./components/viewers/HtmlPreviewViewer').then(m => ({ default: m.HtmlPreviewViewer })));
const MediaGalleryViewer = lazy(() => import('./components/viewers/MediaGalleryViewer').then(m => ({ default: m.MediaGalleryViewer })));

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const { toasts, addToast, removeToast } = useToast();

  const [tabs, setTabs] = useState<TabFile[]>([]);
  const [activeTabId, setActiveTabId] = useState<string | null>(null);
  const [zoomLevel, setZoomLevel] = useState<number>(100);

  const handleLoadSampleFiles = useCallback(async () => {
    const { getSampleTabFiles } = await loadSampleFiles();
    const sampleTabs = getSampleTabFiles();
    setTabs(sampleTabs);
    setActiveTabId('sample-md');
    addToast('info', 'Sample Files Loaded', 'Loaded 10+ interactive demo files (Markdown, PDF, Excel, SQLite, Python, Media).');

    // Lazily populate sample EPUB, Audio, and Video buffers
    loadSampleEpub().then(m => m.generateSampleEpubBuffer()).then(buf => {
      setTabs(prev =>
        prev.map(t =>
          t.id === 'sample-epub' ? { ...t, arrayBuffer: buf, size: buf.byteLength } : t
        )
      );
    });

    try {
      const wavBlob = generateSampleWavBlob();
      const url = URL.createObjectURL(wavBlob);
      setTabs(prev =>
        prev.map(t =>
          t.id === 'sample-audio' ? { ...t, objectUrl: url, size: wavBlob.size } : t
        )
      );
    } catch (err) {
      console.warn('Could not generate sample audio:', err);
    }

    generateSampleVideoBlob().then(vidBlob => {
      if (vidBlob && vidBlob.size > 0) {
        const url = URL.createObjectURL(vidBlob);
        setTabs(prev =>
          prev.map(t =>
            t.id === 'sample-video' ? { ...t, objectUrl: url, size: vidBlob.size } : t
          )
        );
      }
    }).catch(err => {
      console.warn('Could not generate sample video:', err);
    });
  }, [addToast]);
  const [isChangelogOpen, setIsChangelogOpen] = useState<boolean>(false);
  const [isLiveSyncDashboardOpen, setIsLiveSyncDashboardOpen] = useState<boolean>(false);
  const [isSupportedFormatsModalOpen, setIsSupportedFormatsModalOpen] = useState<boolean>(false);
  const [isUrlModalOpen, setIsUrlModalOpen] = useState<boolean>(false);
  const [isPasteModalOpen, setIsPasteModalOpen] = useState<boolean>(false);
  const [pasteModalInitialText, setPasteModalInitialText] = useState<string>('');
  const [isRunnersGuideOpen, setIsRunnersGuideOpen] = useState<boolean>(false);
  const [isNpmTesterOpen, setIsNpmTesterOpen] = useState<boolean>(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState<boolean>(false);
  const [isMetadataOpen, setIsMetadataOpen] = useState<boolean>(false);
  const [splitTabId, setSplitTabId] = useState<string | null>(null);
  const [isSplitView, setIsSplitView] = useState<boolean>(false);
  const [parsingState, setParsingState] = useState<{
    active: boolean;
    total: number;
    completed: number;
    currentName: string;
  }>({ active: false, total: 0, completed: 0, currentName: '' });
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && window.innerWidth < 768) return false;
    return true;
  });
  const [isDraggingOverApp, setIsDraggingOverApp] = useState<boolean>(false);
  const dragCounter = useRef<number>(0);

  const handleOpenPasteModal = useCallback((initialText?: string) => {
    setPasteModalInitialText(initialText || '');
    setIsPasteModalOpen(true);
  }, []);

  const handleFileCreatedFromPaste = useCallback((newTab: TabFile) => {
    setTabs(prev => [...prev, newTab]);
    setActiveTabId(newTab.id);
  }, []);

  // Open an extracted file from an archive or virtual hard disk (VHD/ISO/TAR) directly into a new workspace tab
  const handleOpenExtractedFileInNewTab = useCallback((extracted: {
    name: string;
    arrayBuffer?: ArrayBuffer;
    textContent?: string;
    category?: FileCategory;
  }) => {
    const ext = getFileExtension(extracted.name);
    const category = extracted.category || detectFileCategory(extracted.name);
    const tabId = `file-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;

    // Ensure textContent is decoded if not provided and file is text-based
    let textContent = extracted.textContent;
    if (textContent === undefined && extracted.arrayBuffer && [
      'code', 'html', 'markdown', 'json', 'text', 'log', 'subtitle', 'geojson', 'http', 'certificate'
    ].includes(category)) {
      try {
        textContent = new TextDecoder('utf-8').decode(new Uint8Array(extracted.arrayBuffer));
      } catch (err) {
        console.warn('Failed to decode text content for tab:', err);
      }
    }

    const size = extracted.arrayBuffer
      ? extracted.arrayBuffer.byteLength
      : textContent
      ? new TextEncoder().encode(textContent).length
      : 0;

    let objectUrl: string | undefined = undefined;
    if (['image', 'audio', 'video', 'pdf'].includes(category) && extracted.arrayBuffer) {
      let mime = 'application/octet-stream';
      if (category === 'pdf') {
        mime = 'application/pdf';
      } else if (category === 'image') {
        mime =
          ext === 'svg'
            ? 'image/svg+xml'
            : ext === 'png'
            ? 'image/png'
            : ext === 'gif'
            ? 'image/gif'
            : ext === 'webp'
            ? 'image/webp'
            : ext === 'bmp'
            ? 'image/bmp'
            : 'image/jpeg';
      } else if (category === 'audio') {
        mime = ext === 'mp3' ? 'audio/mpeg' : ext === 'wav' ? 'audio/wav' : ext === 'ogg' ? 'audio/ogg' : 'audio/mp4';
      } else if (category === 'video') {
        mime = ext === 'webm' ? 'video/webm' : 'video/mp4';
      }
      objectUrl = URL.createObjectURL(new Blob([extracted.arrayBuffer], { type: mime }));
    }

    const newTab: TabFile = {
      id: tabId,
      name: extracted.name,
      size,
      type: 'application/octet-stream',
      lastModified: Date.now(),
      extension: ext,
      category,
      arrayBuffer: extracted.arrayBuffer,
      textContent,
      objectUrl,
      liveSyncActive: false,
      lastSyncedAt: Date.now(),
      syncStatus: 'synced',
      viewMode: 'preview',
      zoomLevel: 100
    };

    setTabs(prev => [...prev, newTab]);
    setActiveTabId(tabId);
    addToast('success', 'File Opened in Tab', `Opened "${extracted.name}" as an active workspace tab.`);
  }, [addToast]);

  // Global Keyboard Shortcuts:
  // Cmd/Ctrl+K (Palette), Cmd/Ctrl+B (Sidebar), Cmd/Ctrl+I (Metadata), Cmd/Ctrl+\ (Split), Cmd/Ctrl+O (Open), Cmd/Ctrl+W (Close), Ctrl+Tab (Cycle)
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable ||
          target.closest('.monaco-editor') ||
          target.closest('.cm-editor'));

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen(prev => !prev);
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        setIsSidebarOpen(prev => !prev);
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'i') {
        e.preventDefault();
        setIsMetadataOpen(prev => !prev);
      } else if ((e.metaKey || e.ctrlKey) && e.key === '\\') {
        e.preventDefault();
        setIsSplitView(prev => {
          const next = !prev;
          if (next && !splitTabId && tabs.length > 1) {
            const alt = tabs.find(t => t.id !== activeTabId);
            if (alt) setSplitTabId(alt.id);
          }
          return next;
        });
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'o') {
        e.preventDefault();
        handleOpenFilePicker();
      } else if (e.ctrlKey && e.key === 'Tab') {
        if (tabs.length > 1) {
          e.preventDefault();
          const currentIndex = tabs.findIndex(t => t.id === activeTabId);
          const dir = e.shiftKey ? -1 : 1;
          const nextIndex = currentIndex === -1 ? 0 : (currentIndex + dir + tabs.length) % tabs.length;
          setActiveTabId(tabs[nextIndex].id);
        }
      } else if (!isInput && (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'w') {
        if (activeTabId) {
          e.preventDefault();
          setTabs(prev => {
            const rem = prev.filter(t => t.id !== activeTabId);
            if (rem.length > 0) setActiveTabId(rem[rem.length - 1].id);
            else setActiveTabId(null);
            return rem;
          });
          if (splitTabId === activeTabId) {
            setSplitTabId(null);
            setIsSplitView(false);
          }
        }
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [activeTabId, splitTabId, tabs]);

  // Global Clipboard Paste Listener (Ctrl+V / Cmd+V anywhere when not focused on an input)
  useEffect(() => {
    const handleGlobalPaste = (e: ClipboardEvent) => {
      const target = e.target as HTMLElement;
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable ||
          target.closest('.monaco-editor') ||
          target.closest('.cm-editor'));

      if (isPasteModalOpen || isUrlModalOpen || isNpmTesterOpen) return;

      // Ingest pasted files or screenshots directly
      if (e.clipboardData?.files && e.clipboardData.files.length > 0) {
        e.preventDefault();
        handleFilesSelected(e.clipboardData.files);
        return;
      }

      // If user isn't in an input/editor, open the Paste dialog prefilled with clipboard text
      if (!isInput && e.clipboardData) {
        const text = e.clipboardData.getData('text');
        if (text && text.trim()) {
          e.preventDefault();
          setPasteModalInitialText(text);
          setIsPasteModalOpen(true);
        }
      }
    };

    window.addEventListener('paste', handleGlobalPaste);
    return () => window.removeEventListener('paste', handleGlobalPaste);
  }, [isPasteModalOpen, isUrlModalOpen, isNpmTesterOpen]);

  const activeTab = activeTabId === 'welcome' ? null : tabs.find(t => t.id === activeTabId) || null;

  const [isGalleryLightboxOpen, setIsGalleryLightboxOpen] = useState<boolean>(false);

  const isMediaCategory = useCallback((cat: FileCategory) => ['image', 'video', 'audio'].includes(cat), []);

  const mediaTabs = useMemo(() => {
    return tabs.filter(t => isMediaCategory(t.activeReader || t.category));
  }, [tabs, isMediaCategory]);

  const currentMediaIndex = useMemo(() => {
    if (!activeTab || !isMediaCategory(activeTab.activeReader || activeTab.category)) return -1;
    return mediaTabs.findIndex(t => t.id === activeTab.id);
  }, [mediaTabs, activeTab, isMediaCategory]);

  const handleNavigateMedia = useCallback((direction: 'prev' | 'next') => {
    if (mediaTabs.length === 0) return;
    let nextIndex = 0;
    if (currentMediaIndex !== -1) {
      if (direction === 'prev') {
        nextIndex = (currentMediaIndex - 1 + mediaTabs.length) % mediaTabs.length;
      } else {
        nextIndex = (currentMediaIndex + 1) % mediaTabs.length;
      }
    }
    if (mediaTabs[nextIndex]) {
      setActiveTabId(mediaTabs[nextIndex].id);
    }
  }, [mediaTabs, currentMediaIndex]);

  // Dynamic Head SEO for Active Files & Deep Links
  const urlFormatParam = useMemo(() => {
    if (typeof window !== 'undefined') {
      return new URLSearchParams(window.location.search).get('format');
    }
    return null;
  }, []);

  useFormatSeo({
    activeFileName: activeTab?.name,
    activeFormatId: urlFormatParam,
    baseCanonicalUrl: 'https://file.suhail.top'
  });

  // File Live Sync Callback
  const handleFileUpdated = useCallback((updated: Partial<TabFile> & { id: string }) => {
    setTabs(prev =>
      prev.map(t => (t.id === updated.id ? { ...t, ...updated } : t))
    );
  }, []);

  const handleNotify = useCallback((type: 'info' | 'success' | 'warning', title: string, message: string) => {
    addToast(type, title, message);
  }, [addToast]);

  // Connect Live Sync hook to all active tabs
  const { isSyncing } = useLiveSync({
    tabs,
    onFileUpdated: handleFileUpdated,
    onNotify: handleNotify
  });

  const hydratingIdsRef = useRef<Set<string>>(new Set());
  const recentTabIdsRef = useRef<string[]>([]);

  const SKIP_DIR_NAMES = useMemo(
    () => new Set(['node_modules', '.git', 'dist', 'build', '.next', 'coverage', '__pycache__', '.cache', 'target']),
    []
  );

  // Determine whether a tab should read text, binary buffer, or stream directly from disk via ObjectURL / File.slice()
  const getHydrationStrategy = useCallback((cat: FileCategory, ext: string, mime: string, _fileSize: number = 0): 'stream' | 'text' | 'binary' => {
    if (cat === 'video' || cat === 'audio' || cat === 'pdf' || cat === 'archive' || cat === 'binary') return 'stream';
    if (cat === 'image' && ext !== 'svg') return 'stream';

    const isBinaryEbook = ['epub', 'mobi', 'azw', 'azw3', 'odt', 'pages', 'key', 'numbers', 'odp'].includes(ext);
    if (isBinaryEbook) return 'binary';

    const isBinaryDb = ['db', 'sqlite', 'sqlite3', 'accdb', 'mdb', 'dbf', 'parquet'].includes(ext);
    if (cat === 'database' && isBinaryDb) return 'binary';

    const isBinaryCert = ['der', 'p12', 'pfx'].includes(ext);
    if (cat === 'certificate' && isBinaryCert) return 'binary';

    if (cat === 'excel' && !['csv', 'tsv'].includes(ext)) return 'binary';

    const isTextFormat =
      [
        'code',
        'html',
        'markdown',
        'text',
        'json',
        'log',
        'subtitle',
        'geojson',
        'http'
      ].includes(cat) ||
      (cat === 'database' && !isBinaryDb) ||
      (cat === 'certificate' && !isBinaryCert) ||
      ['csv', 'tsv', 'svg'].includes(ext) ||
      mime.startsWith('text/') ||
      [
        'ts', 'tsx', 'mts', 'cts', 'js', 'jsx', 'sql', 'json', 'xml', 'yaml', 'yml',
        'env', 'ini', 'toml', 'log', 'srt', 'vtt', 'properties', 'http', 'rest',
        'pem', 'crt', 'cer', 'key', 'pub', 'csr', 'rtf'
      ].includes(ext);

    if (isTextFormat) return 'text';
    return 'binary';
  }, []);

  // Process raw File object into TabFile (Zero-copy metadata-first ingestion: opens 100s of files in ms)
  const processFile = async (
    file: File,
    handle?: FileSystemFileHandle,
    sourceUrl?: string,
    relativePath?: string
  ): Promise<TabFile> => {
    let category = detectFileCategory(file.name, file.type);
    const ext = getFileExtension(file.name);
    const tabId = `file-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;

    // Probe only first 2 KB for ambiguous extensions (.ts, .mts) or unknown binaries
    if (file.size > 0 && (['ts', 'mts'].includes(ext) || category === 'binary' || category === 'hex' || !ext)) {
      try {
        const sampleSlice = await file.slice(0, 2048).arrayBuffer();
        category = probeAmbiguousCategory(file.name, category, sampleSlice);
      } catch (_) {}
    }

    // Instant zero-copy Blob URL pointer for streaming media, PDFs, images, and downloads
    let objectUrl: string | undefined;
    try {
      objectUrl = URL.createObjectURL(file);
    } catch (_) {}

    const derivedPath = relativePath || (file as any).webkitRelativePath || undefined;

    return {
      id: tabId,
      name: file.name,
      relativePath: derivedPath,
      size: file.size,
      type: file.type || 'application/octet-stream',
      lastModified: file.lastModified,
      extension: ext,
      category,
      fileRaw: file,
      fileHandle: handle,
      objectUrl,
      sourceUrl,
      isHydrated: false,
      isLoadingContent: false,
      liveSyncActive: !!handle,
      lastSyncedAt: Date.now(),
      syncStatus: 'synced',
      viewMode: 'preview',
      zoomLevel: 100
    };
  };

  // Free cached buffers across all unmodified background file-backed tabs
  const evictBackgroundCaches = useCallback(
    (preserveIds: string[] = []) => {
      const protectedSet = new Set(preserveIds.filter(Boolean));
      setTabs(prev =>
        prev.map(t =>
          t.fileRaw && !t.hasUnsavedChanges && !protectedSet.has(t.id) && (t.arrayBuffer || t.textContent)
            ? { ...t, arrayBuffer: undefined, textContent: undefined, isHydrated: false, isPartialPreview: false }
            : t
        )
      );
    },
    []
  );

  // Global uncaught error & unhandled rejection safeguard (catches background OOM/worker failures)
  useEffect(() => {
    const isMemErr = (msg: string) =>
      /out of memory|allocation|invalid array length|invalid string length|quota|call stack/i.test(msg);

    const handleGlobalError = (event: ErrorEvent) => {
      const msg = event.message || event.error?.message || '';
      if (!msg) return;
      if (isMemErr(msg)) {
        event.preventDefault();
        evictBackgroundCaches([activeTabId || '', isSplitView && splitTabId ? splitTabId : '']);
        addToast(
          'warning',
          'Browser Memory Limit Protection',
          'Freed background tab buffers to keep your active workspace responsive.'
        );
      }
    };

    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      const reason = event.reason;
      const msg = typeof reason === 'string' ? reason : reason?.message || '';
      if (!msg) return;
      if (isMemErr(msg)) {
        event.preventDefault();
        evictBackgroundCaches([activeTabId || '', isSplitView && splitTabId ? splitTabId : '']);
        addToast(
          'warning',
          'Memory Allocation Prevented',
          'Cleared inactive tab buffers after a large file exceeded browser RAM limits.'
        );
      }
    };

    window.addEventListener('error', handleGlobalError);
    window.addEventListener('unhandledrejection', handleUnhandledRejection);
    return () => {
      window.removeEventListener('error', handleGlobalError);
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
    };
  }, [activeTabId, splitTabId, isSplitView, evictBackgroundCaches, addToast]);

  // Lazy on-demand hydration + LRU background memory eviction (keeps RAM < 250 MB across hundreds of tabs)
  useEffect(() => {
    const visibleIds = [activeTabId, isSplitView ? splitTabId : null].filter(
      (id): id is string => !!id && id !== 'welcome'
    );
    if (visibleIds.length === 0) return;

    // Update LRU recency order
    recentTabIdsRef.current = [
      ...visibleIds,
      ...recentTabIdsRef.current.filter(id => !visibleIds.includes(id))
    ];

    const targets = visibleIds
      .map(id => tabs.find(t => t.id === id))
      .filter((t): t is TabFile =>
        !!t &&
        !!t.fileRaw &&
        !t.isHydrated &&
        !t.isLoadingContent &&
        !t.loadError &&
        t.viewMode !== 'hex' &&
        !hydratingIdsRef.current.has(t.id)
      );

    if (targets.length === 0) return;

    targets.forEach(async (tab) => {
      const file = (await getFreshDiskFile(tab)) || tab.fileRaw;
      if (!file) return;

      hydratingIdsRef.current.add(tab.id);
      setTabs(prev => prev.map(t => (t.id === tab.id ? { ...t, fileRaw: file, size: file.size, isLoadingContent: true, loadError: undefined } : t)));

      const currentCategory = tab.activeReader || tab.category;
      const strategy = getHydrationStrategy(currentCategory, tab.extension, tab.type, file.size);

      let textContent: string | undefined;
      let arrayBuffer: ArrayBuffer | undefined;
      let isPartialPreview = false;
      let diskStreamOffset = tab.diskStreamOffset;
      let diskStreamEndOffset = tab.diskStreamEndOffset;
      let diskStreamWindowBytes = tab.diskStreamWindowBytes;
      let loadError: string | undefined;

      const formatReadError = async (err: any): Promise<string> => {
        const name = err?.name || '';
        const msg = err?.message || '';
        const canSlice = await file
          .slice(0, Math.min(file.size, 64))
          .arrayBuffer()
          .then(() => true)
          .catch(() => false);

        if (file.size >= 1.9 * 1024 * 1024 * 1024 || (name === 'NotReadableError' && canSlice)) {
          return `Browsers cannot load a single contiguous ${formatFileSize(file.size)} buffer into JavaScript RAM (~2 GB hard browser limit). The file on disk is readable — use Stream in Hex or Direct Disk Read instead.`;
        }
        if (name === 'NotReadableError' || name === 'NotFoundError') {
          return 'The browser lost disk read access or the file was moved/modified on disk. Re-open the file to continue.';
        }
        if (name === 'SecurityError' || name === 'NotAllowedError') {
          return 'Browser permission to read this file was denied or expired.';
        }
        if (err instanceof RangeError || /memory|allocation|length|quota/i.test(msg)) {
          return `Not enough browser heap RAM to buffer "${tab.name}" (${formatFileSize(file.size)}).`;
        }
        return msg || `Could not read "${tab.name}" from local storage.`;
      };

      try {
        if (strategy === 'text') {
          const TEXT_FULL_LIMIT = 2 * 1024 * 1024;
          const DEFAULT_WINDOW_BYTES = tab.diskStreamWindowBytes || 2 * 1024 * 1024;
          if (file.size <= TEXT_FULL_LIMIT || (tab.bypassSizeLimit && file.size <= 500 * 1024 * 1024)) {
            if (tab.bypassSizeLimit) {
              evictBackgroundCaches([tab.id, ...visibleIds]);
            }
            try {
              const win = await readDiskTextWindow(file, 0, file.size);
              textContent = win.text;
              diskStreamOffset = 0;
              diskStreamEndOffset = win.endOffset;
              isPartialPreview = false;
            } catch (readErr: any) {
              if (tab.bypassSizeLimit) {
                throw readErr;
              }
              const win = await readDiskTextWindow(file, 0, DEFAULT_WINDOW_BYTES, {
                alignLines: false,
                prependFirstLineHeader: ['csv', 'tsv'].includes(tab.extension.toLowerCase())
              });
              textContent = win.text;
              diskStreamOffset = win.startOffset;
              diskStreamEndOffset = win.endOffset;
              diskStreamWindowBytes = DEFAULT_WINDOW_BYTES;
              isPartialPreview = win.isPartial;
            }
          } else {
            const reqOffset = tab.diskStreamOffset || 0;
            const win = await readDiskTextWindow(file, reqOffset, DEFAULT_WINDOW_BYTES, {
              alignLines: reqOffset > 0,
              prependFirstLineHeader: ['csv', 'tsv'].includes(tab.extension.toLowerCase())
            });
            textContent = win.text;
            diskStreamOffset = win.startOffset;
            diskStreamEndOffset = win.endOffset;
            diskStreamWindowBytes = DEFAULT_WINDOW_BYTES;
            isPartialPreview = win.isPartial;
          }
        } else if (strategy === 'binary') {
          const MAX_BINARY_PARSE = 250 * 1024 * 1024;
          const BROWSER_BUFFER_CEILING = 1.9 * 1024 * 1024 * 1024;
          if (file.size >= BROWSER_BUFFER_CEILING) {
            loadError = `"${tab.name}" is ${formatFileSize(file.size)}, which exceeds the browser's ~2 GB single-ArrayBuffer limit. Stream raw bytes cleanly in Hex mode without buffering the whole file.`;
          } else if (file.size <= MAX_BINARY_PARSE || tab.bypassSizeLimit) {
            if (tab.bypassSizeLimit) {
              evictBackgroundCaches([tab.id, ...visibleIds]);
            }
            try {
              arrayBuffer = await file.arrayBuffer();
            } catch (bufErr: any) {
              if (bufErr instanceof RangeError || /memory|allocation|length/i.test(bufErr?.message || '')) {
                evictBackgroundCaches([tab.id, ...visibleIds]);
                await new Promise(resolve => setTimeout(resolve, 40));
                arrayBuffer = await file.arrayBuffer();
              } else {
                throw bufErr;
              }
            }
          } else {
            loadError = `"${tab.name}" (${formatFileSize(file.size)}) exceeds the 250 MB safe browser parser budget for full container decoding. Stream bytes instantaneously in Hex mode or choose Load Full File Anyway if your device has sufficient RAM.`;
            addToast(
              'warning',
              'Large Binary Container (>250 MB)',
              `"${tab.name}" exceeds the default 250 MB safety limit. Stream in Hex or bypass the limit from the pane.`
            );
          }
        }
      } catch (err: any) {
        loadError = await formatReadError(err);
        addToast('error', 'Failed to Read File', loadError);
      } finally {
        hydratingIdsRef.current.delete(tab.id);
      }

      setTabs(prev => {
        const updated = prev.map(t =>
          t.id === tab.id
            ? {
                ...t,
                textContent: textContent !== undefined ? textContent : t.textContent,
                arrayBuffer: arrayBuffer !== undefined ? arrayBuffer : t.arrayBuffer,
                isHydrated: true,
                isLoadingContent: false,
                isPartialPreview,
                diskStreamOffset,
                diskStreamEndOffset,
                diskStreamWindowBytes,
                loadError
              }
            : t
        );

        // Enforce 250 MB LRU budget across background unmodified file-backed tabs
        const LRU_BUDGET_BYTES = 250 * 1024 * 1024;
        const calcTabBytes = (t: TabFile) =>
          (t.arrayBuffer?.byteLength || 0) + (t.textContent ? t.textContent.length * 2 : 0);

        let totalHydratedBytes = updated.reduce((sum, t) => sum + calcTabBytes(t), 0);
        if (totalHydratedBytes <= LRU_BUDGET_BYTES) return updated;

        const protectedIds = new Set([activeTabId, isSplitView ? splitTabId : null].filter(Boolean));
        const evictable = updated
          .filter(t => t.fileRaw && t.isHydrated && !t.hasUnsavedChanges && !protectedIds.has(t.id) && calcTabBytes(t) > 0)
          .sort((a, b) => {
            const idxA = recentTabIdsRef.current.indexOf(a.id);
            const idxB = recentTabIdsRef.current.indexOf(b.id);
            const rankA = idxA === -1 ? Number.MAX_SAFE_INTEGER : idxA;
            const rankB = idxB === -1 ? Number.MAX_SAFE_INTEGER : idxB;
            return rankB - rankA; // Evict least-recently-used first
          });

        const toEvict = new Set<string>();
        for (const candidate of evictable) {
          if (totalHydratedBytes <= LRU_BUDGET_BYTES) break;
          totalHydratedBytes -= calcTabBytes(candidate);
          toEvict.add(candidate.id);
        }

        if (toEvict.size === 0) return updated;
        return updated.map(t =>
          toEvict.has(t.id)
            ? { ...t, arrayBuffer: undefined, textContent: undefined, isHydrated: false, isPartialPreview: false }
            : t
        );
      });
    });
  }, [activeTabId, splitTabId, isSplitView, tabs, getHydrationStrategy, evictBackgroundCaches, addToast]);

  // Open Remote File from URL
  const handleFileFromUrl = async (file: File, sourceUrl: string) => {
    try {
      const tab = await processFile(file, undefined, sourceUrl);
      setTabs(prev => [...prev, tab]);
      setActiveTabId(tab.id);
      addToast('success', 'Remote File Loaded', `Successfully opened "${file.name}" from URL.`);
    } catch (err: any) {
      addToast('error', 'Failed to Open File', err.message || 'Could not process remote file.');
    }
  };

  // Load Sample Code Runner Snippet
  const handleLoadSampleSnippet = (code: string, filename: string, _language: string) => {
    const ext = filename.split('.').pop() || 'js';
    const category = detectFileCategory(filename, '');
    const tabId = `snippet-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const newTab: TabFile = {
      id: tabId,
      name: filename,
      size: new Blob([code]).size,
      type: 'text/plain',
      lastModified: Date.now(),
      extension: ext,
      category,
      textContent: code,
      liveSyncActive: false,
      syncStatus: 'synced',
      viewMode: 'preview',
      zoomLevel: 100
    };
    setTabs(prev => [...prev, newTab]);
    setActiveTabId(tabId);
    addToast('info', 'Code Sample Loaded', `Opened ${filename} ready for execution.`);
  };

  // Insert Import Statement into Active Code Editor Tab
  const handleInsertImportStatement = (statement: string) => {
    if (!activeTabId) {
      // Create new scratchpad tab if no tab is open
      handleLoadSampleSnippet(`${statement}\nconsole.log("Ready to execute with imported package.");\n`, 'scratchpad.ts', 'typescript');
      return;
    }
    setTabs(prev =>
      prev.map(t => {
        if (t.id === activeTabId) {
          const prevText = t.textContent || '';
          return {
            ...t,
            textContent: `${statement}${prevText}`,
            hasUnsavedChanges: true
          };
        }
        return t;
      })
    );
    addToast('success', 'Import Inserted', `Added import statement to "${tabs.find(t => t.id === activeTabId)?.name || 'active file'}".`);
  };

  // Create In-Memory Interactive Scratchpad
  const handleNewScratchpad = (type: 'ts' | 'python' | 'sql' | 'markdown' | 'html' | 'json') => {
    let filename = 'scratchpad.ts';
    let code = '';
    let category: FileCategory = 'code';

    if (type === 'ts') {
      filename = `playground-${Date.now().toString().slice(-4)}.ts`;
      code = `// In-Browser TypeScript & NPM Execution Engine
import _ from 'lodash';
import dayjs from 'dayjs';

console.log("🚀 OmniView TypeScript Sandbox initialized!");
console.log("Current Date & Time:", dayjs().format('YYYY-MM-DD HH:mm:ss'));

// Test Lodash utility transformations
const numbers = [10, 20, 30, 40, 50];
const shuffled = _.shuffle(numbers);
const mean = _.mean(numbers);

console.log("Original Numbers:", numbers);
console.log("Shuffled:", shuffled);
console.log("Mean Average:", mean);
`;
      category = 'code';
    } else if (type === 'python') {
      filename = `script-${Date.now().toString().slice(-4)}.py`;
      code = `# In-Browser Python 3.12 (Pyodide WebAssembly Engine)
import math
import sys

print("🐍 Python 3.12 running client-side in browser!")
print(f"Platform: {sys.platform}")

# Calculate prime numbers
def primes_up_to(n):
    primes = []
    for num in range(2, n + 1):
        if all(num % p != 0 for p in primes):
            primes.append(num)
    return primes

result = primes_up_to(50)
print("Primes up to 50:", result)
print("Pi constant:", math.pi)
`;
      category = 'code';
    } else if (type === 'sql') {
      filename = `database-${Date.now().toString().slice(-4)}.sql`;
      code = `-- In-Browser SQLite & AlaSQL Relational Console
CREATE TABLE customers (
  id INTEGER PRIMARY KEY,
  name TEXT,
  email TEXT,
  balance REAL
);

INSERT INTO customers (id, name, email, balance) VALUES
  (1, 'Alice Johnson', 'alice@example.com', 2500.50),
  (2, 'Bob Smith', 'bob@example.com', 1840.00),
  (3, 'Charlie Brown', 'charlie@example.com', 4320.75),
  (4, 'Diana Prince', 'diana@example.com', 9500.00);

SELECT * FROM customers WHERE balance > 2000 ORDER BY balance DESC;
`;
      category = 'database';
    } else if (type === 'markdown') {
      filename = `notes-${Date.now().toString().slice(-4)}.md`;
      code = `# Project Notes & Scratchpad

Created with **OmniView Studio** — 100% offline in-browser previewer.

## Action Items
- [x] Test dynamic NPM package loader
- [x] Run client-side Python 3.12 script
- [ ] Inspect SQLite database schema

## Performance Summary
| Metric | Value | Status |
| :--- | :--- | :--- |
| Load Time | < 50ms | 🟢 Instant |
| Memory Footprint | < 15MB | 🟢 Lightweight |
| Server Uploads | 0 bytes | 🛡️ 100% Private |

> *"True craftsmanship is zero-latency execution with elegant typography."*
`;
      category = 'markdown';
    } else if (type === 'html') {
      filename = `canvas-${Date.now().toString().slice(-4)}.html`;
      code = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Interactive Sandbox</title>
  <style>
    body { font-family: system-ui, sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; margin: 0; background: #0f172a; color: #f8fafc; }
    canvas { background: #1e293b; border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.4); }
    h1 { font-size: 1.25rem; margin-bottom: 0.5rem; }
  </style>
</head>
<body>
  <h1>Interactive Particles</h1>
  <canvas id="stage" width="400" height="250"></canvas>
  <script>
    const canvas = document.getElementById('stage');
    const ctx = canvas.getContext('2d');
    let t = 0;
    function render() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < 30; i++) {
        const x = canvas.width / 2 + Math.cos(t * 0.05 + i * 0.2) * (50 + i * 3);
        const y = canvas.height / 2 + Math.sin(t * 0.05 + i * 0.2) * (30 + i * 2);
        ctx.fillStyle = 'hsl(' + (i * 12 + t * 2) % 360 + ', 80%, 65%)';
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      t++;
      requestAnimationFrame(render);
    }
    render();
  </script>
</body>
</html>`;
      category = 'html';
    } else if (type === 'json') {
      filename = `payload-${Date.now().toString().slice(-4)}.json`;
      code = JSON.stringify(
        {
          appName: "OmniView File Studio",
          developer: "Suhail Akhtar",
          website: "https://suhail.top",
          version: "v2.1.0",
          features: [
            "60+ File Formats",
            "In-Browser Python 3.12 Runtime",
            "Dynamic NPM Package Loader",
            "SQLite & AlaSQL Engine",
            "Hex Byte Inspector",
            "100% Client-Side Privacy"
          ],
          offlineMode: true,
          createdTimestamp: new Date().toISOString()
        },
        null,
        2
      );
      category = 'json';
    }

    const tabId = `scratchpad-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const enc = new TextEncoder();
    const bytes = enc.encode(code);

    const newTab: TabFile = {
      id: tabId,
      name: filename,
      size: bytes.byteLength,
      type: 'text/plain',
      lastModified: Date.now(),
      extension: filename.split('.').pop() || '',
      category,
      textContent: code,
      arrayBuffer: bytes.buffer,
      liveSyncActive: false,
      lastSyncedAt: Date.now(),
      syncStatus: 'synced',
      viewMode: 'preview',
      zoomLevel: 100
    };

    setTabs(prev => [...prev, newTab]);
    setActiveTabId(tabId);
    addToast('success', 'Scratchpad Created', `Created "${filename}" in workspace.`);
  };

  // Parallel batched file ingestion (isolates per-file failures so valid files always open)
  const ingestPendingItems = async (
    items: { file?: File; handle?: FileSystemFileHandle; relativePath?: string; errorName?: string; errorMessage?: string }[]
  ): Promise<TabFile[]> => {
    if (items.length === 0) return [];
    const showProgress = items.length > 10;
    if (showProgress) {
      const firstName = items[0]?.file?.name || items[0]?.errorName || 'files';
      setParsingState({ active: true, total: items.length, completed: 0, currentName: firstName });
    }

    const makeErrorTab = (name: string, message: string, relativePath?: string, handle?: FileSystemFileHandle): TabFile => ({
      id: `file-err-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      name: name || 'Unreadable File',
      relativePath,
      size: 0,
      type: 'application/octet-stream',
      lastModified: Date.now(),
      extension: getFileExtension(name || ''),
      category: detectFileCategory(name || ''),
      fileHandle: handle,
      isHydrated: true,
      isLoadingContent: false,
      loadError: message,
      liveSyncActive: false,
      syncStatus: 'error',
      viewMode: 'preview',
      zoomLevel: 100
    });

    const BATCH_SIZE = 25;
    const created: TabFile[] = [];
    let failedCount = 0;

    for (let i = 0; i < items.length; i += BATCH_SIZE) {
      const batch = items.slice(i, i + BATCH_SIZE);
      const settled = await Promise.allSettled(
        batch.map(async (item) => {
          if (item.errorMessage || !item.file) {
            failedCount++;
            return makeErrorTab(
              item.errorName || item.handle?.name || 'Unreadable File',
              item.errorMessage || 'Could not access this file on disk.',
              item.relativePath,
              item.handle
            );
          }
          try {
            return await processFile(item.file, item.handle, undefined, item.relativePath);
          } catch (err: any) {
            failedCount++;
            return makeErrorTab(
              item.file.name || 'Unreadable File',
              err?.message || 'Could not read this file.',
              item.relativePath,
              item.handle
            );
          }
        })
      );
      for (const res of settled) {
        if (res.status === 'fulfilled' && res.value) {
          created.push(res.value);
        }
      }
      if (showProgress) {
        const completed = Math.min(items.length, i + batch.length);
        const lastItem = batch[batch.length - 1];
        const lastFile = lastItem?.file?.name || lastItem?.errorName || '';
        setParsingState({ active: true, total: items.length, completed, currentName: lastFile });
      }
    }

    if (showProgress) {
      setParsingState({ active: false, total: 0, completed: 0, currentName: '' });
    }
    if (failedCount > 0) {
      addToast(
        'warning',
        `${failedCount} File${failedCount > 1 ? 's' : ''} Had Read Errors`,
        `Opened ${created.length - failedCount} valid file(s); failed file(s) kept in error tabs.`
      );
    }
    return created;
  };

  // Handle drag & drop or input file list
  const handleFilesSelected = async (files: FileList | File[]) => {
    const fileArray = Array.from(files || []).filter(Boolean);
    if (fileArray.length === 0) return;

    const newTabs = await ingestPendingItems(fileArray.map(file => ({ file })));

    if (newTabs.length > 0) {
      const firstHealthy = newTabs.find(t => !t.loadError) || newTabs[0];
      setTabs(prev => [...prev, ...newTabs]);
      setActiveTabId(firstHealthy.id);
      const okCount = newTabs.filter(t => !t.loadError).length;
      if (okCount > 0) {
        addToast('success', 'Files Ready', `Indexed ${okCount} file(s) for direct disk reading.`);
      }
    }
  };

  // Recursive Directory Handle Collector (File System Access API, skips build/dependency folders, cap 500)
  const collectFilesFromDirHandle = async (
    dirHandle: any,
    prefix = '',
    limit = 500
  ): Promise<{ file: File; handle: FileSystemFileHandle; relativePath: string }[]> => {
    const collected: { file: File; handle: FileSystemFileHandle; relativePath: string }[] = [];
    try {
      for await (const entry of dirHandle.values()) {
        if (collected.length >= limit) break;
        const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
        if (entry.kind === 'file') {
          try {
            const file = await entry.getFile();
            collected.push({ file, handle: entry, relativePath: rel });
          } catch (_) {
            // Skip unreadable/locked system entries without aborting directory scan
          }
        } else if (entry.kind === 'directory' && !entry.name.startsWith('.') && !SKIP_DIR_NAMES.has(entry.name)) {
          const nested = await collectFilesFromDirHandle(entry, rel, limit - collected.length);
          collected.push(...nested);
        }
      }
    } catch (_) {}
    return collected;
  };

  // Recursive WebkitEntry Collector (standard drag-and-drop directory fallback, cap 500)
  const collectFilesFromEntry = async (
    entry: any,
    prefix = '',
    limit = 500
  ): Promise<{ file: File; relativePath: string }[]> => {
    if (!entry || limit <= 0) return [];
    if (entry.isFile) {
      return new Promise(resolve => {
        entry.file(
          (file: File) => resolve([{ file, relativePath: prefix ? `${prefix}/${file.name}` : file.name }]),
          () => resolve([])
        );
      });
    }
    if (entry.isDirectory) {
      if (SKIP_DIR_NAMES.has(entry.name)) return [];
      const reader = entry.createReader();
      const results: { file: File; relativePath: string }[] = [];
      const readAll = (): Promise<any[]> =>
        new Promise(resolve => {
          const all: any[] = [];
          const step = () => {
            reader.readEntries(
              (batch: any[]) => {
                if (!batch.length) resolve(all);
                else {
                  all.push(...batch);
                  step();
                }
              },
              () => resolve(all)
            );
          };
          step();
        });
      const entries = await readAll();
      for (const child of entries) {
        if (results.length >= limit) break;
        if (child.name?.startsWith('.') || SKIP_DIR_NAMES.has(child.name)) continue;
        const childPrefix = prefix ? `${prefix}/${entry.name}` : entry.name;
        const sub = await collectFilesFromEntry(child, childPrefix, limit - results.length);
        results.push(...sub);
      }
      return results;
    }
    return [];
  };

  // Global App-Level Drag and Drop Handlers
  const handleAppDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current += 1;
    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      setIsDraggingOverApp(true);
    }
  };

  const handleAppDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current -= 1;
    if (dragCounter.current <= 0) {
      dragCounter.current = 0;
      setIsDraggingOverApp(false);
    }
  };

  const handleAppDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleAppDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current = 0;
    setIsDraggingOverApp(false);

    // IMPORTANT: Chromium clears DataTransferItemList after the first `await`,
    // so capture all File / Entry / Handle references synchronously BEFORE awaiting anything.
    const fallbackFiles = Array.from(e.dataTransfer.files || []);
    const capturedItems = Array.from(e.dataTransfer.items || [])
      .filter(item => item.kind === 'file')
      .map(item => {
        const handlePromise: Promise<any> | null =
          'getAsFileSystemHandle' in item
            ? Promise.resolve((item as any).getAsFileSystemHandle()).catch(() => null)
            : null;
        let webkitEntry: any = null;
        try {
          if ('webkitGetAsEntry' in item) {
            webkitEntry = (item as any).webkitGetAsEntry();
          }
        } catch (_) {}
        let syncFile: File | null = null;
        try {
          syncFile = item.getAsFile();
        } catch (_) {}
        return { handlePromise, webkitEntry, syncFile };
      });

    const pendingItems: {
      file?: File;
      handle?: FileSystemFileHandle;
      relativePath?: string;
      errorName?: string;
      errorMessage?: string;
    }[] = [];

    if (capturedItems.length > 0) {
      const resolvedGroups = await Promise.allSettled(
        capturedItems.map(async ({ handlePromise, webkitEntry, syncFile }) => {
          const group: typeof pendingItems = [];
          let handled = false;

          if (handlePromise) {
            try {
              const handle = await handlePromise;
              if (handle?.kind === 'file') {
                try {
                  const file = await handle.getFile();
                  group.push({ file, handle, relativePath: file.name });
                  handled = true;
                } catch (fileErr: any) {
                  if (syncFile) {
                    group.push({ file: syncFile, relativePath: syncFile.name });
                  } else {
                    group.push({
                      handle,
                      errorName: handle.name,
                      errorMessage: fileErr?.message || 'Could not read dropped file from disk.'
                    });
                  }
                  handled = true;
                }
              } else if (handle?.kind === 'directory') {
                const dirFiles = await collectFilesFromDirHandle(handle, handle.name);
                group.push(...dirFiles);
                handled = true;
              }
            } catch (_) {}
          }

          if (!handled && webkitEntry) {
            try {
              const entryFiles = await collectFilesFromEntry(webkitEntry);
              if (entryFiles.length > 0) {
                group.push(...entryFiles);
                handled = true;
              }
            } catch (_) {}
          }

          if (!handled && syncFile) {
            group.push({ file: syncFile });
          }

          return group;
        })
      );

      for (const res of resolvedGroups) {
        if (res.status === 'fulfilled' && res.value.length > 0) {
          pendingItems.push(...res.value);
        }
      }
    }

    if (pendingItems.length === 0 && fallbackFiles.length > 0) {
      for (const file of fallbackFiles) {
        pendingItems.push({ file });
      }
    }

    if (pendingItems.length === 0) return;

    if (pendingItems.length >= 500) {
      addToast(
        'info',
        'Folder File Cap (500)',
        'Indexed the first 500 readable files (automatically skipping node_modules, .git, and build folders).'
      );
    }

    const newTabs = await ingestPendingItems(pendingItems);

    if (newTabs.length > 0) {
      const firstHealthy = newTabs.find(t => !t.loadError) || newTabs[0];
      setTabs(prev => [...prev, ...newTabs]);
      setActiveTabId(firstHealthy.id);
      const okTabs = newTabs.filter(t => !t.loadError);
      const withLiveSync = okTabs.filter(t => t.liveSyncActive).length;
      if (withLiveSync > 0) {
        addToast('success', 'Files & Live Sync Ready', `Opened ${okTabs.length} file(s) (${withLiveSync} live-linked).`);
      } else if (okTabs.length > 0) {
        addToast('success', 'Files Opened', `Indexed ${okTabs.length} file(s) locally.`);
      }
    }
  };

  // Open Native File Picker with File System Access API
  const handleOpenFilePicker = async () => {
    if ('showOpenFilePicker' in window) {
      let handles: FileSystemFileHandle[] = [];
      try {
        handles = await (window as any).showOpenFilePicker({
          multiple: true
        });
      } catch (err: any) {
        if (err?.name === 'AbortError') {
          return;
        }
        triggerFallbackFileInput();
        return;
      }

      if (!handles || handles.length === 0) return;

      // Resolve each handle independently so one unreadable file never blocks the rest
      const settled = await Promise.allSettled(
        handles.map(async (handle: FileSystemFileHandle) => {
          const file = await handle.getFile();
          return { file, handle };
        })
      );

      const pending = settled.map((res, idx) => {
        if (res.status === 'fulfilled') {
          return res.value;
        }
        const badHandle = handles[idx];
        return {
          handle: badHandle,
          errorName: badHandle?.name || `File #${idx + 1}`,
          errorMessage: res.reason?.message || 'Browser could not read this file handle from disk.'
        };
      });

      const newTabs = await ingestPendingItems(pending);

      if (newTabs.length > 0) {
        const firstHealthy = newTabs.find(t => !t.loadError) || newTabs[0];
        setTabs(prev => [...prev, ...newTabs]);
        setActiveTabId(firstHealthy.id);
        const okCount = newTabs.filter(t => !t.loadError).length;
        if (okCount > 0) {
          addToast('success', 'Live Sync Active', `Opened ${okCount} local file(s) with direct disk reading.`);
        }
      }
    } else {
      triggerFallbackFileInput();
    }
  };

  // Open Local Folder Picker (showDirectoryPicker + webkitdirectory fallback)
  const handleOpenFolderPicker = async () => {
    if ('showDirectoryPicker' in window) {
      try {
        const dirHandle = await (window as any).showDirectoryPicker();
        const dirFiles = await collectFilesFromDirHandle(dirHandle, dirHandle.name);
        if (dirFiles.length === 0) {
          addToast('info', 'Empty Folder', 'No readable files found inside the selected directory.');
          return;
        }
        const newTabs = await ingestPendingItems(dirFiles);
        if (newTabs.length > 0) {
          const firstHealthy = newTabs.find(t => !t.loadError) || newTabs[0];
          setTabs(prev => [...prev, ...newTabs]);
          setActiveTabId(firstHealthy.id);
          const okCount = newTabs.filter(t => !t.loadError).length;
          if (okCount > 0) {
            addToast('success', 'Folder Opened', `Indexed ${okCount} file(s) from "${dirHandle.name}".`);
          }
        }
        return;
      } catch (err: any) {
        setParsingState({ active: false, total: 0, completed: 0, currentName: '' });
        if (err.name === 'AbortError') return;
      }
    }

    const input = document.createElement('input');
    input.type = 'file';
    (input as any).webkitdirectory = true;
    input.multiple = true;
    input.onchange = (e: any) => {
      if (e.target.files && e.target.files.length > 0) {
        handleFilesSelected(Array.from(e.target.files));
      }
    };
    input.click();
  };

  const triggerFallbackFileInput = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.multiple = true;
    input.onchange = (e: any) => {
      if (e.target.files) {
        handleFilesSelected(Array.from(e.target.files));
      }
    };
    input.click();
  };

  const handleOpenInSplitPane = useCallback((id: string) => {
    setSplitTabId(id);
    setIsSplitView(true);
  }, []);

  const handleToggleSplitView = useCallback(() => {
    setIsSplitView(prev => {
      const next = !prev;
      if (next && !splitTabId && tabs.length > 0) {
        const alt = tabs.find(t => t.id !== activeTabId) || tabs[0];
        if (alt) setSplitTabId(alt.id);
      }
      return next;
    });
  }, [splitTabId, tabs, activeTabId]);

  // Tab management actions
  const handleCloseTab = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const tabToClose = tabs.find(t => t.id === id);
    if (tabToClose?.objectUrl && !tabToClose.objectUrl.startsWith('data:')) {
      const isShared = tabs.some(t => t.id !== id && t.objectUrl === tabToClose.objectUrl);
      if (!isShared) {
        try {
          URL.revokeObjectURL(tabToClose.objectUrl);
        } catch (_) {}
      }
    }

    const remaining = tabs.filter(t => t.id !== id);
    setTabs(remaining);

    if (activeTabId === id) {
      setActiveTabId(remaining.length > 0 ? remaining[remaining.length - 1].id : null);
    }
  };

  const handleCloseOtherTabs = (id: string) => {
    tabs.forEach(t => {
      if (t.id !== id && t.objectUrl && !t.objectUrl.startsWith('data:')) {
        try {
          URL.revokeObjectURL(t.objectUrl);
        } catch (_) {}
      }
    });
    const remaining = tabs.filter(t => t.id === id);
    setTabs(remaining);
    setActiveTabId(id);
    addToast('info', 'Tabs Closed', 'Closed all other tabs.');
  };

  const handleCloseTabsToRight = (id: string) => {
    const index = tabs.findIndex(t => t.id === id);
    if (index !== -1) {
      const closing = tabs.slice(index + 1);
      closing.forEach(t => {
        if (t.objectUrl && !t.objectUrl.startsWith('data:')) {
          try {
            URL.revokeObjectURL(t.objectUrl);
          } catch (_) {}
        }
      });
      const remaining = tabs.slice(0, index + 1);
      setTabs(remaining);
      if (!remaining.some(t => t.id === activeTabId)) {
        setActiveTabId(id);
      }
      addToast('info', 'Tabs Closed', 'Closed tabs to the right.');
    }
  };

  const handleCloseAllTabs = () => {
    tabs.forEach(t => {
      if (t.objectUrl && !t.objectUrl.startsWith('data:')) {
        try {
          URL.revokeObjectURL(t.objectUrl);
        } catch (_) {}
      }
    });
    setTabs([]);
    setActiveTabId(null);
    addToast('info', 'All Tabs Closed', 'Workspace cleared.');
  };

  const handleRenameCurrentTab = (newName: string) => {
    if (!activeTabId) return;
    setTabs(prev =>
      prev.map(t =>
        t.id === activeTabId
          ? { ...t, name: newName }
          : t
      )
    );
    addToast('info', 'Document Renamed', `Renamed document to "${newName}".`);
  };

  const handleDuplicateTab = (id: string) => {
    const tabToDup = tabs.find(t => t.id === id);
    if (!tabToDup) return;
    const newTab: TabFile = {
      ...tabToDup,
      id: `file-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      name: `${tabToDup.name} (Copy)`
    };
    setTabs(prev => [...prev, newTab]);
    setActiveTabId(newTab.id);
    addToast('success', 'Tab Duplicated', `Created copy of "${tabToDup.name}".`);
  };

  const handleToggleLiveSyncTab = async (id: string) => {
    const target = tabs.find(t => t.id === id);
    if (!target) return;

    // If currently active, turn it off
    if (target.liveSyncActive) {
      setTabs(prev =>
        prev.map(t => (t.id === id ? { ...t, liveSyncActive: false } : t))
      );
      addToast('info', 'Live Sync', `Disabled live sync for "${target.name}".`);
      return;
    }

    // If target has a fileHandle already, turn it back on
    if (target.fileHandle) {
      setTabs(prev =>
        prev.map(t => (t.id === id ? { ...t, liveSyncActive: true, syncStatus: 'synced' } : t))
      );
      addToast('success', 'Live Sync Active', `Re-enabled real-time live sync for "${target.name}".`);
      return;
    }

    // If target does NOT have a fileHandle (e.g. opened via standard file input or sample)
    if ('showOpenFilePicker' in window) {
      try {
        const [handle] = await (window as any).showOpenFilePicker({
          multiple: false
        });
        if (handle) {
          const file = await handle.getFile();
          const updated = await processFile(file, handle);
          setTabs(prev =>
            prev.map(t => (t.id === id ? { ...updated, id: t.id } : t))
          );
          addToast('success', 'Live File Sync Active', `Linked "${file.name}" for real-time live sync.`);
          return;
        }
      } catch (err: any) {
        if (err.name === 'AbortError') {
          addToast('info', 'Live Sync', 'File picker was cancelled.');
        } else {
          // Inside iframe or security restricted environment
          setTabs(prev =>
            prev.map(t => (t.id === id ? { ...t, liveSyncActive: true } : t))
          );
          addToast('warning', 'Live Sync Note', 'Iframe security restricts direct disk access. Open app in a new tab for native File System API access.');
        }
        return;
      }
    } else {
      setTabs(prev =>
        prev.map(t => (t.id === id ? { ...t, liveSyncActive: true } : t))
      );
      addToast('info', 'Live Sync Enabled', `Enabled live sync for "${target.name}".`);
    }
  };

  const handleToggleHexViewTab = (id: string) => {
    setTabs(prev =>
      prev.map(t =>
        t.id === id ? { ...t, viewMode: t.viewMode === 'hex' ? 'preview' : 'hex' } : t
      )
    );
  };

  const handleDownloadTabFile = (id: string) => {
    const target = tabs.find(t => t.id === id);
    if (!target) return;

    if (target.objectUrl) {
      const a = document.createElement('a');
      a.href = target.objectUrl;
      a.download = target.name;
      a.click();
    } else if (target.fileRaw) {
      const url = URL.createObjectURL(target.fileRaw);
      const a = document.createElement('a');
      a.href = url;
      a.download = target.name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } else if (target.textContent) {
      const blob = new Blob([target.textContent], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = target.name;
      a.click();
      URL.revokeObjectURL(url);
    } else if (target.arrayBuffer) {
      const blob = new Blob([target.arrayBuffer]);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = target.name;
      a.click();
      URL.revokeObjectURL(url);
    }
    addToast('success', 'File Downloaded', `Initiated download for "${target.name}".`);
  };

  const handleToggleHexView = () => {
    if (!activeTabId) {
      addToast('info', 'No Active File', 'Open or select a file first to inspect its binary hex bytes.');
      return;
    }
    handleToggleHexViewTab(activeTabId);
  };

  const handleSetTabReader = (id: string, reader: FileCategory) => {
    setTabs(prev =>
      prev.map(t =>
        t.id === id
          ? {
              ...t,
              activeReader: reader,
              viewMode: reader === 'hex' ? 'hex' : 'preview',
              isHydrated: t.fileRaw && reader !== 'hex' ? false : t.isHydrated,
              loadError: undefined
            }
          : t
      )
    );
    addToast('info', 'Reader Mode Changed', `Switched reader mode for active file.`);
  };

  const handleTabContentChange = (id: string, newContent: string) => {
    setTabs(prev =>
      prev.map(t =>
        t.id === id
          ? {
              ...t,
              textContent: newContent,
              hasUnsavedChanges: true
            }
          : t
      )
    );
  };

  const handleSaveTabToDisk = async (id: string, contentToSave?: string): Promise<boolean> => {
    const tab = tabs.find(t => t.id === id);
    if (!tab) return false;

    const content = contentToSave !== undefined ? contentToSave : tab.textContent;
    if (content === undefined) return false;

    // Case 1: Tab already has a linked FileSystemFileHandle
    if (tab.fileHandle) {
      try {
        const writable = await (tab.fileHandle as any).createWritable();
        await writable.write(content);
        await writable.close();

        const updatedFile = await tab.fileHandle.getFile();
        setTabs(prev =>
          prev.map(t =>
            t.id === id
              ? {
                  ...t,
                  textContent: content,
                  lastModified: updatedFile.lastModified,
                  size: updatedFile.size,
                  lastSyncedAt: Date.now(),
                  syncStatus: 'synced',
                  hasUnsavedChanges: false
                }
              : t
          )
        );
        addToast('success', 'File Saved & Synced', `"${tab.name}" saved directly to disk.`);
        return true;
      } catch (err: any) {
        console.warn('Direct fileHandle write failed, attempting save picker fallback:', err);
      }
    }

    // Case 2: No fileHandle or permission requires picker
    if ('showSaveFilePicker' in window) {
      try {
        const handle = await (window as any).showSaveFilePicker({
          suggestedName: tab.name
        });
        if (handle) {
          const writable = await handle.createWritable();
          await writable.write(content);
          await writable.close();

          const newFile = await handle.getFile();
          setTabs(prev =>
            prev.map(t =>
              t.id === id
                ? {
                    ...t,
                    name: newFile.name,
                    fileHandle: handle,
                    liveSyncActive: true,
                    textContent: content,
                    lastModified: newFile.lastModified,
                    size: newFile.size,
                    lastSyncedAt: Date.now(),
                    syncStatus: 'synced',
                    hasUnsavedChanges: false
                  }
                : t
            )
          );
          addToast('success', 'Saved & Live Sync Linked', `Saved "${newFile.name}" and linked real-time live sync.`);
          return true;
        }
      } catch (err: any) {
        if (err.name !== 'AbortError') {
          handleDownloadTabFile(id);
        }
      }
    } else {
      handleDownloadTabFile(id);
    }
    return false;
  };

  const handleReloadTabFromDisk = async (id: string) => {
    const tab = tabs.find(t => t.id === id);
    if (!tab || (!tab.fileHandle && !tab.fileRaw)) {
      addToast('info', 'Direct Disk Read', 'This tab is in-memory only and not linked to a local file on disk.');
      return;
    }

    try {
      const file = (await getFreshDiskFile(tab)) || tab.fileRaw;
      if (!file) return;

      const strategy = getHydrationStrategy(tab.activeReader || tab.category, tab.extension, file.type, file.size);
      let textContent: string | undefined;
      let arrayBuffer: ArrayBuffer | undefined;
      let isPartialPreview = false;
      let diskStreamOffset = tab.diskStreamOffset || 0;
      let diskStreamEndOffset = tab.diskStreamEndOffset;
      const winBytes = tab.diskStreamWindowBytes || 2 * 1024 * 1024;

      if (strategy === 'text') {
        if (file.size <= 2 * 1024 * 1024 || (tab.bypassSizeLimit && file.size <= 500 * 1024 * 1024)) {
          const win = await readDiskTextWindow(file, 0, file.size);
          textContent = win.text;
          diskStreamOffset = 0;
          diskStreamEndOffset = win.endOffset;
        } else {
          const safeStart = Math.min(diskStreamOffset, Math.max(0, file.size - 1));
          const win = await readDiskTextWindow(file, safeStart, winBytes, {
            alignLines: safeStart > 0,
            prependFirstLineHeader: ['csv', 'tsv'].includes(tab.extension.toLowerCase())
          });
          textContent = win.text;
          diskStreamOffset = win.startOffset;
          diskStreamEndOffset = win.endOffset;
          isPartialPreview = win.isPartial;
        }
      } else if (strategy === 'binary' && (file.size <= 250 * 1024 * 1024 || (tab.bypassSizeLimit && file.size < 1.9 * 1024 * 1024 * 1024))) {
        arrayBuffer = await file.arrayBuffer();
      }

      if (tab.objectUrl && !tab.objectUrl.startsWith('data:')) {
        try {
          URL.revokeObjectURL(tab.objectUrl);
        } catch (_) {}
      }
      const objectUrl = URL.createObjectURL(file);

      setTabs(prev =>
        prev.map(t =>
          t.id === id
            ? {
                ...t,
                fileRaw: file,
                textContent: textContent !== undefined ? textContent : undefined,
                arrayBuffer: arrayBuffer !== undefined ? arrayBuffer : undefined,
                objectUrl,
                isHydrated: true,
                isPartialPreview,
                diskStreamOffset,
                diskStreamEndOffset,
                diskStreamWindowBytes: winBytes,
                loadError: undefined,
                lastModified: file.lastModified,
                size: file.size,
                lastSyncedAt: Date.now(),
                syncStatus: 'synced',
                hasUnsavedChanges: false,
                syncCount: (t.syncCount || 0) + 1
              }
            : t
        )
      );
      addToast('success', 'Refreshed from Disk', `"${tab.name}" re-read directly from disk.`);
    } catch (err: any) {
      addToast('error', 'Reload Failed', `Could not read "${tab.name}" from disk: ${err.message}`);
    }
  };

  const handleDiskStreamSeek = useCallback(async (tabId: string, requestedOffset: number, requestedWindowBytes?: number) => {
    const tab = tabs.find(t => t.id === tabId);
    if (!tab || (!tab.fileRaw && !tab.fileHandle)) return;

    try {
      const file = (await getFreshDiskFile(tab)) || tab.fileRaw;
      if (!file) return;

      const winBytes = requestedWindowBytes || tab.diskStreamWindowBytes || 2 * 1024 * 1024;
      const win = await readDiskTextWindow(file, requestedOffset, winBytes, {
        alignLines: requestedOffset > 0,
        prependFirstLineHeader: ['csv', 'tsv'].includes(tab.extension.toLowerCase())
      });

      setTabs(prev =>
        prev.map(t =>
          t.id === tabId
            ? {
                ...t,
                fileRaw: file,
                size: file.size,
                lastModified: file.lastModified,
                textContent: win.text,
                isHydrated: true,
                isPartialPreview: win.isPartial,
                bypassSizeLimit: false,
                diskStreamOffset: win.startOffset,
                diskStreamEndOffset: win.endOffset,
                diskStreamWindowBytes: winBytes,
                loadError: undefined
              }
            : t
        )
      );
    } catch (err: any) {
      addToast('error', 'Disk Seek Failed', err?.message || 'Could not read that byte range from disk.');
    }
  }, [tabs, addToast]);

  const liveSyncCount = tabs.filter(t => t.liveSyncActive).length;
  const splitTab = isSplitView ? tabs.find(t => t.id === splitTabId) || null : null;

  const handleRetryTabHydration = (tabId: string) => {
    evictBackgroundCaches([tabId]);
    setTabs(prev =>
      prev.map(t => (t.id === tabId ? { ...t, isHydrated: false, loadError: undefined } : t))
    );
  };

  const handleForceBypassSizeLimit = (tabId: string) => {
    const target = tabs.find(t => t.id === tabId);
    evictBackgroundCaches([tabId]);
    if (target) {
      addToast(
        'info',
        'Bypassing Size Limit',
        `Clearing background cache and loading full "${target.name}" (${formatFileSize(target.size)})...`
      );
    }
    setTabs(prev =>
      prev.map(t =>
        t.id === tabId
          ? { ...t, bypassSizeLimit: true, isHydrated: false, isPartialPreview: false, loadError: undefined }
          : t
      )
    );
  };

  const renderTabViewer = (tab: TabFile) => {
    if (tab.viewMode === 'hex') {
      return (
        <HexViewer
          arrayBuffer={tab.arrayBuffer}
          textContent={tab.textContent}
          fileRaw={tab.fileRaw}
          filename={tab.name}
        />
      );
    }

    if (tab.isLoadingContent) {
      return (
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-background">
          <Loader2 className="w-5 h-5 text-primary animate-spin mb-2.5" />
          <p className="text-xs font-medium text-foreground">
            Loading {tab.name}
          </p>
          <p className="text-[11px] font-mono text-muted-foreground tabular-nums mt-0.5">
            {formatFileSize(tab.size)} · Reading local bytes into workspace
          </p>
        </div>
      );
    }

    if (tab.loadError) {
      return (
        <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-8 bg-background text-foreground overflow-auto">
          <div className="studio-surface max-w-md w-full rounded-[6px] border border-border bg-card p-6 space-y-4 text-left">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-md bg-amber-500/10 text-amber-500 border border-amber-500/20 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div className="min-w-0 space-y-1">
                <h3 className="font-display text-sm font-semibold text-foreground text-balance">
                  Cannot Buffer Entire File in Memory
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed break-words">
                  {tab.name} · {formatFileSize(tab.size)}
                </p>
              </div>
            </div>

            <div className="py-2.5 border-y border-border text-xs text-muted-foreground leading-relaxed break-words">
              {tab.loadError}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm" onClick={() => handleToggleHexViewTab(tab.id)} className="gap-1.5 text-xs">
                <Binary className="w-3.5 h-3.5" />
                <span>Stream in Hex</span>
              </Button>
              {tab.fileRaw && (
                <Button variant="outline" size="sm" onClick={() => handleSetTabReader(tab.id, 'text')} className="gap-1.5 text-xs">
                  <FileText className="w-3.5 h-3.5" />
                  <span>Stream as Text</span>
                </Button>
              )}
              {tab.fileRaw && !tab.bypassSizeLimit && tab.size < 1.9 * 1024 * 1024 * 1024 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleForceBypassSizeLimit(tab.id)}
                  className="gap-1.5 text-xs border-amber-500/40 text-amber-600 dark:text-amber-400 hover:bg-amber-500/10"
                >
                  <span>Bypass Limit ({formatFileSize(tab.size)})</span>
                </Button>
              )}
              <Button variant="outline" size="sm" onClick={() => handleRetryTabHydration(tab.id)} className="gap-1.5 text-xs">
                <Trash2 className="w-3.5 h-3.5" />
                <span>Free RAM &amp; Retry</span>
              </Button>
              <Button variant="ghost" size="sm" onClick={() => handleDownloadTabFile(tab.id)} className="gap-1.5 text-xs">
                <Download className="w-3.5 h-3.5" />
                <span>Download</span>
              </Button>
            </div>
          </div>
        </div>
      );
    }

    const currentCategory = tab.activeReader || tab.category;

    return (
      <ViewerErrorBoundary
        key={`${tab.id}-${currentCategory}-${tab.viewMode}`}
        filename={tab.name}
        fileSize={tab.size}
        hasFileRaw={!!tab.fileRaw}
        onRetry={() => handleRetryTabHydration(tab.id)}
        onFreeMemory={() => evictBackgroundCaches([tab.id])}
        onInspectHex={() => handleToggleHexViewTab(tab.id)}
        onOpenAsText={() => handleSetTabReader(tab.id, 'text')}
        onDownload={() => handleDownloadTabFile(tab.id)}
      >
        <Suspense
          fallback={
            <div className="flex-1 flex items-center justify-center text-muted-foreground">
              <Loader2 className="size-5 animate-spin" aria-label="Loading viewer" />
            </div>
          }
        >
          {renderCategoryContent(tab, currentCategory)}
        </Suspense>
      </ViewerErrorBoundary>
    );
  };

  const renderCategoryContent = (tab: TabFile, currentCategory: FileCategory) => {
    if (currentCategory === 'pdf') {
      return (
        <PdfViewer
          objectUrl={tab.objectUrl}
          arrayBuffer={tab.arrayBuffer}
          filename={tab.name}
        />
      );
    }
    if (currentCategory === 'docx') {
      return (
        <DocxViewer
          arrayBuffer={tab.arrayBuffer}
          textContent={tab.textContent}
          filename={tab.name}
        />
      );
    }
    if (currentCategory === 'excel') {
      return (
        <ExcelViewer
          arrayBuffer={tab.arrayBuffer}
          textContent={tab.textContent}
          filename={tab.name}
        />
      );
    }
    if (currentCategory === 'pptx') {
      return (
        <PptxViewer
          arrayBuffer={tab.arrayBuffer}
          filename={tab.name}
        />
      );
    }
    if (currentCategory === 'html') {
      return (
        <HtmlPreviewViewer
          textContent={tab.textContent}
          filename={tab.name}
          onSwitchToCode={() => handleSetTabReader(tab.id, 'code')}
        />
      );
    }
    if (currentCategory === 'code') {
      return (
        <CodeViewer
          textContent={tab.textContent}
          filename={tab.name}
          fileHandle={tab.fileHandle}
          liveSyncActive={tab.liveSyncActive}
          syncStatus={tab.syncStatus}
          lastSyncedAt={tab.lastSyncedAt}
          hasUnsavedChanges={tab.hasUnsavedChanges}
          onContentChange={(newContent) => handleTabContentChange(tab.id, newContent)}
          onSaveToDisk={(content) => handleSaveTabToDisk(tab.id, content)}
          onReloadFromDisk={() => handleReloadTabFromDisk(tab.id)}
          onToggleLiveSync={() => handleToggleLiveSyncTab(tab.id)}
          onSwitchToLivePreview={() => handleSetTabReader(tab.id, 'html')}
          onSwitchToDatabase={() => handleSetTabReader(tab.id, 'database')}
          onOpenRunnersGuide={() => setIsRunnersGuideOpen(true)}
          onOpenNpmTester={() => setIsNpmTesterOpen(true)}
        />
      );
    }
    if (currentCategory === 'markdown') {
      return (
        <MarkdownViewer
          textContent={tab.textContent}
          filename={tab.name}
        />
      );
    }
    if (currentCategory === 'database') {
      return (
        <DatabaseViewer
          arrayBuffer={tab.arrayBuffer}
          textContent={tab.textContent}
          filename={tab.name}
        />
      );
    }
    if (currentCategory === 'image') {
      return (
        <ImageViewer
          objectUrl={tab.objectUrl}
          dataUrl={tab.dataUrl}
          arrayBuffer={tab.arrayBuffer}
          textContent={tab.textContent}
          filename={tab.name}
          size={tab.size}
          allMediaTabs={mediaTabs}
          currentMediaIndex={currentMediaIndex}
          onNavigateMedia={handleNavigateMedia}
          onOpenGalleryMode={() => setIsGalleryLightboxOpen(true)}
        />
      );
    }
    if (currentCategory === 'video' || currentCategory === 'audio') {
      return (
        <MediaViewer
          objectUrl={tab.objectUrl}
          dataUrl={tab.dataUrl}
          arrayBuffer={tab.arrayBuffer}
          fileRaw={tab.fileRaw}
          filename={tab.name}
          isAudio={currentCategory === 'audio'}
          allMediaTabs={mediaTabs}
          currentMediaIndex={currentMediaIndex}
          onNavigateMedia={handleNavigateMedia}
          onOpenGalleryMode={() => setIsGalleryLightboxOpen(true)}
        />
      );
    }
    if (currentCategory === 'archive') {
      return (
        <ZipViewer
          arrayBuffer={tab.arrayBuffer}
          fileRaw={tab.fileRaw}
          filename={tab.name}
          onOpenFileInNewTab={handleOpenExtractedFileInNewTab}
        />
      );
    }
    if (currentCategory === 'json') {
      return (
        <JsonXmlViewer
          textContent={tab.textContent}
          filename={tab.name}
        />
      );
    }
    if (currentCategory === 'text') {
      return (
        <TextViewer
          textContent={tab.textContent}
          filename={tab.name}
        />
      );
    }
    if (currentCategory === 'log') {
      return (
        <LogViewer
          textContent={tab.textContent}
          filename={tab.name}
        />
      );
    }
    if (currentCategory === 'subtitle') {
      return (
        <SubtitleViewer
          textContent={tab.textContent}
          filename={tab.name}
        />
      );
    }
    if (currentCategory === 'geojson') {
      return (
        <GeoJsonViewer
          textContent={tab.textContent}
          filename={tab.name}
        />
      );
    }
    if (currentCategory === 'http') {
      return (
        <HttpRestViewer
          textContent={tab.textContent}
          filename={tab.name}
        />
      );
    }
    if (currentCategory === 'binary') {
      return (
        <BinaryInspectorViewer
          arrayBuffer={tab.arrayBuffer}
          fileRaw={tab.fileRaw}
          filename={tab.name}
        />
      );
    }
    if (currentCategory === 'font') {
      return (
        <FontViewer
          arrayBuffer={tab.arrayBuffer}
          filename={tab.name}
        />
      );
    }
    if (currentCategory === 'certificate') {
      return (
        <CertificateViewer
          textContent={tab.textContent}
          arrayBuffer={tab.arrayBuffer}
          filename={tab.name}
        />
      );
    }
    if (currentCategory === 'ebook') {
      return (
        <EbookViewer
          arrayBuffer={tab.arrayBuffer}
          textContent={tab.textContent}
          filename={tab.name}
        />
      );
    }
    if (currentCategory === 'hex') {
      return (
        <UnsupportedFallback
          tab={tab}
          onInspectHex={() => handleToggleHexViewTab(tab.id)}
          onOpenAsText={() => {
            if (tab.fileRaw && !tab.arrayBuffer && tab.textContent === undefined) {
              handleSetTabReader(tab.id, 'text');
              return;
            }
            const decoded =
              tab.textContent !== undefined
                ? tab.textContent
                : tab.arrayBuffer
                ? new TextDecoder('utf-8', { fatal: false }).decode(new Uint8Array(tab.arrayBuffer))
                : '';
            setTabs(prev =>
              prev.map(t => (t.id === tab.id ? { ...t, textContent: decoded, activeReader: 'text', viewMode: 'preview' } : t))
            );
          }}
          onDownload={() => handleDownloadTabFile(tab.id)}
        />
      );
    }
    return (
      <TextViewer
        textContent={tab.textContent}
        filename={tab.name}
      />
    );
  };

  return (
    <div
      onDragEnter={handleAppDragEnter}
      onDragOver={handleAppDragOver}
      onDragLeave={handleAppDragLeave}
      onDrop={handleAppDrop}
      className="flex flex-col md:flex-row h-[100dvh] w-full bg-background text-foreground overflow-hidden font-sans transition-colors duration-150 relative"
    >
      {/* Crisp Full-Viewport Drag & Drop Overlay */}
      {isDraggingOverApp && (
        <div className="fixed inset-0 z-50 bg-background/85 flex flex-col items-center justify-center p-6 pointer-events-none">
          <div className="studio-surface bg-card border border-primary p-7 rounded-[6px] shadow-[0_18px_48px_rgba(0,0,0,0.22)] flex flex-col items-center text-center max-w-sm space-y-3">
            <div className="w-10 h-10 rounded-md border border-primary/30 bg-accent text-primary flex items-center justify-center">
              <Upload className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h3 className="font-display text-base font-semibold text-foreground text-balance">
                Drop files or folders to open
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Release anywhere to stream directly from disk with zero server uploads.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Large-File / Folder Parsing Progress Indicator */}
      {parsingState.active && (
        <div className="fixed bottom-9 right-4 z-50 w-72 rounded-[6px] border border-border bg-popover p-3 shadow-[0_10px_28px_rgba(0,0,0,0.2)] space-y-2">
          <div className="flex items-center justify-between text-xs gap-2">
            <span className="flex items-center gap-1.5 font-medium text-foreground truncate">
              <Loader2 className="w-3.5 h-3.5 text-primary animate-spin shrink-0" />
              <span className="truncate">Loading {parsingState.currentName}</span>
            </span>
            <span className="font-mono text-[11px] text-muted-foreground tabular-nums shrink-0">
              {parsingState.completed + 1}/{parsingState.total}
            </span>
          </div>
          <div className="h-1 w-full rounded-[2px] bg-muted overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-150"
              style={{ width: `${Math.round(((parsingState.completed + 1) / Math.max(1, parsingState.total)) * 100)}%` }}
            />
          </div>
        </div>
      )}

      {/* Header */}
      <Header
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenFilePicker={handleOpenFilePicker}
        onOpenFolderPicker={handleOpenFolderPicker}
        onLoadSampleFiles={handleLoadSampleFiles}
        onOpenChangelog={() => setIsChangelogOpen(true)}
        onOpenHexForCurrentTab={handleToggleHexView}
        onOpenLiveSyncDashboard={() => setIsLiveSyncDashboardOpen(true)}
        onOpenSupportedFormats={() => setIsSupportedFormatsModalOpen(true)}
        onOpenUrlModal={() => setIsUrlModalOpen(true)}
        onOpenPasteModal={() => handleOpenPasteModal()}
        onOpenRunnersGuide={() => setIsRunnersGuideOpen(true)}
        onOpenNpmTester={() => setIsNpmTesterOpen(true)}
        onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
        onGoHome={() => setActiveTabId('welcome')}
        onToggleSidebar={() => setIsSidebarOpen(prev => !prev)}
        isSidebarOpen={isSidebarOpen}
        isMetadataOpen={isMetadataOpen}
        onToggleMetadata={() => setIsMetadataOpen(prev => !prev)}
        isSplitView={isSplitView}
        onToggleSplitView={handleToggleSplitView}
        canSplitView={tabs.length > 1}
        onNewScratchpad={handleNewScratchpad}
        liveSyncCount={liveSyncCount}
        isSyncing={isSyncing}
        activeFileName={activeTab?.name}
        activeFileCategory={activeTab?.category}
        onDownloadCurrentFile={() => activeTab && handleDownloadTabFile(activeTab.id)}
        onRenameCurrentFile={handleRenameCurrentTab}
      />

      {/* Workspace column: files panel, stage, status bar */}
      <div className="flex-1 flex flex-col min-w-0 min-h-0">
      {/* Workspace Body: Sidebar + Center Panes + Optional Metadata Inspector */}
      <div className="flex-1 flex min-h-0 min-w-0 overflow-hidden relative">
        <Sidebar
          isOpen={isSidebarOpen}
          onToggleOpen={() => setIsSidebarOpen(prev => !prev)}
          tabs={tabs}
          activeTabId={activeTabId}
          splitTabId={isSplitView ? splitTabId : null}
          onSelectTab={(id) => {
            setActiveTabId(id);
            if (window.matchMedia('(max-width: 767px)').matches) setIsSidebarOpen(false);
          }}
          onOpenInSplitPane={handleOpenInSplitPane}
          onCloseTab={(id) => {
            if (splitTabId === id) {
              setSplitTabId(null);
              setIsSplitView(false);
            }
            handleCloseTab(id);
          }}
          onCloseAllTabs={() => {
            setSplitTabId(null);
            setIsSplitView(false);
            handleCloseAllTabs();
          }}
          onOpenFilePicker={handleOpenFilePicker}
          onOpenFolderPicker={handleOpenFolderPicker}
          onLoadSampleFiles={handleLoadSampleFiles}
          onOpenUrlModal={() => setIsUrlModalOpen(true)}
          onOpenPasteModal={() => handleOpenPasteModal()}
          onNewScratchpad={handleNewScratchpad}
          onDownloadTabFile={handleDownloadTabFile}
          onCloseOtherTabs={handleCloseOtherTabs}
          onCloseTabsToRight={handleCloseTabsToRight}
          onDuplicateTab={handleDuplicateTab}
          onToggleLiveSyncTab={handleToggleLiveSyncTab}
          onToggleHexViewTab={handleToggleHexViewTab}
          onOpenLiveSyncDashboard={() => setIsLiveSyncDashboardOpen(true)}
        />

        {/* Center Workbench Stage */}
        <div className="flex-1 flex flex-col min-h-0 min-w-0 overflow-hidden relative">
          {tabs.length > 0 && (
            <DocumentBar
              showTabStrip={!isSidebarOpen}
              tabs={tabs}
              activeTab={activeTab}
              activeTabId={activeTabId}
              splitTabId={isSplitView ? splitTabId : null}
              onSelectTab={setActiveTabId}
              onOpenInSplitPane={handleOpenInSplitPane}
              onCloseTab={(id, e) => {
                if (splitTabId === id) {
                  setSplitTabId(null);
                  setIsSplitView(false);
                }
                handleCloseTab(id, e);
              }}
              onCloseOtherTabs={handleCloseOtherTabs}
              onCloseTabsToRight={handleCloseTabsToRight}
              onCloseAllTabs={() => {
                setSplitTabId(null);
                setIsSplitView(false);
                handleCloseAllTabs();
              }}
              onDuplicateTab={handleDuplicateTab}
              onToggleLiveSyncTab={handleToggleLiveSyncTab}
              onToggleHexViewTab={handleToggleHexViewTab}
              onDownloadTabFile={handleDownloadTabFile}
              onOpenLiveSyncDashboard={() => setIsLiveSyncDashboardOpen(true)}
              onNewTab={handleOpenFilePicker}
              onSelectReader={(reader) => activeTab && handleSetTabReader(activeTab.id, reader)}
              onDownloadActiveFile={() => activeTab && handleDownloadTabFile(activeTab.id)}
              onCopyContent={() => {
                if (activeTab?.textContent) {
                  navigator.clipboard.writeText(activeTab.textContent).catch(() => {});
                  addToast('success', 'Content Copied', `Copied text from "${activeTab.name}".`);
                }
              }}
              onPrint={() => window.print()}
              isMetadataOpen={isMetadataOpen}
              onToggleMetadata={() => setIsMetadataOpen(prev => !prev)}
              isSplitView={isSplitView}
              onToggleSplitView={handleToggleSplitView}
              zoomLevel={zoomLevel}
              onZoomIn={() => setZoomLevel(prev => Math.min(200, prev + 10))}
              onZoomOut={() => setZoomLevel(prev => Math.max(50, prev - 10))}
              onResetZoom={() => setZoomLevel(100)}
              onSetZoom={setZoomLevel}
              onOpenGalleryMode={() => setIsGalleryLightboxOpen(true)}
              mediaCount={mediaTabs.length}
            />
          )}

          {/* Main Viewer Stage (Single or Split-Pane Side-by-Side) */}
          <main className="flex-1 flex flex-col min-h-0 min-w-0 overflow-hidden relative">
            {tabs.length === 0 || !activeTab ? (
              <DropZone
                onFilesSelected={handleFilesSelected}
                onOpenFilePicker={handleOpenFilePicker}
                onOpenFolderPicker={handleOpenFolderPicker}
                onLoadSamples={handleLoadSampleFiles}
                onOpenSupportedFormats={() => setIsSupportedFormatsModalOpen(true)}
                onOpenUrlModal={() => setIsUrlModalOpen(true)}
                onOpenPasteModal={() => handleOpenPasteModal()}
                onOpenRunnersGuide={() => setIsRunnersGuideOpen(true)}
                onOpenNpmTester={() => setIsNpmTesterOpen(true)}
                onNewScratchpad={handleNewScratchpad}
              />
            ) : (
              <div className="w-full flex-1 flex flex-col min-h-0 min-w-0 overflow-hidden relative">
                <div className={`flex-1 flex min-h-0 min-w-0 overflow-hidden ${isSplitView ? 'flex-col lg:flex-row' : 'flex-col'}`}>
                  {/* Primary Pane */}
                  <div className="flex-1 flex flex-col min-h-0 min-w-0 overflow-hidden relative">
                    {activeTab.fileRaw && activeTab.isPartialPreview && activeTab.viewMode !== 'hex' && (
                      <DiskStreamBar
                        tab={activeTab}
                        onSeekOffset={handleDiskStreamSeek}
                        onRefreshFromDisk={handleReloadTabFromDisk}
                        onToggleHexView={handleToggleHexViewTab}
                        onLoadFullFile={handleForceBypassSizeLimit}
                        onNotify={(type, title, msg) => addToast(type, title, msg)}
                      />
                    )}
                    {renderTabViewer(activeTab)}
                  </div>

                  {/* Secondary Split Pane */}
                  {isSplitView && (
                    <div className="flex-1 flex flex-col min-h-0 min-w-0 overflow-hidden border-t lg:border-t-0 lg:border-l border-border relative bg-background">
                      <div className="min-h-9 px-2.5 bg-background border-b border-border/60 flex items-center justify-between gap-2 shrink-0">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <Columns2 className="w-3 h-3 text-primary shrink-0" />
                          <select
                            aria-label="Select file for split pane"
                            value={splitTab?.id || ''}
                            onChange={e => setSplitTabId(e.target.value || null)}
                            className="bg-transparent text-xs font-medium text-foreground focus:outline-none truncate max-w-[220px] cursor-pointer"
                          >
                            {tabs.map(t => (
                              <option key={t.id} value={t.id} className="bg-popover text-popover-foreground">
                                {t.name}
                              </option>
                            ))}
                          </select>
                        </div>
                        <button
                          type="button"
                          onClick={() => setIsSplitView(false)}
                          className="w-5 h-5 rounded flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
                          title="Close Split Pane (⌘\)"
                          aria-label="Close Split Pane"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                      <div className="flex-1 flex flex-col min-h-0 min-w-0 overflow-hidden">
                        {splitTab ? (
                          <>
                            {splitTab.fileRaw && splitTab.isPartialPreview && splitTab.viewMode !== 'hex' && (
                              <DiskStreamBar
                                tab={splitTab}
                                onSeekOffset={handleDiskStreamSeek}
                                onRefreshFromDisk={handleReloadTabFromDisk}
                                onToggleHexView={handleToggleHexViewTab}
                                onLoadFullFile={handleForceBypassSizeLimit}
                                onNotify={(type, title, msg) => addToast(type, title, msg)}
                              />
                            )}
                            {renderTabViewer(splitTab)}
                          </>
                        ) : (
                          <div className="flex-1 flex items-center justify-center text-xs text-muted-foreground p-6">
                            Choose another open file from the dropdown above to compare side by side.
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </main>
        </div>

        {/* Toggleable Metadata Inspector Drawer (Cmd/Ctrl+I) */}
        <MetadataDrawer
          tab={activeTab}
          isOpen={isMetadataOpen}
          onClose={() => setIsMetadataOpen(false)}
        />
      </div>

      {/* Footer */}
      <Footer
        activeTab={activeTab}
        onOpenChangelog={() => setIsChangelogOpen(true)}
        onToggleViewMode={handleToggleHexView}
        onToggleMetadata={() => setIsMetadataOpen(prev => !prev)}
        onOpenLiveSyncDashboard={() => setIsLiveSyncDashboardOpen(true)}
      />
      </div>

      {/* Global Command Palette */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        tabs={tabs}
        activeTabId={activeTabId}
        onSelectTab={setActiveTabId}
        onCloseTab={handleCloseTab}
        onCloseAllTabs={() => {
          setSplitTabId(null);
          setIsSplitView(false);
          handleCloseAllTabs();
        }}
        onOpenFilePicker={handleOpenFilePicker}
        onOpenFolderPicker={handleOpenFolderPicker}
        onOpenUrlModal={() => setIsUrlModalOpen(true)}
        onOpenPasteModal={() => handleOpenPasteModal()}
        onOpenNpmTester={() => setIsNpmTesterOpen(true)}
        onOpenRunnersGuide={() => setIsRunnersGuideOpen(true)}
        onOpenLiveSyncDashboard={() => setIsLiveSyncDashboardOpen(true)}
        onOpenSupportedFormats={() => setIsSupportedFormatsModalOpen(true)}
        onLoadSampleFiles={handleLoadSampleFiles}
        onOpenHexForCurrentTab={handleToggleHexView}
        onToggleSplitView={handleToggleSplitView}
        isSplitView={isSplitView}
        onToggleMetadata={() => setIsMetadataOpen(prev => !prev)}
        isMetadataOpen={isMetadataOpen}
        onNewScratchpad={handleNewScratchpad}
        onOpenGalleryMode={() => setIsGalleryLightboxOpen(true)}
        onNavigateMedia={handleNavigateMedia}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      {/* Live Sync Dashboard Modal */}
      <LiveSyncModal
        isOpen={isLiveSyncDashboardOpen}
        onClose={() => setIsLiveSyncDashboardOpen(false)}
        tabs={tabs}
        onToggleLiveSyncTab={handleToggleLiveSyncTab}
        isSyncing={isSyncing}
      />

      {/* Changelog Modal */}
      <ChangelogModal
        isOpen={isChangelogOpen}
        onClose={() => setIsChangelogOpen(false)}
      />

      {/* Supported Formats Directory Modal */}
      <SupportedFormatsModal
        isOpen={isSupportedFormatsModalOpen}
        onClose={() => setIsSupportedFormatsModalOpen(false)}
        onLoadSamples={async () => {
          const { getSampleTabFiles } = await loadSampleFiles();
          setTabs(getSampleTabFiles());
          setActiveTabId('sample-md');
          addToast('info', 'Demos Loaded', 'Loaded interactive sample files.');
        }}
      />

      {/* Open Remote File from URL Modal */}
      <OpenFileFromUrlModal
        isOpen={isUrlModalOpen}
        onClose={() => setIsUrlModalOpen(false)}
        onFileLoaded={handleFileFromUrl}
      />

      {/* Open File from Clipboard / Paste Modal */}
      <PasteFileModal
        isOpen={isPasteModalOpen}
        onClose={() => setIsPasteModalOpen(false)}
        onFileCreated={handleFileCreatedFromPaste}
        initialText={pasteModalInitialText}
        onShowToast={(type, title, message) => addToast(type, title, message)}
      />

      {/* Code Runners Directory & Samples Modal */}
      {isRunnersGuideOpen && (
        <Suspense fallback={null}>
          <CodeRunnersModal
            isOpen={isRunnersGuideOpen}
            onClose={() => setIsRunnersGuideOpen(false)}
            onLoadSampleSnippet={handleLoadSampleSnippet}
          />
        </Suspense>
      )}

      {/* NPM Package Tester & Live CDN Playground Modal */}
      {isNpmTesterOpen && (
        <Suspense fallback={null}>
          <NpmTesterModal
            isOpen={isNpmTesterOpen}
            onClose={() => setIsNpmTesterOpen(false)}
            onInsertImport={handleInsertImportStatement}
            onOpenAsNewTab={handleLoadSampleSnippet}
          />
        </Suspense>
      )}

      {/* Dedicated Media Lightbox & Gallery Studio Modal */}
      {isGalleryLightboxOpen && (
        <Suspense fallback={null}>
          <MediaGalleryViewer
            mediaFiles={mediaTabs}
            currentIndex={currentMediaIndex >= 0 ? currentMediaIndex : 0}
            isOpen={isGalleryLightboxOpen}
            onClose={() => setIsGalleryLightboxOpen(false)}
            onSelectIndex={(index) => {
              if (mediaTabs[index]) setActiveTabId(mediaTabs[index].id);
            }}
            onNavigate={handleNavigateMedia}
            onDownloadFile={handleDownloadTabFile}
          />
        </Suspense>
      )}

      {/* Non-blocking Toasts */}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );
}
