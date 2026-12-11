/**
 * @license Apache-2.0
 * Developer: Suhail Akhtar (https://suhail.top)
 * OmniView File Studio - Unsupported / Unknown Format Fallback View
 */

import React from 'react';
import { Binary, FileText, Download, FileQuestion } from 'lucide-react';
import { TabFile } from '../types/file';
import { formatFileSize } from '../services/fileDetector';
import { Button } from './ui/button';

interface UnsupportedFallbackProps {
  tab: TabFile;
  onInspectHex: () => void;
  onOpenAsText: () => void;
  onDownload: () => void;
}

export const UnsupportedFallback: React.FC<UnsupportedFallbackProps> = ({
  tab,
  onInspectHex,
  onOpenAsText,
  onDownload
}) => {
  const magicPreview = React.useMemo(() => {
    if (!tab.arrayBuffer || tab.arrayBuffer.byteLength === 0) return 'Streamed on demand';
    const slice = new Uint8Array(tab.arrayBuffer.slice(0, 12));
    return Array.from(slice)
      .map(b => b.toString(16).padStart(2, '0').toUpperCase())
      .join(' ');
  }, [tab.arrayBuffer]);

  return (
    <div className="flex-1 w-full h-full flex items-center justify-center p-6 bg-background text-foreground">
      <div className="studio-surface w-full max-w-md rounded-[6px] border border-border bg-card p-6 space-y-5">
        <div className="flex items-start gap-3.5">
          <div className="w-9 h-9 rounded-md border border-border bg-surface-subtle flex items-center justify-center text-muted-foreground shrink-0">
            <FileQuestion className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-sm font-semibold text-foreground truncate" title={tab.name}>
              {tab.name}
            </h2>
            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
              No dedicated previewer is registered for <span className="font-mono text-foreground">{tab.extension ? `.${tab.extension}` : 'this binary format'}</span>. Inspect its raw bytes or decode as UTF-8 text locally.
            </p>
          </div>
        </div>

        <div className="border-y border-border divide-y divide-border/70 text-xs">
          <div className="py-2 flex items-center justify-between gap-4">
            <span className="text-muted-foreground">Size</span>
            <span className="font-mono tabular-nums text-foreground">
              {formatFileSize(tab.size)} · {tab.size.toLocaleString()} B
            </span>
          </div>
          <div className="py-2 flex items-center justify-between gap-4">
            <span className="text-muted-foreground">MIME Type</span>
            <span className="font-mono text-foreground truncate max-w-[210px]">
              {tab.type || 'application/octet-stream'}
            </span>
          </div>
          <div className="py-2 flex items-center justify-between gap-4">
            <span className="text-muted-foreground">Leading Bytes</span>
            <span className="font-mono tabular-nums text-muted-foreground truncate max-w-[210px]">
              {magicPreview}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={onInspectHex} size="sm" className="gap-1.5 flex-1">
            <Binary className="w-3.5 h-3.5" />
            <span>Inspect Hex</span>
          </Button>
          <Button onClick={onOpenAsText} variant="outline" size="sm" className="gap-1.5 flex-1">
            <FileText className="w-3.5 h-3.5" />
            <span>Raw UTF-8</span>
          </Button>
          <Button onClick={onDownload} variant="ghost" size="sm" className="gap-1.5">
            <Download className="w-3.5 h-3.5" />
            <span>Download</span>
          </Button>
        </div>
      </div>
    </div>
  );
};
