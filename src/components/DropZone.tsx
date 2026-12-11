/**
 * @license Apache-2.0
 * Developer: Suhail Akhtar (https://suhail.top)
 * OmniView File Studio - Interactive Quick-Launch Hub & Clean Drop Surface
 */

import React, { useState, useRef } from 'react';
import {
  Upload,
  FolderOpen,
  FolderTree,
  Link2,
  ClipboardPaste,
  Code2,
  Terminal,
  Database,
  FileText,
  Table,
  Film,
  Archive,
  Package,
  Layers,
  ArrowUpRight,
  ArrowRight
} from 'lucide-react';
import { Button } from './ui/button';
import { Kbd } from './ui/kbd';

interface DropZoneProps {
  onFilesSelected: (files: FileList | File[]) => void;
  onOpenFilePicker: () => void;
  onOpenFolderPicker?: () => void;
  onLoadSamples: () => void;
  onOpenSupportedFormats?: () => void;
  onOpenUrlModal?: () => void;
  onOpenPasteModal?: () => void;
  onOpenRunnersGuide?: () => void;
  onOpenNpmTester?: () => void;
  onNewScratchpad?: (type: 'ts' | 'python' | 'sql' | 'markdown' | 'html' | 'json') => void;
}

export const DropZone: React.FC<DropZoneProps> = ({
  onFilesSelected,
  onOpenFilePicker,
  onOpenFolderPicker,
  onLoadSamples,
  onOpenSupportedFormats,
  onOpenUrlModal,
  onOpenPasteModal,
  onOpenRunnersGuide,
  onOpenNpmTester,
  onNewScratchpad
}) => {
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0 && !e.dataTransfer.items) {
      onFilesSelected(e.dataTransfer.files);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFilesSelected(Array.from(e.target.files));
      e.target.value = '';
    }
  };

  const triggerFilePicker = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    } else {
      onOpenFilePicker();
    }
  };

  const FORMAT_GROUPS = [
    { id: 'documents', title: 'Documents & Decks', icon: FileText, formats: '.pdf .docx .pptx .md .epub' },
    { id: 'spreadsheets', title: 'Spreadsheets', icon: Table, formats: '.xlsx .xls .csv .ods .tsv' },
    { id: 'code-data', title: 'Code & Databases', icon: Code2, formats: '.ts .py .json .sqlite .sql .log' },
    { id: 'media', title: 'Cinema & Audio', icon: Film, formats: '.png .svg .mp4 .mkv .mp3 .wav' },
    { id: 'archives', title: 'Archives & Disk Images', icon: Archive, formats: '.zip .7z .rar .tar .vhd .iso' }
  ];

  const SCRATCHPADS: Array<{
    type: 'markdown' | 'python' | 'sql' | 'ts';
    title: string;
    ext: string;
    subtitle: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { type: 'markdown', title: 'Markdown Notes', ext: '.md', subtitle: 'Live GFM preview & editor', icon: FileText },
    { type: 'python', title: 'Python 3.12', ext: '.py', subtitle: 'In-browser Wasm runtime', icon: Terminal },
    { type: 'sql', title: 'SQLite Console', ext: '.sql', subtitle: 'Relational SQL workspace', icon: Database },
    { type: 'ts', title: 'TypeScript', ext: '.ts', subtitle: 'ES module & NPM sandbox', icon: Code2 }
  ];

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`flex-1 w-full h-full flex flex-col justify-center px-6 py-8 sm:px-10 lg:px-16 transition-colors duration-150 overflow-y-auto ${
        isDragging ? 'bg-primary/[0.04]' : 'bg-background'
      }`}
    >
      <input
        ref={fileInputRef}
        type="file"
        multiple
        onChange={handleFileInputChange}
        className="hidden"
        aria-label="Upload files"
      />

      <div className="w-full max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Left Column: Focal Headline + Clean Drop Surface + Quick-Launch Studio Tools */}
        <div className="lg:col-span-7 flex flex-col space-y-6">
          <div className="space-y-2.5">
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold text-foreground tracking-[-0.03em] leading-[1.1] text-balance">
              Read every format, straight from disk.
            </h1>
            <p className="text-[14.5px] text-muted-foreground max-w-xl leading-relaxed">
              Open documents, spreadsheets, source code, databases, media, and multi-gigabyte disk images locally in your browser with zero server uploads.
            </p>
          </div>

          {/* Interactive Drop Surface */}
          <section
            onClick={triggerFilePicker}
            role="region"
            aria-label="Universal File Drop Zone"
            className={`studio-surface w-full p-6 sm:p-7 rounded-xl border border-dashed transition-all duration-150 cursor-pointer select-none flex flex-col justify-between gap-5 ${
              isDragging
                ? 'border-primary bg-accent/40'
                : 'border-input bg-card hover:border-foreground/30'
            }`}
          >
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-lg border border-border bg-surface-subtle text-primary flex items-center justify-center shrink-0 mt-0.5">
                <Upload className="w-4 h-4" />
              </div>
              <div className="space-y-1">
                <div className="font-display text-sm font-semibold text-foreground">
                  {isDragging ? 'Release to open in workspace' : 'Drop files or project folders here'}
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Click anywhere to browse files on disk, or use a quick importer below. Multi-file batches isolate individual read errors automatically.
                </p>
              </div>
            </div>

            <div
              className="flex flex-wrap items-center gap-2 pt-3 border-t border-border/80"
              onClick={e => e.stopPropagation()}
            >
              <Button
                size="default"
                onClick={triggerFilePicker}
                className="gap-2 h-9 px-4 text-xs font-medium whitespace-nowrap shrink-0"
              >
                <FolderOpen className="w-3.5 h-3.5" />
                <span>Open Files</span>
                <Kbd className="bg-black/20 border-white/15 text-primary-foreground">⌘O</Kbd>
              </Button>

              {onOpenFolderPicker && (
                <Button
                  variant="outline"
                  size="default"
                  onClick={onOpenFolderPicker}
                  className="gap-1.5 h-9 px-3.5 text-xs font-medium whitespace-nowrap shrink-0"
                >
                  <FolderTree className="w-3.5 h-3.5 text-muted-foreground" />
                  <span>Folder</span>
                </Button>
              )}

              {onOpenPasteModal && (
                <Button
                  variant="outline"
                  size="default"
                  onClick={() => onOpenPasteModal()}
                  className="gap-1.5 h-9 px-3.5 text-xs font-medium whitespace-nowrap shrink-0"
                  title="Paste from clipboard (⌘V)"
                >
                  <ClipboardPaste className="w-3.5 h-3.5 text-muted-foreground" />
                  <span>Paste</span>
                  <Kbd>⌘V</Kbd>
                </Button>
              )}

              {onOpenUrlModal && (
                <Button
                  variant="outline"
                  size="default"
                  onClick={onOpenUrlModal}
                  className="gap-1.5 h-9 px-3.5 text-xs font-medium whitespace-nowrap shrink-0"
                  title="Fetch remote file from URL"
                >
                  <Link2 className="w-3.5 h-3.5 text-muted-foreground" />
                  <span>URL</span>
                </Button>
              )}

              <button
                type="button"
                onClick={onLoadSamples}
                className="ml-auto text-xs font-medium text-primary hover:underline inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 px-1 py-1.5"
              >
                <span>Load sample workspace</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </section>

          {/* Interactive Studio Tools Row */}
          {(onOpenNpmTester || onOpenRunnersGuide || onOpenSupportedFormats) && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {onOpenNpmTester && (
                <button
                  type="button"
                  onClick={onOpenNpmTester}
                  className="studio-surface p-3.5 rounded-lg border border-border bg-card hover:border-foreground/25 text-left transition-colors cursor-pointer group"
                >
                  <div className="flex items-center justify-between text-xs font-semibold text-foreground">
                    <span className="flex items-center gap-1.5">
                      <Package className="w-3.5 h-3.5 text-primary" />
                      <span>NPM Playground</span>
                    </span>
                    <ArrowUpRight className="w-3 h-3 text-muted-foreground group-hover:text-foreground transition-colors" />
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-1 leading-snug">
                    Test CDN packages live in-browser.
                  </p>
                </button>
              )}

              {onOpenRunnersGuide && (
                <button
                  type="button"
                  onClick={onOpenRunnersGuide}
                  className="studio-surface p-3.5 rounded-lg border border-border bg-card hover:border-foreground/25 text-left transition-colors cursor-pointer group"
                >
                  <div className="flex items-center justify-between text-xs font-semibold text-foreground">
                    <span className="flex items-center gap-1.5">
                      <Terminal className="w-3.5 h-3.5 text-primary" />
                      <span>Wasm Runners</span>
                    </span>
                    <ArrowUpRight className="w-3 h-3 text-muted-foreground group-hover:text-foreground transition-colors" />
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-1 leading-snug">
                    Python 3.12, SQL &amp; TypeScript engines.
                  </p>
                </button>
              )}

              {onOpenSupportedFormats && (
                <button
                  type="button"
                  onClick={onOpenSupportedFormats}
                  className="studio-surface p-3.5 rounded-lg border border-border bg-card hover:border-foreground/25 text-left transition-colors cursor-pointer group"
                >
                  <div className="flex items-center justify-between text-xs font-semibold text-foreground">
                    <span className="flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-primary" />
                      <span>150+ Formats</span>
                    </span>
                    <ArrowUpRight className="w-3 h-3 text-muted-foreground group-hover:text-foreground transition-colors" />
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-1 leading-snug">
                    Browse supported viewers &amp; codecs.
                  </p>
                </button>
              )}
            </div>
          )}

          {/* 3-Column Factual Architecture Strip */}
          <div className="grid grid-cols-3 gap-6 pt-4 border-t border-border">
            <div>
              <div className="font-mono text-base sm:text-lg font-semibold text-foreground tabular-nums">
                150+
              </div>
              <div className="text-xs text-muted-foreground mt-0.5">
                Native file readers
              </div>
            </div>
            <div>
              <div className="font-mono text-base sm:text-lg font-semibold text-foreground tabular-nums">
                File.slice()
              </div>
              <div className="text-xs text-muted-foreground mt-0.5">
                Direct disk streaming
              </div>
            </div>
            <div>
              <div className="font-mono text-base sm:text-lg font-semibold text-foreground tabular-nums">
                0 bytes
              </div>
              <div className="text-xs text-muted-foreground mt-0.5">
                Sent to external servers
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Instant Scratchpads + Engine Index */}
        <div className="lg:col-span-5 flex flex-col space-y-7 lg:pt-1">
          {onNewScratchpad && (
            <section className="space-y-2.5" aria-label="Instant Scratchpads">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xs font-semibold text-foreground">
                  Instant Scratchpads
                </h2>
                <span className="text-[11px] text-muted-foreground">
                  Client-side sandboxes
                </span>
              </div>

              <div className="divide-y divide-border border-y border-border">
                {SCRATCHPADS.map(pad => {
                  const Icon = pad.icon;
                  return (
                    <button
                      key={pad.type}
                      type="button"
                      onClick={() => onNewScratchpad(pad.type)}
                      className="w-full py-2.5 px-1.5 flex items-center justify-between gap-3 hover:bg-surface-subtle transition-colors cursor-pointer text-left group"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Icon className="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
                        <div className="min-w-0">
                          <div className="text-xs font-medium text-foreground truncate">
                            {pad.title}
                          </div>
                          <div className="text-[11px] text-muted-foreground truncate">
                            {pad.subtitle}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[11px] font-mono text-muted-foreground">
                          {pad.ext}
                        </span>
                        <ArrowRight className="w-3 h-3 text-muted-foreground/50 group-hover:text-foreground group-hover:translate-x-0.5 transition-all" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          <section className="space-y-2.5" aria-label="Supported Formats">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xs font-semibold text-foreground">
                Supported Formats
              </h2>
              {onOpenSupportedFormats && (
                <button
                  type="button"
                  onClick={onOpenSupportedFormats}
                  className="text-xs text-primary hover:underline font-medium cursor-pointer inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                >
                  <span>Browse all</span>
                  <ArrowUpRight className="w-3 h-3" />
                </button>
              )}
            </div>

            <div className="divide-y divide-border border-y border-border">
              {FORMAT_GROUPS.map(group => {
                const Icon = group.icon;
                return (
                  <button
                    key={group.id}
                    type="button"
                    onClick={triggerFilePicker}
                    className="w-full py-2 px-1.5 flex items-center justify-between gap-3 hover:bg-surface-subtle transition-colors cursor-pointer text-left group"
                  >
                    <span className="flex items-center gap-2 text-xs font-medium text-foreground min-w-0">
                      <Icon className="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
                      <span className="truncate">{group.title}</span>
                    </span>
                    <span className="text-[11px] font-mono text-muted-foreground truncate shrink-0">
                      {group.formats}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Quiet Keyboard Navigation Legend */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Kbd>⌘K</Kbd>
              <span>Search &amp; commands</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Kbd>⌘\</Kbd>
              <span>Split view</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Kbd>⌘I</Kbd>
              <span>Inspector</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
