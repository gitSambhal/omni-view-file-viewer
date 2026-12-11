/**
 * @license Apache-2.0
 * Developer: Suhail Akhtar (https://suhail.top)
 * OmniView File Studio - Interactive Quick-Launch Hub & Clean Drop Surface
 */

import React, { useState, useRef, useEffect } from 'react';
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
  ArrowUpRight
} from 'lucide-react';
import { Button } from './ui/button';
import { Kbd } from './ui/kbd';
import { ExtChip } from './ui/ext-chip';
import type { FileCategory } from '../types/file';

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

  // The app root handles the real drop. These handlers only drive the highlight,
  // so they must not stop the events from reaching the app.
  const dragDepth = useRef(0);

  const handleDragEnter = () => {
    dragDepth.current += 1;
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    dragDepth.current = Math.max(0, dragDepth.current - 1);
    if (dragDepth.current === 0) setIsDragging(false);
  };

  useEffect(() => {
    const reset = () => {
      dragDepth.current = 0;
      setIsDragging(false);
    };
    window.addEventListener('drop', reset, true);
    window.addEventListener('dragend', reset, true);
    return () => {
      window.removeEventListener('drop', reset, true);
      window.removeEventListener('dragend', reset, true);
    };
  }, []);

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

  const SAMPLE_FORMATS: Array<{ ext: string; category: FileCategory }> = [
    { ext: 'pdf', category: 'pdf' },
    { ext: 'docx', category: 'docx' },
    { ext: 'pptx', category: 'pptx' },
    { ext: 'xlsx', category: 'excel' },
    { ext: 'csv', category: 'excel' },
    { ext: 'sqlite', category: 'database' },
    { ext: 'json', category: 'code' },
    { ext: 'zip', category: 'archive' },
    { ext: 'png', category: 'image' },
    { ext: 'mp4', category: 'video' as FileCategory }
  ];

  const SCRATCHPADS: Array<{ type: 'markdown' | 'python' | 'sql' | 'ts'; label: string }> = [
    { type: 'markdown', label: 'Markdown' },
    { type: 'python', label: 'Python' },
    { type: 'sql', label: 'SQL' },
    { type: 'ts', label: 'TypeScript' }
  ];

  const ghost =
    'gap-2 px-4 bg-transparent border-border text-foreground hover:bg-muted hover:text-foreground';

  return (
    <div
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      className="flex-1 w-full h-full overflow-y-auto bg-background"
    >
      <input
        ref={fileInputRef}
        type="file"
        multiple
        onChange={handleFileInputChange}
        className="hidden"
        aria-label="Upload files"
      />

      <div className="w-full max-w-4xl mx-auto min-h-full px-4 sm:px-8 py-6 sm:py-10 flex flex-col justify-center gap-6">
        <section
          onClick={triggerFilePicker}
          role="region"
          aria-label="Universal File Drop Zone"
          data-active={isDragging}
          className={`viewfinder relative rounded-[8px] overflow-hidden cursor-pointer select-none px-6 py-10 sm:px-14 sm:py-16 min-h-[360px] flex flex-col justify-between gap-12 transition-colors duration-200 text-foreground ${
            isDragging ? 'bg-primary' : 'bg-card border border-border'
          }`}
        >
          <span className="vf-mark vf-tl" style={{ inset: '14px auto auto 14px' }} aria-hidden="true" />
          <span className="vf-mark vf-tr" style={{ inset: '14px 14px auto auto' }} aria-hidden="true" />
          <span className="vf-mark vf-bl" style={{ inset: 'auto auto 14px 14px' }} aria-hidden="true" />
          <span className="vf-mark vf-br" style={{ inset: 'auto 14px 14px auto' }} aria-hidden="true" />

          <div className="space-y-3 max-w-xl">
            <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-[-0.035em] leading-[1.02] text-balance">
              {isDragging ? 'Release to open' : 'Drop a file to open it'}
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              Documents, spreadsheets, code, databases, media, and archives. Everything opens on this device. Nothing uploads.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2" onClick={e => e.stopPropagation()}>
            <Button size="lg" onClick={triggerFilePicker} className="gap-2 px-4 max-sm:flex-1">
              <FolderOpen />
              <span>Open files</span>
              <Kbd className="bg-primary-foreground/15 border-primary-foreground/25 text-primary-foreground">⌘O</Kbd>
            </Button>
            {onOpenFolderPicker && (
              <Button variant="outline" size="lg" onClick={onOpenFolderPicker} className={ghost}>
                <FolderTree />
                <span>Folder</span>
              </Button>
            )}
            {onOpenPasteModal && (
              <Button variant="outline" size="lg" onClick={() => onOpenPasteModal()} className={ghost} title="Paste from clipboard (⌘V)">
                <ClipboardPaste />
                <span>Paste</span>
              </Button>
            )}
            {onOpenUrlModal && (
              <Button variant="outline" size="lg" onClick={onOpenUrlModal} className={ghost} title="Fetch a remote file from a URL">
                <Link2 />
                <span>URL</span>
              </Button>
            )}
          </div>
        </section>

        <div className="flex flex-col gap-4 px-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-2">
            {SAMPLE_FORMATS.map(f => (
              <ExtChip key={f.ext} extension={f.ext} category={f.category} />
            ))}
            {onOpenSupportedFormats && (
              <button
                type="button"
                onClick={onOpenSupportedFormats}
                className="text-xs font-medium text-muted-foreground hover:text-foreground underline-offset-4 hover:underline cursor-pointer ml-1"
              >
                and 150 more
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground border-t border-border pt-4">
            <button type="button" onClick={onLoadSamples} className="font-medium text-primary hover:underline underline-offset-4 cursor-pointer">
              Try the sample files
            </button>
            {onNewScratchpad && (
              <span className="flex flex-wrap items-center gap-x-3">
                <span>Start writing</span>
                {SCRATCHPADS.map(sp => (
                  <button
                    key={sp.type}
                    type="button"
                    onClick={() => onNewScratchpad(sp.type)}
                    className="text-foreground hover:text-primary underline-offset-4 hover:underline cursor-pointer"
                  >
                    {sp.label}
                  </button>
                ))}
              </span>
            )}
            <span className="flex items-center gap-x-4 sm:ml-auto">
              {onOpenNpmTester && (
                <button type="button" onClick={onOpenNpmTester} className="hover:text-foreground underline-offset-4 hover:underline cursor-pointer whitespace-nowrap">
                  NPM playground
                </button>
              )}
              {onOpenRunnersGuide && (
                <button type="button" onClick={onOpenRunnersGuide} className="hover:text-foreground underline-offset-4 hover:underline cursor-pointer whitespace-nowrap">
                  Code runners
                </button>
              )}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
