/**
 * @license Apache-2.0
 * Developer: Suhail Akhtar (https://suhail.top)
 * OmniView File Studio - Editorial Binder Sidebar Explorer
 */

import React, { useState, useMemo } from 'react';
import {
  Plus,
  Search,
  FileCode,
  FileText,
  Table,
  Presentation,
  Code,
  Image as ImageIcon,
  Video,
  Music,
  Archive,
  Database,
  Terminal,
  Captions,
  MapPin,
  BookOpen,
  Binary,
  X,
  Download,
  RefreshCw,
  BookOpenCheck,
  Link2,
  FolderOpen,
  FolderTree,
  ChevronLeft,
  HardDrive,
  Code2,
  ClipboardPaste,
  Home,
  Columns2
} from 'lucide-react';
import { TabFile, FileCategory } from '../types/file';
import { formatFileSize } from '../services/fileDetector';
import { Button } from './ui/button';
import { ScrollArea } from './ui/scroll-area';
import { Input } from './ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';

export interface SidebarProps {
  isOpen: boolean;
  onToggleOpen: () => void;
  tabs: TabFile[];
  activeTabId: string | null;
  splitTabId?: string | null;
  onSelectTab: (id: string) => void;
  onOpenInSplitPane?: (id: string) => void;
  onCloseTab: (id: string) => void;
  onCloseAllTabs: () => void;
  onOpenFilePicker: () => void;
  onOpenFolderPicker?: () => void;
  onLoadSampleFiles?: () => void;
  onOpenUrlModal: () => void;
  onOpenPasteModal?: () => void;
  onNewScratchpad: (type: 'ts' | 'python' | 'sql' | 'markdown' | 'html' | 'json') => void;
  onDownloadTabFile?: (id: string) => void;
}

