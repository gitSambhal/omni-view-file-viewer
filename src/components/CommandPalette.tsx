/**
 * @license Apache-2.0
 * Developer: Suhail Akhtar (https://suhail.top)
 * OmniView File Studio - Raycast-Grade Quick Switcher & Command Palette
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Search,
  FolderOpen,
  FolderTree,
  Link2,
  Package,
  Zap,
  RefreshCw,
  Code2,
  Layers,
  Maximize2,
  BookOpen,
  Sun,
  Moon,
  FileCode,
  Database,
  Terminal,
  FileText,
  Trash2,
  ArrowRight,
  ClipboardPaste,
  Columns2,
  Info,
  X
} from 'lucide-react';
import { TabFile } from '../types/file';
import { Theme } from '../hooks/useTheme';
import { Dialog, DialogContent, DialogTitle } from './ui/dialog';
import { ScrollArea } from './ui/scroll-area';
import { Kbd } from './ui/kbd';
import { formatFileSize } from '../services/fileDetector';
import { ExtChip } from './ui/ext-chip';

export interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  tabs: TabFile[];
  activeTabId: string | null;
  onSelectTab: (id: string) => void;
  onCloseTab: (id: string) => void;
  onCloseAllTabs: () => void;
  onOpenFilePicker: () => void;
  onOpenFolderPicker?: () => void;
  onOpenUrlModal: () => void;
  onOpenPasteModal?: () => void;
  onOpenNpmTester: () => void;
  onOpenRunnersGuide: () => void;
  onOpenLiveSyncDashboard: () => void;
  onOpenSupportedFormats: () => void;
  onLoadSampleFiles: () => void;
  onOpenHexForCurrentTab: () => void;
  onToggleSplitView?: () => void;
  isSplitView?: boolean;
  onToggleMetadata?: () => void;
  isMetadataOpen?: boolean;
  onNewScratchpad: (type: 'ts' | 'python' | 'sql' | 'markdown' | 'html' | 'json') => void;
  onOpenGalleryMode?: () => void;
  onNavigateMedia?: (direction: 'prev' | 'next') => void;
  theme: Theme;
  onToggleTheme: () => void;
}

interface CommandItem {
  id: string;
  title: string;
  description: string;
  category: 'Open Files' | 'Workbench' | 'Scratchpads' | 'Tools';
  icon: React.ReactNode;
  shortcut?: string;
  action: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  tabs,
  activeTabId,
  onSelectTab,
  onCloseAllTabs,
  onOpenFilePicker,
  onOpenFolderPicker,
  onOpenUrlModal,
  onOpenPasteModal,
  onOpenNpmTester,
  onOpenRunnersGuide,
  onOpenLiveSyncDashboard,
  onOpenSupportedFormats,
  onLoadSampleFiles,
  onOpenHexForCurrentTab,
  onToggleSplitView,
  isSplitView = false,
  onToggleMetadata,
  isMetadataOpen = false,
  onNewScratchpad,
  onOpenGalleryMode,
  theme,
  onToggleTheme
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => {
        inputRef.current?.focus();
      }, 40);
    }
  }, [isOpen]);

  const commands: CommandItem[] = useMemo(() => {
    const list: CommandItem[] = [];

    // 1. Open Files
    tabs.forEach(tab => {
      list.push({
        id: `tab-${tab.id}`,
        title: tab.name,
        description: `${tab.relativePath ? `${tab.relativePath} · ` : ''}${formatFileSize(tab.size)} · ${tab.category.toUpperCase()}`,
        category: 'Open Files',
        icon: <ExtChip extension={tab.extension} category={tab.category} />,
        shortcut: tab.id === activeTabId ? 'Active' : undefined,
        action: () => {
          onSelectTab(tab.id);
          onClose();
        }
      });
    });

    // 2. Workbench Controls
    if (onToggleSplitView) {
      list.push({
        id: 'workbench-split',
        title: isSplitView ? 'Close Split-Pane View' : 'Enable Split-Pane Side-by-Side View',
        description: 'Compare two open files simultaneously in adjacent panes',
        category: 'Workbench',
        icon: <Columns2 className="w-3.5 h-3.5 text-primary" />,
        shortcut: '⌘\\',
        action: () => {
          onToggleSplitView();
          onClose();
        }
      });
    }

    if (onToggleMetadata) {
      list.push({
        id: 'workbench-metadata',
        title: isMetadataOpen ? 'Hide File Info / Metadata Inspector' : 'Inspect File Info & Metadata',
        description: 'View MIME type, exact bytes, encoding, modified date & dimensions',
        category: 'Workbench',
        icon: <Info className="w-3.5 h-3.5 text-muted-foreground" />,
        shortcut: '⌘I',
        action: () => {
          onToggleMetadata();
          onClose();
        }
      });
    }

    list.push({
      id: 'workbench-theme',
      title: `Switch to ${theme === 'dark' ? 'High-Contrast Light' : 'Neutral Dark'} Theme`,
      description: 'Toggle color workspace appearance',
      category: 'Workbench',
      icon: theme === 'dark' ? <Sun className="w-3.5 h-3.5 text-muted-foreground" /> : <Moon className="w-3.5 h-3.5 text-muted-foreground" />,
      action: () => {
        onToggleTheme();
        onClose();
      }
    });

    if (tabs.length > 0) {
      list.push({
        id: 'workbench-close-all',
        title: 'Clear All Open Files',
        description: `Close all ${tabs.length} open tabs in the workspace`,
        category: 'Workbench',
        icon: <Trash2 className="w-3.5 h-3.5 text-muted-foreground" />,
        action: () => {
          onCloseAllTabs();
          onClose();
        }
      });
    }

    // 3. Tools & File Openers
    list.push(
      {
        id: 'tool-open-file',
        title: 'Open Local Files...',
        description: 'Select one or more files from local disk',
        category: 'Tools',
        icon: <FolderOpen className="w-3.5 h-3.5 text-primary" />,
        shortcut: '⌘O',
        action: () => {
          onOpenFilePicker();
          onClose();
        }
      }
    );

    if (onOpenFolderPicker) {
      list.push({
        id: 'tool-open-folder',
        title: 'Open Local Folder...',
        description: 'Recursively load files from a local directory',
        category: 'Tools',
        icon: <FolderTree className="w-3.5 h-3.5 text-primary" />,
        action: () => {
          onOpenFolderPicker();
          onClose();
        }
      });
    }

    list.push(
      {
        id: 'tool-paste-file',
        title: 'Paste from Clipboard...',
        description: 'Create a file tab from pasted text or code',
        category: 'Tools',
        icon: <ClipboardPaste className="w-3.5 h-3.5 text-muted-foreground" />,
        shortcut: '⌘V',
        action: () => {
          if (onOpenPasteModal) onOpenPasteModal();
          onClose();
        }
      },
      {
        id: 'tool-url-file',
        title: 'Fetch File from URL...',
        description: 'Load a remote document, dataset, or source file',
        category: 'Tools',
        icon: <Link2 className="w-3.5 h-3.5 text-muted-foreground" />,
        action: () => {
          onOpenUrlModal();
          onClose();
        }
      },
      {
        id: 'tool-media-gallery',
        title: 'Open Fullscreen Media Studio',
        description: 'View open images, video, and audio with arrow-key navigation',
        category: 'Tools',
        icon: <Maximize2 className="w-3.5 h-3.5 text-primary" />,
        action: () => {
          if (onOpenGalleryMode) onOpenGalleryMode();
          onClose();
        }
      },
      {
        id: 'tool-hex',
        title: 'Toggle Hex Byte Inspector',
        description: 'Inspect raw binary offsets and ASCII decode for active file',
        category: 'Tools',
        icon: <Code2 className="w-3.5 h-3.5 text-muted-foreground" />,
        action: () => {
          onOpenHexForCurrentTab();
          onClose();
        }
      },
      {
        id: 'tool-npm-tester',
        title: 'NPM Package Tester & Playground',
        description: 'Run client-side esm.sh packages directly in browser',
        category: 'Tools',
        icon: <Package className="w-3.5 h-3.5 text-muted-foreground" />,
        action: () => {
          onOpenNpmTester();
          onClose();
        }
      },
      {
        id: 'tool-runners',
        title: 'Code Runners & Wasm Guide',
        description: 'Python 3.12, TypeScript, SQLite, Bash & HTML sandbox details',
        category: 'Tools',
        icon: <Zap className="w-3.5 h-3.5 text-muted-foreground" />,
        action: () => {
          onOpenRunnersGuide();
          onClose();
        }
      },
      {
        id: 'tool-livesync',
        title: 'Live Sync File Watcher',
        description: 'Manage disk-linked auto-reloading workspace tabs',
        category: 'Tools',
        icon: <RefreshCw className="w-3.5 h-3.5 text-muted-foreground" />,
        action: () => {
          onOpenLiveSyncDashboard();
          onClose();
        }
      },
      {
        id: 'tool-formats',
        title: 'Supported Formats Directory (150+)',
        description: 'Browse all supported extensions and rendering engines',
        category: 'Tools',
        icon: <Layers className="w-3.5 h-3.5 text-primary" />,
        action: () => {
          onOpenSupportedFormats();
          onClose();
        }
      },
      {
        id: 'tool-demos',
        title: 'Load Sample Files',
        description: 'Load interactive demo PDF, Excel, SQLite, Python & Media files',
        category: 'Tools',
        icon: <BookOpen className="w-3.5 h-3.5 text-muted-foreground" />,
        action: () => {
          onLoadSampleFiles();
          onClose();
        }
      }
    );

    // 4. New Scratchpads
    list.push(
      {
        id: 'scratchpad-ts',
        title: 'New TypeScript Scratchpad',
        description: 'In-memory TS sandbox with CDN imports',
        category: 'Scratchpads',
        icon: <Code2 className="w-3.5 h-3.5 text-muted-foreground" />,
        action: () => {
          onNewScratchpad('ts');
          onClose();
        }
      },
      {
        id: 'scratchpad-python',
        title: 'New Python 3.12 Scratchpad',
        description: 'In-browser Pyodide WebAssembly sandbox',
        category: 'Scratchpads',
        icon: <Terminal className="w-3.5 h-3.5 text-muted-foreground" />,
        action: () => {
          onNewScratchpad('python');
          onClose();
        }
      },
      {
        id: 'scratchpad-sql',
        title: 'New SQLite Query Console',
        description: 'In-memory relational SQL workbench',
        category: 'Scratchpads',
        icon: <Database className="w-3.5 h-3.5 text-muted-foreground" />,
        action: () => {
          onNewScratchpad('sql');
          onClose();
        }
      },
      {
        id: 'scratchpad-md',
        title: 'New Markdown Document',
        description: 'Live GFM Markdown notes',
        category: 'Scratchpads',
        icon: <FileText className="w-3.5 h-3.5 text-muted-foreground" />,
        action: () => {
          onNewScratchpad('markdown');
          onClose();
        }
      },
      {
        id: 'scratchpad-html',
        title: 'New HTML5 Sandbox',
        description: 'Interactive HTML/CSS/JS live canvas',
        category: 'Scratchpads',
        icon: <Layers className="w-3.5 h-3.5 text-muted-foreground" />,
        action: () => {
          onNewScratchpad('html');
          onClose();
        }
      },
      {
        id: 'scratchpad-json',
        title: 'New JSON Data Buffer',
        description: 'Structured JSON tree & formatter',
        category: 'Scratchpads',
        icon: <FileCode className="w-3.5 h-3.5 text-muted-foreground" />,
        action: () => {
          onNewScratchpad('json');
          onClose();
        }
      }
    );

    return list;
  }, [
    tabs,
    activeTabId,
    theme,
    isSplitView,
    isMetadataOpen,
    onSelectTab,
    onClose,
    onNewScratchpad,
    onOpenNpmTester,
    onOpenUrlModal,
    onOpenFilePicker,
    onOpenFolderPicker,
    onOpenPasteModal,
    onOpenRunnersGuide,
    onOpenLiveSyncDashboard,
    onOpenHexForCurrentTab,
    onOpenSupportedFormats,
    onLoadSampleFiles,
    onToggleTheme,
    onToggleSplitView,
    onToggleMetadata,
    onOpenGalleryMode,
    onCloseAllTabs
  ]);

  const filteredCommands = useMemo(() => {
    if (!query.trim()) return commands;
    const lower = query.toLowerCase().trim();
    return commands.filter(
      cmd =>
        cmd.title.toLowerCase().includes(lower) ||
        cmd.description.toLowerCase().includes(lower) ||
        cmd.category.toLowerCase().includes(lower)
    );
  }, [commands, query]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => (prev < filteredCommands.length - 1 ? prev + 1 : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => (prev > 0 ? prev - 1 : filteredCommands.length - 1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredCommands[selectedIndex]) {
          filteredCommands[selectedIndex].action();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filteredCommands, selectedIndex, onClose]);

  useEffect(() => {
    if (listRef.current) {
      const selectedEl = listRef.current.querySelector(`[data-index="${selectedIndex}"]`);
      if (selectedEl) {
        selectedEl.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [selectedIndex]);

  return (
    <Dialog open={isOpen} onOpenChange={open => !open && onClose()}>
      <DialogContent className="p-0 gap-0 max-w-xl overflow-hidden border border-border bg-popover rounded-[6px]">
        <DialogTitle className="sr-only">Command Palette</DialogTitle>

        {/* Search Input */}
        <div className="flex items-center px-4 py-3 border-b border-border gap-2.5 bg-popover">
          <Search className="w-4 h-4 text-muted-foreground shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Jump to file or run a command..."
            className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none font-sans"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              className="p-1 rounded text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <Kbd>ESC</Kbd>
        </div>

        {/* Results */}
        <ScrollArea className="max-h-[360px] p-1.5">
          {filteredCommands.length === 0 ? (
            <div className="py-10 text-center text-xs text-muted-foreground">
              No matching files or commands.
            </div>
          ) : (
            <div ref={listRef} className="space-y-0.5">
              {filteredCommands.map((item, index) => {
                const isSelected = index === selectedIndex;
                return (
                  <div
                    key={item.id}
                    data-index={index}
                    onClick={() => item.action()}
                    onMouseEnter={() => setSelectedIndex(index)}
                    className={`flex items-center justify-between px-3 py-2 rounded-md text-xs cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-accent text-foreground'
                        : 'text-foreground hover:bg-muted/60'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <div className="min-w-[2.6rem] h-6 flex items-center justify-center shrink-0">
                        {item.icon}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="font-medium truncate">{item.title}</span>
                          <span className="text-border shrink-0" aria-hidden="true">·</span>
                          <span className="text-[11px] text-muted-foreground shrink-0">
                            {item.category}
                          </span>
                        </div>
                        <p className="text-[11px] text-muted-foreground truncate mt-0.5">
                          {item.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 ml-2">
                      {item.shortcut && <Kbd>{item.shortcut}</Kbd>}
                      <ArrowRight className={`w-3.5 h-3.5 text-primary transition-opacity ${isSelected ? 'opacity-100' : 'opacity-0'}`} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </ScrollArea>

        {/* Footer */}
        <div className="flex items-center justify-between px-3.5 py-2 border-t border-border bg-surface-subtle text-[11px] text-muted-foreground">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <Kbd>↑</Kbd><Kbd>↓</Kbd> Navigate
            </span>
            <span className="inline-flex items-center gap-1">
              <Kbd>↵</Kbd> Run
            </span>
            <span className="inline-flex items-center gap-1">
              <Kbd>⌃Tab</Kbd> Cycle Tabs
            </span>
          </div>
          <span className="font-mono tabular-nums">{filteredCommands.length} items</span>
        </div>
      </DialogContent>
    </Dialog>
  );
};
