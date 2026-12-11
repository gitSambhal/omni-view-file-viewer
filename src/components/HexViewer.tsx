/**
 * @license Apache-2.0
 * Developer: Suhail Akhtar (https://suhail.top)
 */

import React, { useState, useMemo, useEffect } from 'react';
import { Search, Download, Binary } from 'lucide-react';
import { formatFileSize } from '../services/fileDetector';

interface HexViewerProps {
  arrayBuffer?: ArrayBuffer;
  textContent?: string;
  fileRaw?: File;
  filename: string;
}

export const HexViewer: React.FC<HexViewerProps> = ({ arrayBuffer, textContent, fileRaw, filename }) => {
  const [pageSize, setPageSize] = useState<number>(256);
  const [currentPage, setCurrentPage] = useState<number>(0);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [offsetInput, setOffsetInput] = useState<string>('');
  const [selectedByteIndex, setSelectedByteIndex] = useState<number | null>(null);
  const [slicedPageBytes, setSlicedPageBytes] = useState<Uint8Array>(new Uint8Array(0));
  const [isReadingSlice, setIsReadingSlice] = useState<boolean>(false);

  // Lazy byte view for non-File buffers (samples, pasted text, extracted entries)
  const inMemoryBytes = useMemo(() => {
    if (fileRaw) return null; // Streamed on demand per page via File.slice()
    if (arrayBuffer) {
      return new Uint8Array(arrayBuffer);
    }
    if (textContent) {
      return new TextEncoder().encode(textContent);
    }
    return new Uint8Array(0);
  }, [fileRaw, arrayBuffer, textContent]);

  const totalBytes = fileRaw ? fileRaw.size : inMemoryBytes?.length || 0;
  const totalPages = Math.max(1, Math.ceil(totalBytes / pageSize));

  // Reset to page 0 when file changes
  useEffect(() => {
    setCurrentPage(0);
    setSelectedByteIndex(null);
  }, [fileRaw, arrayBuffer, filename]);

  // Read ONLY the active page slice when backed by a native File (handles multi-GB files in <2ms)
  useEffect(() => {
    if (!fileRaw) return;
    let cancelled = false;
    const start = currentPage * pageSize;
    const end = Math.min(start + pageSize, fileRaw.size);
    if (start >= end) {
      setSlicedPageBytes(new Uint8Array(0));
      return;
    }

    setIsReadingSlice(true);
    fileRaw
      .slice(start, end)
      .arrayBuffer()
      .then(buf => {
        if (!cancelled) {
          setSlicedPageBytes(new Uint8Array(buf));
          setIsReadingSlice(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setSlicedPageBytes(new Uint8Array(0));
          setIsReadingSlice(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [fileRaw, currentPage, pageSize]);

  const currentBytes = useMemo(() => {
    if (fileRaw) return slicedPageBytes;
    if (!inMemoryBytes) return new Uint8Array(0);
    const start = currentPage * pageSize;
    const end = Math.min(start + pageSize, inMemoryBytes.length);
    return inMemoryBytes.slice(start, end);
  }, [fileRaw, slicedPageBytes, inMemoryBytes, currentPage, pageSize]);

  const rows = useMemo(() => {
    const r: { offset: number; hex: string[]; ascii: string[] }[] = [];
    const baseOffset = currentPage * pageSize;

    for (let i = 0; i < currentBytes.length; i += 16) {
      const slice = currentBytes.slice(i, i + 16);
      const hex: string[] = [];
      const ascii: string[] = [];

      slice.forEach(byte => {
        hex.push(byte.toString(16).padStart(2, '0').toUpperCase());
        ascii.push(byte >= 32 && byte <= 126 ? String.fromCharCode(byte) : '.');
      });

      r.push({
        offset: baseOffset + i,
        hex,
        ascii
      });
    }

    return r;
  }, [currentBytes, currentPage, pageSize]);

  const selectedLocalIdx =
    selectedByteIndex !== null ? selectedByteIndex - currentPage * pageSize : -1;
  const selectedByteVal =
    selectedLocalIdx >= 0 && selectedLocalIdx < currentBytes.length
      ? currentBytes[selectedLocalIdx]
      : undefined;

  const handleJumpOffset = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = offsetInput.trim();
    if (!raw || totalBytes === 0) return;
    const parsed = raw.toLowerCase().startsWith('0x') ? parseInt(raw, 16) : parseInt(raw, 10);
    if (isNaN(parsed) || parsed < 0) return;
    const clamped = Math.min(parsed, Math.max(0, totalBytes - 1));
    setCurrentPage(Math.floor(clamped / pageSize));
    setSelectedByteIndex(clamped);
  };

  const handleExportHex = async () => {
    const baseOffset = currentPage * pageSize;
    const exportLen = Math.min(totalBytes - baseOffset, 4096);
    let sampleSlice: Uint8Array;

    if (fileRaw) {
      const buf = await fileRaw.slice(baseOffset, baseOffset + exportLen).arrayBuffer();
      sampleSlice = new Uint8Array(buf);
    } else {
      sampleSlice = (inMemoryBytes || new Uint8Array(0)).slice(baseOffset, baseOffset + exportLen);
    }

    let output = `Hex Dump of ${filename} (${totalBytes.toLocaleString()} bytes, starting at 0x${baseOffset.toString(16).toUpperCase()})\n`;
    output += `Offset   00 01 02 03 04 05 06 07  08 09 0A 0B 0C 0D 0E 0F  |ASCII|\n`;
    output += `-------------------------------------------------------------------\n`;

    for (let i = 0; i < sampleSlice.length; i += 16) {
      const slice = sampleSlice.slice(i, i + 16);
      const hex = Array.from(slice).map(b => b.toString(16).padStart(2, '0').toUpperCase());
      while (hex.length < 16) hex.push('  ');
      const ascii = Array.from(slice).map(b => (b >= 32 && b <= 126 ? String.fromCharCode(b) : '.')).join('');
      const offsetHex = (baseOffset + i).toString(16).padStart(8, '0').toUpperCase();
      output += `${offsetHex}  ${hex.slice(0, 8).join(' ')}  ${hex.slice(8, 16).join(' ')}  |${ascii}|\n`;
    }

    const blob = new Blob([output], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename}.hex.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col flex-1 h-full min-h-0 min-w-0 bg-background text-foreground font-mono text-xs overflow-hidden select-text">
      {/* Slim Hex Sub-bar */}
      <div className="flex flex-wrap items-center justify-between px-3 py-1.5 bg-card border-b border-border gap-2 shrink-0">
        <div className="flex items-center gap-2 text-xs text-muted-foreground font-sans">
          <span className="font-medium text-foreground flex items-center gap-1.5">
            <Binary className="w-3.5 h-3.5 text-primary" />
            <span>{fileRaw ? 'Direct Slice Stream' : 'Hex Stream'}</span>
          </span>
          <span className="text-border">·</span>
          <span className="font-mono tabular-nums text-foreground">
            {formatFileSize(totalBytes)}
          </span>
          <span className="hidden sm:inline font-mono tabular-nums text-muted-foreground">
            ({totalBytes.toLocaleString()} B)
          </span>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <form onSubmit={handleJumpOffset} className="flex items-center bg-surface-subtle px-2 h-7 rounded-md border border-border text-xs gap-1">
            <span className="text-[10px] text-muted-foreground font-sans">Offset</span>
            <input
              type="text"
              placeholder="0x0 / dec"
              value={offsetInput}
              onChange={e => setOffsetInput(e.target.value)}
              className="bg-transparent text-foreground placeholder:text-muted-foreground/70 focus:outline-none w-20 text-xs font-mono"
            />
          </form>

          <div className="flex items-center bg-surface-subtle px-2 h-7 rounded-md border border-border text-xs gap-1.5">
            <Search className="w-3 h-3 text-muted-foreground shrink-0" />
            <input
              type="text"
              placeholder="Highlight page..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="bg-transparent text-foreground placeholder:text-muted-foreground/70 focus:outline-none w-24 md:w-32 text-xs"
            />
          </div>

          <select
            value={pageSize}
            onChange={e => {
              setPageSize(Number(e.target.value));
              setCurrentPage(0);
            }}
            className="h-7 bg-surface-subtle border border-border text-foreground text-xs px-2 rounded-md font-mono tabular-nums focus:outline-none cursor-pointer"
          >
            <option value={256}>256 B / page</option>
            <option value={512}>512 B / page</option>
            <option value={1024}>1 KB / page</option>
            <option value={4096}>4 KB / page</option>
          </select>

          <button
            type="button"
            onClick={handleExportHex}
            className="flex items-center gap-1.5 h-7 bg-secondary hover:bg-muted text-foreground px-2.5 rounded-md border border-border text-xs font-sans font-medium transition-colors cursor-pointer"
            title="Export up to 4 KB Hex Dump from current offset"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* Hex Grid Content */}
      <div className="flex-1 min-h-0 min-w-0 overflow-auto p-3 sm:p-4 space-y-0.5 tabular-nums relative">
        <div className="grid grid-cols-[90px_1fr_180px] gap-4 font-semibold border-b border-border pb-1.5 text-[11px] text-muted-foreground sticky top-0 bg-background z-10">
          <div>OFFSET</div>
          <div className="grid grid-cols-16 gap-1 text-center">
            {['00','01','02','03','04','05','06','07','08','09','0A','0B','0C','0D','0E','0F'].map((h, i) => (
              <span key={i} className={i === 8 ? 'pl-1 border-l border-border' : ''}>{h}</span>
            ))}
          </div>
          <div>ASCII</div>
        </div>

        {isReadingSlice && rows.length === 0 ? (
          <div className="py-12 text-center text-muted-foreground text-xs font-sans">
            Reading byte slice...
          </div>
        ) : (
          rows.map((row) => (
            <div key={row.offset} className="grid grid-cols-[90px_1fr_180px] gap-4 items-center py-0.5 hover:bg-muted/50 rounded px-1 transition-colors">
              <div className="text-primary text-xs font-mono">
                {row.offset.toString(16).padStart(8, '0').toUpperCase()}
              </div>

              <div className="grid grid-cols-16 gap-1 text-center text-xs">
                {row.hex.map((h, i) => {
                  const byteIdx = row.offset + i;
                  const isSelected = selectedByteIndex === byteIdx;
                  const isMatch = searchTerm && (h.toLowerCase().includes(searchTerm.toLowerCase()) || row.ascii[i]?.toLowerCase().includes(searchTerm.toLowerCase()));

                  return (
                    <span
                      key={i}
                      onClick={() => setSelectedByteIndex(byteIdx)}
                      className={`cursor-pointer rounded px-0.5 transition-colors ${
                        i === 8 ? 'border-l border-border pl-1' : ''
                      } ${
                        isSelected
                          ? 'bg-primary text-primary-foreground font-semibold'
                          : isMatch
                          ? 'bg-amber-500/25 text-amber-600 dark:text-amber-300 font-semibold ring-1 ring-amber-500/50'
                          : h === '00'
                          ? 'text-muted-foreground/45'
                          : 'text-foreground hover:bg-muted'
                      }`}
                    >
                      {h}
                    </span>
                  );
                })}
                {Array.from({ length: 16 - row.hex.length }).map((_, idx) => (
                  <span key={idx} className="text-muted-foreground/30">..</span>
                ))}
              </div>

              <div className="text-xs text-emerald-600 dark:text-emerald-400 font-mono tracking-wider bg-surface-subtle/60 px-2 py-0.5 rounded border border-border/60 truncate">
                {row.ascii.map((char, i) => {
                  const byteIdx = row.offset + i;
                  const isSelected = selectedByteIndex === byteIdx;
                  return (
                    <span
                      key={i}
                      onClick={() => setSelectedByteIndex(byteIdx)}
                      className={`cursor-pointer ${
                        isSelected ? 'bg-primary text-primary-foreground font-semibold px-0.5 rounded' : char === '.' ? 'text-muted-foreground/40' : ''
                      }`}
                    >
                      {char}
                    </span>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Pagination & Selected Byte Telemetry */}
      <div className="flex items-center justify-between px-3 py-1.5 bg-card border-t border-border text-xs text-muted-foreground shrink-0 font-sans">
        <div className="font-mono tabular-nums truncate">
          {selectedByteIndex !== null && selectedByteVal !== undefined ? (
            <span className="text-foreground">
              Offset <strong>0x{selectedByteIndex.toString(16).toUpperCase()}</strong> ({selectedByteIndex.toLocaleString()}) · Dec <strong>{selectedByteVal}</strong> · Hex <strong>0x{selectedByteVal.toString(16).padStart(2, '0').toUpperCase()}</strong>
            </span>
          ) : (
            <span>Click any byte cell to inspect offset &amp; decimal value</span>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            disabled={currentPage === 0}
            onClick={() => setCurrentPage(p => Math.max(0, p - 1))}
            className="px-2 py-0.5 bg-secondary hover:bg-muted disabled:opacity-40 rounded border border-border text-foreground cursor-pointer transition-colors"
          >
            Prev
          </button>
          <span className="font-mono tabular-nums px-1">
            <strong className="text-foreground">{(currentPage + 1).toLocaleString()}</strong> / {totalPages.toLocaleString()}
          </span>
          <button
            type="button"
            disabled={currentPage >= totalPages - 1}
            onClick={() => setCurrentPage(p => Math.min(totalPages - 1, p + 1))}
            className="px-2 py-0.5 bg-secondary hover:bg-muted disabled:opacity-40 rounded border border-border text-foreground cursor-pointer transition-colors"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};
