/**
 * @license Apache-2.0
 * Developer: Suhail Akhtar (https://suhail.top)
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  HardDrive,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  RefreshCw,
  Search,
  Binary,
  X,
  Loader2
} from 'lucide-react';
import { TabFile } from '../types/file';
import { formatFileSize } from '../services/fileDetector';
import { parseOffsetInput, searchDiskText, getFreshDiskFile } from '../services/diskReader';

interface DiskStreamBarProps {
  tab: TabFile;
  onSeekOffset: (tabId: string, offset: number, windowBytes?: number) => Promise<void> | void;
  onRefreshFromDisk: (tabId: string) => Promise<void> | void;
  onToggleHexView: (tabId: string) => void;
  onLoadFullFile?: (tabId: string) => void;
  onNotify?: (type: 'info' | 'success' | 'warning' | 'error', title: string, message: string) => void;
}

const WINDOW_OPTIONS = [
  { label: '512 KB', bytes: 512 * 1024 },
  { label: '1 MB', bytes: 1024 * 1024 },
  { label: '2 MB', bytes: 2 * 1024 * 1024 },
  { label: '4 MB', bytes: 4 * 1024 * 1024 }
];

export const DiskStreamBar: React.FC<DiskStreamBarProps> = ({
  tab,
  onSeekOffset,
  onRefreshFromDisk,
  onToggleHexView,
  onLoadFullFile,
  onNotify
}) => {
  const totalSize = tab.size || tab.fileRaw?.size || 0;
  const windowBytes = tab.diskStreamWindowBytes || 2 * 1024 * 1024;
  const startOffset = tab.diskStreamOffset || 0;
  const endOffset = tab.diskStreamEndOffset ?? Math.min(totalSize, startOffset + windowBytes);

  const [jumpInput, setJumpInput] = useState<string>('');
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searching, setSearching] = useState<boolean>(false);
  const [searchProgress, setSearchProgress] = useState<number>(0);
  const [lastMatchOffset, setLastMatchOffset] = useState<number | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, [tab.id]);

  const progressRatio = totalSize > 0 ? Math.min(1000, Math.round((startOffset / Math.max(1, totalSize - windowBytes)) * 1000)) : 0;
  const pctDisplay = totalSize > 0 ? Math.min(100, (endOffset / totalSize) * 100).toFixed(1) : '100.0';

  const handleJumpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const target = parseOffsetInput(jumpInput, totalSize);
    if (target === null) {
      onNotify?.('warning', 'Invalid Offset', 'Try values like 50%, 250MB, 1.5GB, or 0x100000.');
      return;
    }
    onSeekOffset(tab.id, target, windowBytes);
    setJumpInput('');
  };

  const handleSearchOnDisk = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;

    const freshFile = await getFreshDiskFile(tab);
    if (!freshFile) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const searchFrom =
      lastMatchOffset !== null && lastMatchOffset >= startOffset && lastMatchOffset < endOffset
        ? lastMatchOffset + 1
        : startOffset;

    setSearching(true);
    setSearchProgress(0);
    try {
      const hit = await searchDiskText(freshFile, q, {
        startOffset: searchFrom,
        onProgress: setSearchProgress,
        signal: controller.signal
      });
      if (hit) {
        setLastMatchOffset(hit.matchOffset);
        await onSeekOffset(tab.id, Math.max(0, hit.matchOffset - 256), windowBytes);
      } else {
        setLastMatchOffset(null);
        onNotify?.('info', 'End of File Reached', `No further matches for "${q}" after ${formatFileSize(searchFrom)}. Click Find again to search from 0 B.`);
      }
    } catch (err: any) {
      if (err?.name !== 'AbortError') {
        onNotify?.('error', 'Disk Search Failed', err?.message || 'Could not scan file on disk.');
      }
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="min-h-9 px-3 py-1.5 bg-surface-subtle border-b border-border flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground shrink-0">
      {/* Left: Direct Disk Status & Exact Byte Range */}
      <div className="flex items-center gap-2 min-w-0 font-mono tabular-nums">
        <span className="inline-flex items-center gap-1.5 text-foreground font-sans font-medium shrink-0">
          <HardDrive className="w-3.5 h-3.5 text-primary shrink-0" />
          <span>Direct Disk</span>
        </span>
        <span className="text-border" aria-hidden="true">·</span>
        <span className="truncate">
          <strong className="text-foreground font-medium">{formatFileSize(startOffset)}</strong>
          {' – '}
          <strong className="text-foreground font-medium">{formatFileSize(endOffset)}</strong>
          {' of '}
          <strong className="text-foreground font-medium">{formatFileSize(totalSize)}</strong>
          <span className="ml-1.5 text-muted-foreground">({pctDisplay}%)</span>
        </span>
      </div>

      {/* Center: Scrubber + Paging Controls */}
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          disabled={startOffset <= 0}
          onClick={() => onSeekOffset(tab.id, 0, windowBytes)}
          className="h-6 px-2 rounded-md border border-border bg-card hover:bg-muted text-foreground disabled:opacity-40 cursor-pointer flex items-center gap-0.5 whitespace-nowrap"
          title="Jump to Start (0 B)"
        >
          <ChevronsLeft className="w-3 h-3" />
          <span className="hidden xl:inline">Start</span>
        </button>
        <button
          type="button"
          disabled={startOffset <= 0}
          onClick={() => onSeekOffset(tab.id, Math.max(0, startOffset - windowBytes), windowBytes)}
          className="h-6 px-2 rounded-md border border-border bg-card hover:bg-muted text-foreground disabled:opacity-40 cursor-pointer flex items-center gap-0.5 whitespace-nowrap"
          title="Previous Disk Window"
        >
          <ChevronLeft className="w-3 h-3" />
          <span>Prev</span>
        </button>

        <input
          type="range"
          aria-label="Seek disk byte position"
          min={0}
          max={1000}
          value={progressRatio}
          onChange={e => {
            const ratio = Number(e.target.value) / 1000;
            const maxStart = Math.max(0, totalSize - windowBytes);
            onSeekOffset(tab.id, Math.floor(ratio * maxStart), windowBytes);
          }}
          className="w-20 sm:w-28 accent-primary cursor-pointer h-1.5"
          title="Scrub anywhere across the file on disk"
        />

        <button
          type="button"
          disabled={endOffset >= totalSize}
          onClick={() => onSeekOffset(tab.id, Math.min(Math.max(0, totalSize - 1), endOffset), windowBytes)}
          className="h-6 px-2 rounded-md border border-border bg-card hover:bg-muted text-foreground disabled:opacity-40 cursor-pointer flex items-center gap-0.5 whitespace-nowrap"
          title="Next Disk Window"
        >
          <span>Next</span>
          <ChevronRight className="w-3 h-3" />
        </button>
        <button
          type="button"
          disabled={endOffset >= totalSize}
          onClick={() => onSeekOffset(tab.id, Math.max(0, totalSize - windowBytes), windowBytes)}
          className="h-6 px-2 rounded-md border border-border bg-card hover:bg-muted text-foreground disabled:opacity-40 cursor-pointer flex items-center gap-0.5 whitespace-nowrap"
          title="Jump to End / Tail of file on disk"
        >
          <span className="hidden xl:inline">Tail</span>
          <ChevronsRight className="w-3 h-3" />
        </button>
      </div>

      {/* Right: Window Size, Jump Offset, Streaming Search, Refresh, Load Full / Hex */}
      <div className="flex items-center gap-1.5 flex-wrap">
        <select
          aria-label="Disk stream window size"
          value={windowBytes}
          onChange={e => onSeekOffset(tab.id, startOffset, Number(e.target.value))}
          className="h-6 px-1.5 rounded-md border border-border bg-card text-foreground font-mono text-[10.5px] cursor-pointer focus:outline-none focus:border-primary"
          title="Bytes per disk slice"
        >
          {WINDOW_OPTIONS.map(opt => (
            <option key={opt.bytes} value={opt.bytes}>
              {opt.label}
            </option>
          ))}
        </select>

        <form onSubmit={handleJumpSubmit} className="hidden md:flex items-center">
          <input
            type="text"
            value={jumpInput}
            onChange={e => setJumpInput(e.target.value)}
            placeholder="50% / 1.5GB"
            className="h-6 w-24 px-2 rounded-md border border-border bg-card text-foreground placeholder:text-muted-foreground/60 font-mono text-[10.5px] focus:outline-none focus:border-primary"
            title="Jump to byte offset (e.g. 50%, 250MB, 1.5GB, 0x100000) and press Enter"
          />
        </form>

        {searchOpen ? (
          <form onSubmit={handleSearchOnDisk} className="flex items-center gap-1.5 bg-card border border-border rounded-md px-2 h-6">
            {searching ? (
              <Loader2 className="w-3 h-3 text-primary animate-spin shrink-0" />
            ) : (
              <Search className="w-3 h-3 text-muted-foreground shrink-0" />
            )}
            <input
              type="text"
              value={searchQuery}
              onChange={e => {
                setSearchQuery(e.target.value);
                setLastMatchOffset(null);
              }}
              placeholder="Scan disk..."
              className="w-24 sm:w-32 bg-transparent text-foreground font-mono text-[10.5px] focus:outline-none"
              autoFocus
            />
            {searching ? (
              <button
                type="button"
                onClick={() => abortRef.current?.abort()}
                className="text-[10px] font-mono text-amber-500 hover:underline cursor-pointer px-1 whitespace-nowrap"
              >
                {searchProgress}% Stop
              </button>
            ) : (
              <button type="submit" className="text-[10.5px] font-medium text-primary hover:underline cursor-pointer px-0.5 whitespace-nowrap">
                Find
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                abortRef.current?.abort();
                setSearchOpen(false);
              }}
              className="text-muted-foreground hover:text-foreground cursor-pointer"
              title="Close disk search"
              aria-label="Close disk search"
            >
              <X className="w-3 h-3" />
            </button>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="h-6 px-2 rounded-md border border-border bg-card hover:bg-muted text-foreground cursor-pointer flex items-center gap-1 whitespace-nowrap"
            title="Stream-search entire file directly from disk"
          >
            <Search className="w-3 h-3" />
            <span className="hidden sm:inline">Scan Disk</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => onRefreshFromDisk(tab.id)}
          className="h-6 w-6 rounded-md border border-border bg-card hover:bg-muted text-foreground cursor-pointer flex items-center justify-center"
          title="Re-read latest bytes from disk"
          aria-label="Re-read latest bytes from disk"
        >
          <RefreshCw className="w-3 h-3" />
        </button>

        {onLoadFullFile && !tab.bypassSizeLimit && totalSize <= 500 * 1024 * 1024 && (
          <button
            type="button"
            onClick={() => onLoadFullFile(tab.id)}
            className="h-6 px-2 rounded-md border border-amber-500/30 bg-amber-500/5 hover:bg-amber-500/15 text-amber-600 dark:text-amber-400 font-medium cursor-pointer whitespace-nowrap"
            title="Buffer entire file in RAM (for full-file formatting or SQL/JSON tree)"
          >
            Load Full
          </button>
        )}

        <button
          type="button"
          onClick={() => onToggleHexView(tab.id)}
          className="h-6 px-2 rounded-md border border-primary/30 bg-accent hover:bg-primary/15 text-primary font-medium cursor-pointer flex items-center gap-1 whitespace-nowrap"
          title="Inspect exact raw bytes on disk in Hex viewer"
        >
          <Binary className="w-3 h-3" />
          <span className="hidden sm:inline">Hex</span>
        </button>
      </div>
    </div>
  );
};
