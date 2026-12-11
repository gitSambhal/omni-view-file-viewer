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
  /** Show the home screen without reloading the page. */
  onGoHome?: () => void;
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
  onGoHome,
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

  const railBtn =
    'w-9 h-9 rounded-[6px] flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer shrink-0';

  return (
    <header className="w-full h-12 px-3 md:w-14 md:h-auto md:px-0 md:py-3 shrink-0 bg-surface-subtle text-foreground border-b md:border-b-0 md:border-r border-border flex flex-row md:flex-col items-center gap-1.5 select-none z-40 font-sans">
      <a
        href="/"
        onClick={e => {
          if (onGoHome && !(e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0)) {
            e.preventDefault();
            onGoHome();
          }
        }}
        className="w-9 h-9 rounded-[6px] bg-primary text-primary-foreground flex items-center justify-center mr-1 md:mr-0 md:mb-2 shrink-0 transition-transform hover:scale-105"
        title="OmniView File Studio"
        aria-label="OmniView File Studio"
      >
        <Layers className="w-[18px] h-[18px]" />
      </a>

      <button
        type="button"
        onClick={onOpenFilePicker}
        className="w-9 h-9 rounded-[6px] flex items-center justify-center bg-muted text-foreground hover:bg-accent transition-colors cursor-pointer shrink-0"
        title="Open files (⌘O)"
        aria-label="Open Local Files"
      >
        <FolderOpen className="w-4 h-4" />
      </button>

      {onOpenCommandPalette && (
        <button
          type="button"
          onClick={onOpenCommandPalette}
          className={railBtn}
          title="Search files and commands (⌘K)"
          aria-label="Quick Switcher & Command Palette"
        >
          <Search className="w-4 h-4" />
        </button>
      )}

      {onToggleSidebar && (
        <button
          type="button"
          onClick={onToggleSidebar}
          className={`${railBtn} ${isSidebarOpen ? 'bg-accent !text-foreground' : ''}`}
          title="Toggle files panel (⌘B)"
          aria-label="Toggle Sidebar"
          aria-pressed={isSidebarOpen}
        >
          <PanelLeft className="w-4 h-4" />
        </button>
      )}

      <div className="flex-1" />

      {liveSyncCount > 0 && onOpenLiveSyncDashboard && (
        <button
          type="button"
          onClick={onOpenLiveSyncDashboard}
          className={`${railBtn} !text-emerald-400 relative`}
          title={`${liveSyncCount} file(s) watching disk changes`}
          aria-label={`Live sync: ${liveSyncCount} files`}
        >
          <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
          <span className="absolute -top-0.5 -right-0.5 min-w-[14px] h-[14px] px-1 rounded-full bg-emerald-400 text-[#0C0E12] text-[9px] font-mono font-semibold flex items-center justify-center">
            {liveSyncCount}
          </span>
        </button>
      )}

      <button
        type="button"
        onClick={onToggleTheme}
        className={railBtn}
        title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        aria-label="Toggle Theme"
      >
        {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
      </button>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button type="button" className={railBtn} title="Studio menu" aria-label="Studio Menu">
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent side="right" align="end" sideOffset={10} collisionPadding={8} className="w-56 font-sans text-xs">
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
    </header>
  );
};
