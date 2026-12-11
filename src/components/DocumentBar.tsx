/**
 * @license Apache-2.0
 * Developer: Suhail Akhtar (https://suhail.top)
 * OmniView File Studio - Merged Document & Tab Bar (44px Tier 2 Chrome)
 */

import React, { useEffect, useRef, useState } from 'react';
import {
  FileText,
  Table,
  Presentation,
  Code,
  Image as ImageIcon,
  Video,
  Music,
  Archive,
  Database,
  Eye,
  X,
  Plus,
  RefreshCw,
  FileCode,
  Copy,
  Download,
  Binary,
  ArrowRightCircle,
  XCircle,
  Layers,
  Terminal,
  Captions,
  MapPin,
  BookOpen,
  Columns2,
  Printer,
  Maximize2,
  Minimize2,
  ZoomIn,
  ZoomOut,
  Check,
  ChevronDown,
  Info,
  MoreHorizontal
} from 'lucide-react';
import { TabFile, FileCategory } from '../types/file';
import { ReaderSwitcher } from './ReaderSwitcher';
import { formatFileSize } from '../services/fileDetector';
import {
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuLabel
} from './ui/context-menu';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';

export interface DocumentBarProps {
  tabs: TabFile[];
  activeTab: TabFile | null;
  activeTabId: string | null;
  splitTabId?: string | null;
  onSelectTab: (id: string) => void;
  onOpenInSplitPane?: (id: string) => void;
  onCloseTab: (id: string, e?: React.MouseEvent) => void;
  onCloseOtherTabs?: (id: string) => void;
  onCloseTabsToRight?: (id: string) => void;
  onCloseAllTabs?: () => void;
  onDuplicateTab?: (id: string) => void;
  onToggleLiveSyncTab?: (id: string) => void;
  onToggleHexViewTab?: (id: string) => void;
  onDownloadTabFile?: (id: string) => void;
  onOpenLiveSyncDashboard?: () => void;
  onNewTab: () => void;
  onSelectReader: (reader: FileCategory) => void;
  onDownloadActiveFile?: () => void;
  onCopyContent?: () => void;
  onPrint?: () => void;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
  isMetadataOpen?: boolean;
  onToggleMetadata?: () => void;
  isSplitView?: boolean;
  onToggleSplitView?: () => void;
  zoomLevel?: number;
  onZoomIn?: () => void;
  onZoomOut?: () => void;
  onResetZoom?: () => void;
  onSetZoom?: (zoom: number) => void;
  onOpenGalleryMode?: () => void;
  mediaCount?: number;
}

