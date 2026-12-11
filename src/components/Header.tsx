/**
 * @license Apache-2.0
 * Developer: Suhail Akhtar (https://suhail.top)
 * OmniView File Studio - Top Workbench Navigation
 */

import React from 'react';
import {
  FolderOpen,
  FolderTree,
  Sun,
  Moon,
  Layers,
  Code2,
  Database,
  Terminal,
  Link2,
  Package,
  Search,
  PanelLeft,
  Info,
  ClipboardPaste,
  FileText,
  MoreHorizontal,
  ExternalLink,
  RefreshCw,
  BookOpen
} from 'lucide-react';
import { Theme } from '../hooks/useTheme';
import { useAccentColor } from '../hooks/useAccentColor';
import { Button } from './ui/button';
import { Kbd } from './ui/kbd';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';

export interface HeaderProps {
  theme: Theme;
  onToggleTheme: () => void;
  onOpenFilePicker: () => void;
  onOpenFolderPicker?: () => void;
  onLoadSampleFiles: () => void;
  onOpenChangelog: () => void;
  onOpenHexForCurrentTab: () => void;
  onOpenLiveSyncDashboard?: () => void;
  onOpenSupportedFormats?: () => void;
  onOpenUrlModal?: () => void;
  onOpenRunnersGuide?: () => void;
  onOpenNpmTester?: () => void;
  onOpenCommandPalette?: () => void;
  onOpenPasteModal?: () => void;
  isSidebarOpen?: boolean;
  onToggleSidebar?: () => void;
  isMetadataOpen?: boolean;
  onToggleMetadata?: () => void;
  isSplitView?: boolean;
  onToggleSplitView?: () => void;
  canSplitView?: boolean;
  onNewScratchpad?: (type: 'ts' | 'python' | 'sql' | 'markdown' | 'html' | 'json') => void;
  liveSyncCount: number;
  isSyncing?: boolean;
  activeFileName?: string | null;
  activeFileCategory?: string | null;
  onDownloadCurrentFile?: () => void;
  onRenameCurrentFile?: (newName: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  theme,
  onToggleTheme,
  onOpenFilePicker,
  onOpenFolderPicker,
  onLoadSampleFiles,
  onOpenChangelog,
  onOpenLiveSyncDashboard,
  onOpenSupportedFormats,
  onOpenUrlModal,
  onOpenRunnersGuide,
  onOpenNpmTester,
  onOpenCommandPalette,
  onOpenPasteModal,
  isSidebarOpen = true,
  onToggleSidebar,
  onNewScratchpad,
  liveSyncCount,
  isSyncing = false
}) => {
  const { accent, setAccent, accentOptions, activeOption } = useAccentColor();

  return (
    <header className="h-11 px-3 md:px-4 bg-card border-b border-border text-foreground flex items-center justify-between sm:grid sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] gap-4 select-none transition-colors z-40 shrink-0 font-sans">
      {/* Left Zone: Sidebar Toggle + Wordmark + Optional Live Sync */}
      <div className="flex items-center gap-2.5 min-w-0 w-full overflow-hidden">
        {onToggleSidebar && (
          <button
            type="button"
            onClick={onToggleSidebar}
            className={`w-8 h-8 rounded-md flex items-center justify-center transition-colors shrink-0 cursor-pointer ${
              isSidebarOpen
                ? 'bg-surface-subtle text-foreground border border-border'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            }`}
            title="Toggle Sidebar (⌘B)"
            aria-label="Toggle Sidebar"
            aria-pressed={isSidebarOpen}
          >
            <PanelLeft className="w-4 h-4" />
          </button>
        )}

        <a
          href="/"
          className="flex items-center gap-2 cursor-pointer shrink-0 whitespace-nowrap group"
          title="OmniView File Studio"
        >
          <span className="w-6 h-6 rounded-md border border-border bg-surface-subtle text-primary flex items-center justify-center shrink-0">
            <Layers className="w-3.5 h-3.5" />
          </span>
          <span className="font-display font-semibold text-[15px] tracking-[-0.025em] text-foreground">
            OmniView
          </span>
        </a>

        {liveSyncCount > 0 && onOpenLiveSyncDashboard && (
          <button
            type="button"
            onClick={onOpenLiveSyncDashboard}
            className="hidden md:inline-flex items-center gap-1.5 text-[11px] font-mono tabular-nums text-emerald-600 dark:text-emerald-400 px-2 py-1 rounded-md hover:bg-muted transition-colors cursor-pointer whitespace-nowrap shrink-0"
            title={`${liveSyncCount} file(s) watching disk changes`}
          >
            <RefreshCw className={`w-3 h-3 shrink-0 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>Sync · {liveSyncCount}</span>
          </button>
        )}
      </div>

      {/* Center Zone: Strictly Stationary Search & Command Switcher */}
      <div className="hidden sm:flex items-center justify-center justify-self-center">
        {onOpenCommandPalette && (
          <button
            type="button"
            onClick={onOpenCommandPalette}
            className="flex items-center gap-2.5 px-3.5 h-8 rounded-lg bg-surface-subtle hover:bg-muted/80 text-muted-foreground hover:text-foreground text-xs transition-colors cursor-pointer border border-border w-[240px] md:w-[300px] lg:w-[340px] whitespace-nowrap"
            title="Quick Switcher & Command Palette (⌘K)"
          >
            <Search className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
            <span className="truncate">Search files or commands</span>
            <Kbd className="ml-auto shrink-0">⌘K</Kbd>
          </button>
        )}
      </div>

      {/* Right Zone: Mobile Search + Theme + Studio Menu + Primary CTA */}
      <div className="flex items-center gap-1.5 shrink-0 justify-self-end">
        {onOpenCommandPalette && (
          <button
            type="button"
            onClick={onOpenCommandPalette}
            className="sm:hidden w-8 h-8 rounded-md flex items-center justify-center hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            title="Search files or commands (⌘K)"
            aria-label="Search files or commands"
          >
            <Search className="w-4 h-4" />
          </button>
        )}

        <button
          type="button"
          onClick={onToggleTheme}
          className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          aria-label="Toggle Theme"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              title="Studio Menu"
              aria-label="Studio Menu"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 font-sans text-xs">
            {onOpenFolderPicker && (
              <DropdownMenuItem onClick={onOpenFolderPicker}>
                <FolderTree className="w-3.5 h-3.5 text-muted-foreground mr-2" />
                <span>Open Folder</span>
              </DropdownMenuItem>
            )}

            <DropdownMenuItem onClick={onLoadSampleFiles}>
              <BookOpen className="w-3.5 h-3.5 text-muted-foreground mr-2" />
              <span>Load Sample Files</span>
            </DropdownMenuItem>

            {onOpenSupportedFormats && (
              <DropdownMenuItem onClick={onOpenSupportedFormats}>
                <Layers className="w-3.5 h-3.5 text-muted-foreground mr-2" />
                <span>Supported Formats (150+)</span>
              </DropdownMenuItem>
            )}

            {onNewScratchpad && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuLabel className="text-[11px] font-medium text-muted-foreground">
                  New Scratchpad
                </DropdownMenuLabel>
                <DropdownMenuItem onClick={() => onNewScratchpad('markdown')}>
                  <FileText className="w-3.5 h-3.5 text-muted-foreground mr-2" />
                  <span>Markdown Notes</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onNewScratchpad('ts')}>
                  <Code2 className="w-3.5 h-3.5 text-muted-foreground mr-2" />
                  <span>TypeScript Sandbox</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onNewScratchpad('python')}>
                  <Terminal className="w-3.5 h-3.5 text-muted-foreground mr-2" />
                  <span>Python 3.12 (Wasm)</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onNewScratchpad('sql')}>
                  <Database className="w-3.5 h-3.5 text-muted-foreground mr-2" />
                  <span>SQLite Query Table</span>
                </DropdownMenuItem>
              </>
            )}

            <DropdownMenuSeparator />

            {onOpenUrlModal && (
              <DropdownMenuItem onClick={onOpenUrlModal}>
                <Link2 className="w-3.5 h-3.5 text-muted-foreground mr-2" />
                <span>Fetch from URL</span>
              </DropdownMenuItem>
            )}

            {onOpenPasteModal && (
              <DropdownMenuItem onClick={onOpenPasteModal}>
                <ClipboardPaste className="w-3.5 h-3.5 text-muted-foreground mr-2" />
                <span>Paste from Clipboard</span>
              </DropdownMenuItem>
            )}

            {onOpenNpmTester && (
              <DropdownMenuItem onClick={onOpenNpmTester}>
                <Package className="w-3.5 h-3.5 text-muted-foreground mr-2" />
                <span>NPM Package Tester</span>
              </DropdownMenuItem>
            )}

            {onOpenRunnersGuide && (
              <DropdownMenuItem onClick={onOpenRunnersGuide}>
                <Terminal className="w-3.5 h-3.5 text-muted-foreground mr-2" />
                <span>Wasm Runners Guide</span>
              </DropdownMenuItem>
            )}

            <DropdownMenuSeparator />
            <DropdownMenuLabel className="text-[11px] font-medium text-muted-foreground">
              Accent · {activeOption.label}
            </DropdownMenuLabel>
            <div className="px-2 py-1.5 flex items-center gap-1.5">
              {accentOptions.map(opt => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setAccent(opt.id)}
                  title={opt.label}
                  aria-label={`Accent ${opt.label}`}
                  className={`w-4 h-4 rounded-[4px] flex items-center justify-center cursor-pointer transition-transform ${
                    accent === opt.id
                      ? 'ring-2 ring-ring ring-offset-1 ring-offset-popover scale-105'
                      : 'opacity-80 hover:opacity-100'
                  }`}
                >
                  <span className={`w-3 h-3 rounded-[3px] ${opt.previewClass}`} />
                </button>
              ))}
            </div>

            <DropdownMenuSeparator />

            <DropdownMenuItem onClick={onOpenChangelog}>
              <Info className="w-3.5 h-3.5 text-muted-foreground mr-2" />
              <span>Release Notes (v4.5.0)</span>
            </DropdownMenuItem>

            <DropdownMenuItem asChild>
              <a
                href="https://suhail.top"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center cursor-pointer text-muted-foreground hover:text-foreground"
              >
                <ExternalLink className="w-3.5 h-3.5 mr-2 text-primary" />
                <span>Created by Suhail Akhtar</span>
              </a>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Button
          onClick={onOpenFilePicker}
          size="sm"
          className="h-8 px-3.5 text-xs font-medium gap-1.5 whitespace-nowrap shrink-0"
          title="Open Local Files (⌘O)"
        >
          <FolderOpen className="w-3.5 h-3.5" />
          <span>Open</span>
        </Button>
      </div>
    </header>
  );
};