type CategoryFilter = 'all' | 'documents' | 'code' | 'data' | 'media';

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onToggleOpen,
  tabs,
  activeTabId,
  splitTabId,
  onSelectTab,
  onOpenInSplitPane,
  onCloseTab,
  onCloseAllTabs,
  onOpenFilePicker,
  onOpenFolderPicker,
  onLoadSampleFiles,
  onOpenUrlModal,
  onOpenPasteModal,
  onNewScratchpad,
  onDownloadTabFile
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');

  const totalWorkspaceBytes = useMemo(() => {
    return tabs.reduce((acc, tab) => acc + (tab.size || 0), 0);
  }, [tabs]);

  const getCategoryIcon = (category: FileCategory, isActive: boolean) => {
    const cls = `w-3.5 h-3.5 shrink-0 ${isActive ? 'text-primary' : 'text-muted-foreground'}`;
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
      case 'binary':
      case 'hex':
        return <Binary className={cls} />;
      default:
        return <FileText className={cls} />;
    }
  };

  const filteredTabs = useMemo(() => {
    return tabs.filter(tab => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = tab.name.toLowerCase().includes(q);
        const matchesPath = tab.relativePath?.toLowerCase().includes(q) || false;
        const matchesExt = tab.extension.toLowerCase().includes(q);
        const matchesCat = tab.category.toLowerCase().includes(q);
        if (!matchesName && !matchesPath && !matchesExt && !matchesCat) return false;
      }

      if (categoryFilter === 'all') return true;
      if (categoryFilter === 'documents') {
        return ['pdf', 'docx', 'pptx', 'text', 'markdown', 'ebook'].includes(tab.category);
      }
      if (categoryFilter === 'code') {
        return ['code', 'html', 'json', 'log', 'http', 'subtitle'].includes(tab.category);
      }
      if (categoryFilter === 'data') {
        return ['database', 'excel', 'geojson'].includes(tab.category);
      }
      if (categoryFilter === 'media') {
        return ['image', 'video', 'audio', 'font', 'archive', 'binary'].includes(tab.category);
      }
      return true;
    });
  }, [tabs, searchQuery, categoryFilter]);

  if (!isOpen) {
    return null;
  }

  return (
    <aside
      id="workspace-sidebar"
      aria-label="Open Files Explorer"
      className="w-60 lg:w-64 bg-surface-subtle border-r border-border flex flex-col shrink-0 h-full select-none z-10 transition-colors text-foreground"
    >
      {/* Explorer Header */}
      <div className="h-11 px-3.5 border-b border-border flex items-center justify-between gap-2 font-sans shrink-0">
        <div className="flex items-center gap-1.5 min-w-0">
          <h2 className="font-display text-xs font-semibold text-foreground truncate">
            Files
          </h2>
          <span className="text-border" aria-hidden="true">·</span>
          <span className="text-[11px] font-mono text-muted-foreground tabular-nums">
            {tabs.length}
          </span>
        </div>

        <div className="flex items-center gap-0.5">
          <Button
            variant="ghost"
            size="icon-xs"
            onClick={() => onSelectTab('welcome')}
            className={activeTabId === 'welcome' || activeTabId === null ? 'text-primary bg-accent' : 'text-muted-foreground hover:text-foreground'}
            title="Workbench Home"
            aria-label="Workbench Home"
          >
            <Home className="w-3.5 h-3.5" />
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon-xs"
                className="text-muted-foreground hover:text-foreground"
                title="Add File, Folder or Scratchpad"
                aria-label="Add File, Folder or Scratchpad"
              >
                <Plus className="w-3.5 h-3.5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52 font-sans text-xs">
              <DropdownMenuItem onClick={onOpenFilePicker}>
                <FolderOpen className="w-3.5 h-3.5 text-muted-foreground mr-2" />
                <span>Open Files</span>
              </DropdownMenuItem>
              {onOpenFolderPicker && (
                <DropdownMenuItem onClick={onOpenFolderPicker}>
                  <FolderTree className="w-3.5 h-3.5 text-muted-foreground mr-2" />
                  <span>Open Folder</span>
                </DropdownMenuItem>
              )}
              {onLoadSampleFiles && (
                <DropdownMenuItem onClick={onLoadSampleFiles}>
                  <BookOpenCheck className="w-3.5 h-3.5 text-muted-foreground mr-2" />
                  <span>Load Sample Files</span>
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onClick={onOpenUrlModal}>
                <Link2 className="w-3.5 h-3.5 text-muted-foreground mr-2" />
                <span>Open from URL</span>
              </DropdownMenuItem>
              {onOpenPasteModal && (
                <DropdownMenuItem onClick={onOpenPasteModal}>
                  <ClipboardPaste className="w-3.5 h-3.5 text-muted-foreground mr-2" />
                  <span>Paste from Clipboard</span>
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuLabel className="text-[11px] font-medium text-muted-foreground">
                New Scratchpad
              </DropdownMenuLabel>
              <DropdownMenuItem onClick={() => onNewScratchpad('ts')}>
                <Code2 className="w-3.5 h-3.5 text-muted-foreground mr-2" />
                <span>TypeScript &amp; NPM</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onNewScratchpad('python')}>
                <Terminal className="w-3.5 h-3.5 text-muted-foreground mr-2" />
                <span>Python 3.12 (Wasm)</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onNewScratchpad('sql')}>
                <Database className="w-3.5 h-3.5 text-muted-foreground mr-2" />
                <span>SQLite Query</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onNewScratchpad('markdown')}>
                <FileText className="w-3.5 h-3.5 text-muted-foreground mr-2" />
                <span>Markdown Notes</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            variant="ghost"
            size="icon-xs"
            onClick={onToggleOpen}
            className="text-muted-foreground hover:text-foreground"
            title="Collapse Sidebar (⌘B)"
            aria-label="Collapse Sidebar"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>

      {/* Filter Search & Category Tabs */}
      <div className="px-3 pt-2.5 pb-0 space-y-2 border-b border-border font-sans shrink-0">
        <div className="relative">
          <Search className="w-3 h-3 text-muted-foreground absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Filter open files"
            aria-label="Filter open files"
            className="h-7.5 pl-7 pr-6 text-xs bg-card border-border rounded-md"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer p-0.5 rounded"
              aria-label="Clear filter"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>

        <div className="flex items-center justify-between gap-1" role="tablist" aria-label="Filter files by type">
          {(['all', 'documents', 'code', 'data', 'media'] as CategoryFilter[]).map(cat => {
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategoryFilter(cat)}
                className={`flex-1 text-center py-1.5 text-[11px] font-medium border-b-2 transition-colors capitalize cursor-pointer whitespace-nowrap ${
                  active
                    ? 'border-primary text-foreground font-semibold'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
              >
                {cat === 'documents' ? 'Docs' : cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Open Files List */}
      <ScrollArea className="flex-1 p-2 font-sans">
        {filteredTabs.length === 0 ? (
          <div className="text-center py-10 px-3 text-muted-foreground text-xs space-y-3">
            <p className="text-xs leading-relaxed">
              {searchQuery ? 'No matching files found.' : 'No files open yet.'}
            </p>
            {!searchQuery && (
              <div className="flex flex-col gap-1.5 pt-1">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onOpenFilePicker}
                  className="w-full text-xs h-7.5 gap-1.5 justify-center whitespace-nowrap"
                >
                  <FolderOpen className="w-3.5 h-3.5 text-primary" />
                  <span>Open Files</span>
                </Button>
                {onLoadSampleFiles && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={onLoadSampleFiles}
                    className="w-full text-xs h-7.5 gap-1.5 justify-center whitespace-nowrap"
                  >
                    <BookOpenCheck className="w-3.5 h-3.5 text-muted-foreground" />
                    <span>Load Samples</span>
                  </Button>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-0.5">
            {filteredTabs.map(tab => {
              const isActive = tab.id === activeTabId;
              const isSplit = tab.id === splitTabId;
              const fullPath = tab.relativePath || tab.name;

              return (
                <div
                  key={tab.id}
                  onClick={() => onSelectTab(tab.id)}
                  title={`${fullPath} (${formatFileSize(tab.size)})`}
                  className={`group flex items-center justify-between h-8.5 px-2.5 rounded-md cursor-pointer transition-all ${
                    isActive
                      ? 'bg-card text-foreground border border-border shadow-[0_1px_2px_rgba(0,0,0,0.05)] font-medium'
                      : 'text-muted-foreground hover:bg-muted/70 hover:text-foreground border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0 pr-1.5">
                    {getCategoryIcon(tab.category, isActive)}
                    <span className="text-xs truncate">
                      {tab.name}
                    </span>
                    {tab.liveSyncActive && (
                      <RefreshCw
                        className={`w-2.5 h-2.5 text-emerald-500 shrink-0 ${tab.syncStatus === 'syncing' ? 'animate-spin' : ''}`}
                        aria-label="Live Sync Active"
                      />
                    )}
                    {isSplit && (
                      <span className="text-[10px] font-mono text-primary shrink-0">
                        Split
                      </span>
                    )}
                  </div>

                  <div className="flex items-center shrink-0">
                    <span className="text-[11px] font-mono tabular-nums text-muted-foreground group-hover:hidden">
                      {formatFileSize(tab.size)}
                    </span>
                    <div className="hidden group-hover:flex items-center gap-0.5">
                      {onOpenInSplitPane && (
                        <button
                          type="button"
                          onClick={e => {
                            e.stopPropagation();
                            onOpenInSplitPane(tab.id);
                          }}
                          className="w-5 h-5 rounded flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-muted cursor-pointer"
                          title="Open in Split Pane"
                          aria-label={`Open ${tab.name} in Split Pane`}
                        >
                          <Columns2 className="w-3 h-3" />
                        </button>
                      )}
                      {onDownloadTabFile && (
                        <button
                          type="button"
                          onClick={e => {
                            e.stopPropagation();
                            onDownloadTabFile(tab.id);
                          }}
                          className="w-5 h-5 rounded flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
                          title="Download file"
                          aria-label={`Download ${tab.name}`}
                        >
                          <Download className="w-3 h-3" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={e => {
                          e.stopPropagation();
                          onCloseTab(tab.id);
                        }}
                        className="w-5 h-5 rounded flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-muted cursor-pointer"
                        title="Close file"
                        aria-label={`Close ${tab.name}`}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </ScrollArea>

      {/* Quiet Workspace Summary Footer */}
      <div className="h-7 px-3.5 border-t border-border text-[11px] text-muted-foreground flex items-center justify-between shrink-0">
        <span className="flex items-center gap-1.5 font-mono tabular-nums">
          <HardDrive className="w-3 h-3 opacity-70" />
          <span>{formatFileSize(totalWorkspaceBytes)}</span>
        </span>

        {tabs.length > 0 && (
          <button
            type="button"
            onClick={onCloseAllTabs}
            className="text-[11px] text-muted-foreground hover:text-destructive transition-colors cursor-pointer font-medium"
          >
            Clear all
          </button>
        )}
      </div>
    </aside>
  );
};