export const DocumentBar: React.FC<DocumentBarProps> = ({
  tabs,
  activeTab,
  activeTabId,
  splitTabId,
  onSelectTab,
  onOpenInSplitPane,
  onCloseTab,
  onCloseOtherTabs,
  onCloseTabsToRight,
  onCloseAllTabs,
  onDuplicateTab,
  onToggleLiveSyncTab,
  onToggleHexViewTab,
  onDownloadTabFile,
  onOpenLiveSyncDashboard,
  onNewTab,
  onSelectReader,
  onDownloadActiveFile,
  onCopyContent,
  onPrint,
  isFullscreen = false,
  onToggleFullscreen,
  isMetadataOpen = false,
  onToggleMetadata,
  isSplitView = false,
  onToggleSplitView,
  zoomLevel = 100,
  onZoomIn,
  onZoomOut,
  onResetZoom,
  onSetZoom,
  onOpenGalleryMode,
  mediaCount = 0
}) => {
  const activeTabRef = useRef<HTMLDivElement | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (activeTabRef.current) {
      activeTabRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'nearest'
      });
    }
  }, [activeTabId, tabs.length]);

  const getCategoryIcon = (category: FileCategory, isActive: boolean) => {
    const cls = `w-3.5 h-3.5 shrink-0 transition-colors ${isActive ? 'text-primary' : 'text-muted-foreground'}`;
    switch (category) {
      case 'pdf':
      case 'docx':
        return <FileText className={cls} />;
      case 'excel':
        return <Table className={cls} />;
      case 'pptx':
        return <Presentation className={cls} />;
      case 'code':
      case 'json':
        return <Code className={cls} />;
      case 'markdown':
        return <FileCode className={cls} />;
      case 'database':
        return <Database className={cls} />;
      case 'image':
        return <ImageIcon className={cls} />;
      case 'video':
        return <Video className={cls} />;
      case 'audio':
        return <Music className={cls} />;
      case 'archive':
        return <Archive className={cls} />;
      case 'log':
        return <Terminal className={cls} />;
      case 'subtitle':
        return <Captions className={cls} />;
      case 'geojson':
        return <MapPin className={cls} />;
      case 'ebook':
        return <BookOpen className={cls} />;
      default:
        return <Eye className={cls} />;
    }
  };

  const activeCategory = activeTab ? (activeTab.activeReader || activeTab.category) : null;
  const isMediaFile = Boolean(activeCategory && ['image', 'video', 'audio'].includes(activeCategory));
  const isDocumentOrZoomable = Boolean(activeCategory && ['pdf', 'docx', 'pptx', 'image', 'ebook', 'markdown', 'html'].includes(activeCategory));
  const isTextCopyable = Boolean(activeTab?.textContent);

  const handleCopy = () => {
    if (onCopyContent) {
      onCopyContent();
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } else if (activeTab?.textContent) {
      navigator.clipboard.writeText(activeTab.textContent).catch(() => {});
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handlePrint = () => {
    if (onPrint) {
      onPrint();
    } else {
      window.print();
    }
  };

  const zoomPresets = [50, 75, 90, 100, 125, 150, 200];

  return (
    <div className="h-11 bg-surface-subtle border-b border-border flex items-center justify-between min-w-0 shrink-0 select-none z-30 font-sans">
      {/* Left / Center Scrollable Zone: Tactile Open-File Tab Switcher */}
      <div
        role="tablist"
        aria-label="Open Files"
        className="flex-1 min-w-0 h-full flex items-center gap-1 px-2.5 overflow-x-auto no-scrollbar"
      >
        {tabs.map(tab => {
          const isActive = tab.id === activeTabId;
          const isSplit = tab.id === splitTabId;
          const fullTooltip = tab.relativePath || tab.name;

          return (
            <ContextMenu key={tab.id}>
              <ContextMenuTrigger asChild>
                <div
                  ref={isActive ? activeTabRef : null}
                  role="tab"
                  aria-selected={isActive}
                  title={fullTooltip}
                  onClick={() => onSelectTab(tab.id)}
                  onMouseDown={e => {
                    if (e.button === 1) {
                      e.preventDefault();
                      onCloseTab(tab.id);
                    }
                  }}
                  data-active-tab={isActive ? 'true' : 'false'}
                  className={`group relative flex items-center gap-2 px-2.5 h-7 rounded-md text-xs cursor-pointer transition-all max-w-[200px] min-w-[104px] shrink-0 whitespace-nowrap ${
                    isActive
                      ? 'bg-card text-foreground border border-border shadow-[0_1px_2px_rgba(0,0,0,0.06)] font-medium'
                      : 'text-muted-foreground hover:bg-muted/70 hover:text-foreground border border-transparent'
                  }`}
                >
                  {getCategoryIcon(tab.category, isActive)}
                  <span className="truncate flex-1 text-xs">{tab.name}</span>

                  {isSplit && !isActive && (
                    <span
                      className="text-[10px] font-mono text-primary shrink-0"
                      title="Open in Split Pane"
                    >
                      Split
                    </span>
                  )}

                  {tab.hasUnsavedChanges && (
                    <span
                      className="text-amber-500 text-xs font-bold leading-none shrink-0"
                      title="Unsaved edits"
                      aria-label="Unsaved edits"
                    >
                      *
                    </span>
                  )}

                  {tab.liveSyncActive && (
                    <button
                      type="button"
                      className="flex items-center justify-center shrink-0 p-0.5 rounded hover:bg-muted cursor-pointer"
                      onClick={e => {
                        e.stopPropagation();
                        if (onToggleLiveSyncTab) onToggleLiveSyncTab(tab.id);
                      }}
                      title={`Live Sync Active (${tab.syncStatus})`}
                      aria-label={`Live Sync Active (${tab.syncStatus})`}
                    >
                      <RefreshCw
                        className={`w-2.5 h-2.5 text-emerald-500 ${
                          tab.syncStatus === 'syncing' ? 'animate-spin' : ''
                        }`}
                      />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={e => onCloseTab(tab.id, e)}
                    className={`w-4 h-4 rounded-[4px] flex items-center justify-center hover:bg-muted text-muted-foreground hover:text-foreground transition-opacity cursor-pointer shrink-0 ${
                      isActive ? 'opacity-70 hover:opacity-100' : 'opacity-0 group-hover:opacity-100 focus:opacity-100'
                    }`}
                    title="Close Tab (⌘W)"
                    aria-label={`Close ${tab.name}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              </ContextMenuTrigger>

              <ContextMenuContent className="w-56">
                <ContextMenuLabel className="font-mono text-[11px] text-muted-foreground truncate">
                  {fullTooltip}
                </ContextMenuLabel>
                <ContextMenuSeparator />

                {onOpenInSplitPane && (
                  <>
                    <ContextMenuItem onClick={() => onOpenInSplitPane(tab.id)}>
                      <Columns2 className="w-3.5 h-3.5 text-primary mr-2" />
                      <span>Open in Split Pane</span>
                    </ContextMenuItem>
                    <ContextMenuSeparator />
                  </>
                )}

                <ContextMenuItem onClick={() => onCloseTab(tab.id)}>
                  <X className="w-3.5 h-3.5 text-destructive mr-2" />
                  <span>Close Tab</span>
                  <ContextMenuShortcut>⌘W</ContextMenuShortcut>
                </ContextMenuItem>

                {onCloseOtherTabs && (
                  <ContextMenuItem onClick={() => onCloseOtherTabs(tab.id)}>
                    <XCircle className="w-3.5 h-3.5 text-amber-500 mr-2" />
                    <span>Close Other Tabs</span>
                  </ContextMenuItem>
                )}

                {onCloseTabsToRight && (
                  <ContextMenuItem onClick={() => onCloseTabsToRight(tab.id)}>
                    <ArrowRightCircle className="w-3.5 h-3.5 text-primary mr-2" />
                    <span>Close Tabs to Right</span>
                  </ContextMenuItem>
                )}

                {onCloseAllTabs && (
                  <ContextMenuItem onClick={onCloseAllTabs}>
                    <Layers className="w-3.5 h-3.5 text-muted-foreground mr-2" />
                    <span>Close All Tabs</span>
                  </ContextMenuItem>
                )}

                <ContextMenuSeparator />

                {onDuplicateTab && (
                  <ContextMenuItem onClick={() => onDuplicateTab(tab.id)}>
                    <Copy className="w-3.5 h-3.5 text-primary mr-2" />
                    <span>Duplicate Tab</span>
                  </ContextMenuItem>
                )}

                {onToggleLiveSyncTab && (
                  <ContextMenuItem onClick={() => onToggleLiveSyncTab(tab.id)}>
                    <RefreshCw className="w-3.5 h-3.5 text-emerald-500 mr-2" />
                    <span>{tab.liveSyncActive ? 'Disable Live Sync' : 'Enable Live Sync'}</span>
                  </ContextMenuItem>
                )}

                {onOpenLiveSyncDashboard && (
                  <ContextMenuItem onClick={onOpenLiveSyncDashboard}>
                    <RefreshCw className="w-3.5 h-3.5 text-primary mr-2" />
                    <span>Live Sync Monitor</span>
                  </ContextMenuItem>
                )}

                {onToggleHexViewTab && (
                  <ContextMenuItem onClick={() => onToggleHexViewTab(tab.id)}>
                    <Binary className="w-3.5 h-3.5 text-cyan-500 mr-2" />
                    <span>{tab.viewMode === 'hex' ? 'Standard Preview' : 'Hex Byte Inspector'}</span>
                  </ContextMenuItem>
                )}

                {onDownloadTabFile && (
                  <ContextMenuItem onClick={() => onDownloadTabFile(tab.id)}>
                    <Download className="w-3.5 h-3.5 text-primary mr-2" />
                    <span>Download File</span>
                  </ContextMenuItem>
                )}
              </ContextMenuContent>
            </ContextMenu>
          );
        })}

        <button
          type="button"
          onClick={onNewTab}
          className="w-7 h-7 rounded-md flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/70 transition-colors shrink-0 cursor-pointer ml-0.5"
          title="Open File (⌘O)"
          aria-label="Open New Tab"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Right-Docked Contextual Document Controls (Pinned, Single-Line) */}
      {activeTab && (
        <div className="shrink-0 h-full px-3 border-l border-border bg-card/70 flex items-center gap-1.5 text-xs">
          <ReaderSwitcher
            activeTab={activeTab}
            onSelectReader={onSelectReader}
          />

          {isMediaFile && onOpenGalleryMode && (
            <button
              type="button"
              onClick={onOpenGalleryMode}
              className="hidden md:flex items-center gap-1.5 px-2.5 h-7 rounded-md text-xs font-medium bg-accent hover:bg-accent/80 text-accent-foreground border border-primary/25 transition-colors cursor-pointer shrink-0 whitespace-nowrap tabular-nums"
              title="Open Fullscreen Media Studio (Arrow Keys)"
            >
              <Maximize2 className="w-3 h-3 text-primary" />
              <span>Studio{mediaCount > 1 ? ` · ${mediaCount}` : ''}</span>
            </button>
          )}

          {isDocumentOrZoomable && (
            <div className="hidden lg:flex items-center gap-0.5 pl-1.5 border-l border-border h-4 shrink-0">
              {onZoomOut && (
                <button
                  type="button"
                  onClick={onZoomOut}
                  className="w-6 h-6 rounded hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
                  title="Zoom Out"
                  aria-label="Zoom Out"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
              )}

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="px-1.5 h-6 rounded hover:bg-muted text-[11px] font-mono tabular-nums text-foreground hover:text-primary transition-colors cursor-pointer flex items-center gap-0.5 whitespace-nowrap"
                    title="Zoom Presets"
                  >
                    <span>{zoomLevel}%</span>
                    <ChevronDown className="w-2.5 h-2.5 opacity-60" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="center" className="w-24 font-sans text-xs">
                  {zoomPresets.map(preset => (
                    <DropdownMenuItem
                      key={preset}
                      onClick={() => {
                        if (onSetZoom) {
                          onSetZoom(preset);
                        } else if (preset === 100 && onResetZoom) {
                          onResetZoom();
                        }
                      }}
                      className="flex items-center justify-between py-1 cursor-pointer"
                    >
                      <span className="font-mono tabular-nums">{preset}%</span>
                      {zoomLevel === preset && <Check className="w-3 h-3 text-primary" />}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              {onZoomIn && (
                <button
                  type="button"
                  onClick={onZoomIn}
                  className="w-6 h-6 rounded hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
                  title="Zoom In"
                  aria-label="Zoom In"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}

          <span className="hidden xl:inline text-[11px] font-mono text-muted-foreground tabular-nums px-1.5 border-l border-border">
            {formatFileSize(activeTab.size)}
          </span>

          {isTextCopyable && (
            <button
              type="button"
              onClick={handleCopy}
              className="hidden sm:flex items-center gap-1 px-2 h-7 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground text-xs font-medium transition-colors cursor-pointer shrink-0 whitespace-nowrap"
              title="Copy raw content"
              aria-label="Copy"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          )}

          {onDownloadActiveFile && (
            <button
              type="button"
              onClick={onDownloadActiveFile}
              className="w-7 h-7 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground flex items-center justify-center transition-colors cursor-pointer shrink-0"
              title="Download file"
              aria-label="Download"
            >
              <Download className="w-3.5 h-3.5" />
            </button>
          )}

          {onToggleSplitView && (
            <button
              type="button"
              onClick={onToggleSplitView}
              className={`w-7 h-7 rounded-md flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                isSplitView ? 'bg-accent text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              }`}
              title="Toggle Split-Pane View (⌘\)"
              aria-label="Split View"
              aria-pressed={isSplitView}
            >
              <Columns2 className="w-3.5 h-3.5" />
            </button>
          )}

          {onToggleMetadata && (
            <button
              type="button"
              onClick={onToggleMetadata}
              className={`w-7 h-7 rounded-md flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                isMetadataOpen ? 'bg-accent text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              }`}
              title="File Info & Metadata Inspector (⌘I)"
              aria-label="Metadata Inspector"
              aria-pressed={isMetadataOpen}
            >
              <Info className="w-3.5 h-3.5" />
            </button>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="w-7 h-7 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground flex items-center justify-center transition-colors cursor-pointer shrink-0"
                title="More file actions"
                aria-label="More file actions"
              >
                <MoreHorizontal className="w-3.5 h-3.5" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40 font-sans text-xs">
              <DropdownMenuItem onClick={handlePrint}>
                <Printer className="w-3.5 h-3.5 text-muted-foreground mr-2" />
                <span>Print</span>
              </DropdownMenuItem>
              {onToggleFullscreen && (
                <DropdownMenuItem onClick={onToggleFullscreen}>
                  {isFullscreen ? (
                    <Minimize2 className="w-3.5 h-3.5 text-muted-foreground mr-2" />
                  ) : (
                    <Maximize2 className="w-3.5 h-3.5 text-muted-foreground mr-2" />
                  )}
                  <span>{isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}</span>
                </DropdownMenuItem>
              )}
              {isTextCopyable && (
                <DropdownMenuItem onClick={handleCopy} className="sm:hidden">
                  <Copy className="w-3.5 h-3.5 text-muted-foreground mr-2" />
                  <span>Copy Text</span>
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}
    </div>
  );
};
