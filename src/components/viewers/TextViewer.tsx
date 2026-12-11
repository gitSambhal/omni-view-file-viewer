/**
 * @license Apache-2.0
 * Developer: Suhail Akhtar (https://suhail.top)
 */

import React, { useState, useMemo, useEffect } from 'react';
import { Search, WrapText } from 'lucide-react';

interface TextViewerProps {
  textContent?: string;
  filename: string;
}

const LINES_PER_PAGE = 2000;

export const TextViewer: React.FC<TextViewerProps> = ({ textContent = '' }) => {
  const [wordWrap, setWordWrap] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [page, setPage] = useState<number>(0);

  const lines = useMemo(() => textContent.split('\n'), [textContent]);
  const totalPages = Math.max(1, Math.ceil(lines.length / LINES_PER_PAGE));

  useEffect(() => {
    setPage(0);
  }, [textContent]);

  const visibleText = useMemo(() => {
    if (lines.length <= LINES_PER_PAGE) return textContent;
    const start = page * LINES_PER_PAGE;
    return lines.slice(start, start + LINES_PER_PAGE).join('\n');
  }, [lines, page, textContent]);

  const matchLabel = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return '';
    const lower = textContent.toLowerCase();
    let count = 0;
    let idx = lower.indexOf(q);
    while (idx !== -1) {
      count++;
      if (count >= 2000) return '2000+';
      idx = lower.indexOf(q, idx + q.length);
    }
    return String(count);
  }, [textContent, searchTerm]);

  return (
    <div className="flex flex-col flex-1 h-full min-h-0 min-w-0 bg-background text-foreground overflow-hidden">
      {/* Quiet Search & Wrap Strip */}
      <div className="h-8 px-4 border-b border-border/50 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 text-[11px] text-muted-foreground font-mono tabular-nums min-w-0">
          <span className="whitespace-nowrap">{lines.length.toLocaleString()} lines</span>
          <span className="text-border">·</span>
          <span className="whitespace-nowrap">{textContent.length.toLocaleString()} chars</span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <div className="flex items-center h-6 bg-surface-subtle/60 px-2 rounded-md border border-border text-xs focus-within:border-primary/60 transition-colors">
            <Search className="w-3 h-3 text-muted-foreground mr-1.5 shrink-0" />
            <input
              type="text"
              placeholder="Find in text..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-transparent text-foreground placeholder:text-muted-foreground/70 focus:outline-none w-32 sm:w-40 text-[11px] font-mono"
            />
            {searchTerm && (
              <span className="text-[10px] font-mono tabular-nums text-muted-foreground ml-1">
                {matchLabel}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => setWordWrap(!wordWrap)}
            className={`h-6 px-2 rounded-md text-[11px] font-medium border transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap shrink-0 ${
              wordWrap
                ? 'bg-accent text-primary border-primary/25'
                : 'bg-background text-muted-foreground border-border hover:text-foreground'
            }`}
            title="Toggle Word Wrap"
          >
            <WrapText className="w-3 h-3" />
            <span className="hidden sm:inline">Wrap</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 min-h-0 min-w-0 overflow-auto bg-background p-4 sm:p-5">
        <pre
          className={`text-xs font-mono text-foreground leading-relaxed selection:bg-primary/20 ${
            wordWrap ? 'whitespace-pre-wrap break-words' : 'whitespace-pre'
          }`}
        >
          {visibleText}
        </pre>
      </div>

      {lines.length > LINES_PER_PAGE && (
        <div className="h-7 px-4 border-t border-border bg-card flex items-center justify-between text-[11px] text-muted-foreground font-mono tabular-nums shrink-0">
          <span>
            Lines {(page * LINES_PER_PAGE + 1).toLocaleString()}–{Math.min((page + 1) * LINES_PER_PAGE, lines.length).toLocaleString()} of {lines.length.toLocaleString()}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={page === 0}
              onClick={() => setPage(p => Math.max(0, p - 1))}
              className="px-2 py-0.5 rounded border border-border bg-surface-subtle text-foreground disabled:opacity-40 cursor-pointer"
            >
              Prev
            </button>
            <span>
              {page + 1} / {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages - 1}
              onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
              className="px-2 py-0.5 rounded border border-border bg-surface-subtle text-foreground disabled:opacity-40 cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
