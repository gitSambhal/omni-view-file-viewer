/**
 * @license Apache-2.0
 * Developer: Suhail Akhtar (https://suhail.top)
 * OmniView File Studio - File Info & Metadata Inspector Drawer (Cmd/Ctrl+I)
 */

import React, { useEffect, useMemo, useState } from 'react';
import { X, Copy, Check, FileCode, HardDrive, Calendar, Cpu, Image as ImageIcon, Shield } from 'lucide-react';
import { TabFile } from '../types/file';
import { formatFileSize } from '../services/fileDetector';
import { Kbd } from './ui/kbd';
import { ScrollArea } from './ui/scroll-area';

interface MetadataDrawerProps {
  tab: TabFile | null;
  isOpen: boolean;
  onClose: () => void;
}

interface ImageExtraInfo {
  width: number;
  height: number;
  aspectRatio: string;
}

function detectEncoding(buffer?: ArrayBuffer, textContent?: string): string {
  if (buffer && buffer.byteLength > 0) {
    const bytes = new Uint8Array(buffer.slice(0, Math.min(buffer.byteLength, 4096)));
    if (bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
      return 'UTF-8 (BOM)';
    }
    if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xfe) {
      return 'UTF-16 LE';
    }
    if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) {
      return 'UTF-16 BE';
    }
    let hasHighBytes = false;
    let hasNull = false;
    for (let i = 0; i < bytes.length; i++) {
      if (bytes[i] === 0) {
        hasNull = true;
        break;
      }
      if (bytes[i] > 127) hasHighBytes = true;
    }
    if (hasNull) return 'Binary Octet Stream';
    return hasHighBytes ? 'UTF-8' : 'US-ASCII / UTF-8';
  }
  if (textContent !== undefined) {
    for (let i = 0; i < Math.min(textContent.length, 4096); i++) {
      if (textContent.charCodeAt(i) > 127) return 'UTF-8 (Unicode)';
    }
    return 'US-ASCII / UTF-8';
  }
  return 'Unknown';
}

function detectMagicSignature(buffer?: ArrayBuffer): string {
  if (!buffer || buffer.byteLength < 4) return 'None / Plain Stream';
  const b = new Uint8Array(buffer.slice(0, 16));
  const hex = Array.from(b.slice(0, 8))
    .map(v => v.toString(16).padStart(2, '0').toUpperCase())
    .join(' ');

  if (b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46) return 'PDF Document (%PDF)';
  if (b[0] === 0x50 && b[1] === 0x4b && b[2] === 0x03 && b[3] === 0x04) return 'PKZIP / OpenXML Container';
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return 'PNG Image (IHDR)';
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'JPEG / EXIF Stream';
  if (b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x38) return 'GIF89a / GIF87a';
  if (b[0] === 0x4d && b[1] === 0x5a) return 'DOS / Windows PE (MZ)';
  if (b[0] === 0x7f && b[1] === 0x45 && b[2] === 0x4c && b[3] === 0x46) return 'ELF Executable';
  if (b[0] === 0x00 && b[1] === 0x61 && b[2] === 0x73 && b[3] === 0x6d) return 'WebAssembly Module (WASM)';
  if (b[0] === 0x53 && b[1] === 0x51 && b[2] === 0x4c && b[3] === 0x69) return 'SQLite 3 Database';
  if (b[0] === 0x52 && b[1] === 0x61 && b[2] === 0x72 && b[3] === 0x21) return 'RAR Archive';
  if (b[0] === 0x37 && b[1] === 0x7a && b[2] === 0xbc && b[3] === 0xaf) return '7-Zip Archive';
  if (b[0] === 0x1f && b[1] === 0x8b) return 'GZIP Compressed Stream';

  return `0x${hex}`;
}

function computeAspectRatio(w: number, h: number): string {
  if (!w || !h) return '—';
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  const divisor = gcd(w, h);
  return `${Math.round(w / divisor)}:${Math.round(h / divisor)}`;
}

export const MetadataDrawer: React.FC<MetadataDrawerProps> = ({ tab, isOpen, onClose }) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [imageInfo, setImageInfo] = useState<ImageExtraInfo | null>(null);

  useEffect(() => {
    setImageInfo(null);
    if (!isOpen || !tab) return;
    if ((tab.activeReader || tab.category) !== 'image') return;
    const src = tab.objectUrl || tab.dataUrl;
    if (!src) return;

    let cancelled = false;
    const img = new window.Image();
    img.onload = () => {
      if (!cancelled) {
        setImageInfo({
          width: img.naturalWidth,
          height: img.naturalHeight,
          aspectRatio: computeAspectRatio(img.naturalWidth, img.naturalHeight)
        });
      }
    };
    img.src = src;
    return () => {
      cancelled = true;
    };
  }, [isOpen, tab]);

  const textStats = useMemo(() => {
    if (!tab?.textContent) return null;
    const lines = tab.textContent.split('\n').length;
    const chars = tab.textContent.length;
    const words = tab.textContent.trim() ? tab.textContent.trim().split(/\s+/).length : 0;
    return { lines, chars, words };
  }, [tab?.textContent]);

  const encoding = useMemo(
    () => (tab ? detectEncoding(tab.arrayBuffer, tab.textContent) : '—'),
    [tab]
  );

  const magicSignature = useMemo(
    () => (tab ? detectMagicSignature(tab.arrayBuffer) : '—'),
    [tab]
  );

  if (!isOpen) return null;

  const handleCopy = (label: string, val: string) => {
    navigator.clipboard.writeText(val).catch(() => {});
    setCopiedKey(label);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  const modifiedDate =
    tab?.lastModified && !isNaN(new Date(tab.lastModified).getTime())
      ? new Date(tab.lastModified)
      : null;

  const isDirectDisk = Boolean(tab?.fileRaw || tab?.fileHandle);

  return (
    <aside
      aria-label="File Metadata Inspector"
      className="w-72 shrink-0 h-full bg-card border-l border-border flex flex-col select-none z-20 text-card-foreground"
    >
      {/* Inspector Header */}
      <div className="h-11 px-3.5 border-b border-border flex items-center justify-between shrink-0 bg-surface-subtle">
        <div className="flex items-center gap-2">
          <span className="font-display text-xs font-semibold tracking-tight text-foreground">
            Inspector
          </span>
          <Kbd>⌘I</Kbd>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="w-6 h-6 rounded-md flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
          title="Close Inspector (⌘I)"
          aria-label="Close Inspector"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {!tab ? (
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-xs text-muted-foreground">
          <FileCode className="w-6 h-6 mb-2 opacity-40" />
          <p>Select or open a file to inspect its technical metadata.</p>
        </div>
      ) : (
        <ScrollArea className="flex-1">
          <div className="p-3.5 space-y-5">
            {/* Identity Section */}
            <section className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground px-1">
                <FileCode className="w-3.5 h-3.5 text-muted-foreground" />
                <span>Identity</span>
              </div>
              <div className="border-y border-border divide-y divide-border/70 text-xs">
                <InfoRow
                  label="Name"
                  value={tab.name}
                  mono
                  copyable
                  copied={copiedKey === 'Name'}
                  onCopy={() => handleCopy('Name', tab.name)}
                />
                {tab.relativePath && tab.relativePath !== tab.name && (
                  <InfoRow
                    label="Path"
                    value={tab.relativePath}
                    mono
                    copyable
                    copied={copiedKey === 'Path'}
                    onCopy={() => handleCopy('Path', tab.relativePath || tab.name)}
                  />
                )}
                <InfoRow
                  label="MIME Type"
                  value={tab.type || 'application/octet-stream'}
                  mono
                  copyable
                  copied={copiedKey === 'MIME'}
                  onCopy={() => handleCopy('MIME', tab.type || 'application/octet-stream')}
                />
                <InfoRow
                  label="Extension"
                  value={tab.extension ? `.${tab.extension}` : 'None'}
                  mono
                />
                <InfoRow
                  label="Engine"
                  value={(tab.activeReader || tab.category).toUpperCase()}
                  mono
                />
              </div>
            </section>

            {/* Storage & Dates */}
            <section className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground px-1">
                <HardDrive className="w-3.5 h-3.5 text-muted-foreground" />
                <span>Size &amp; Timestamps</span>
              </div>
              <div className="border-y border-border divide-y divide-border/70 text-xs">
                <InfoRow
                  label="Formatted Size"
                  value={formatFileSize(tab.size)}
                  mono
                />
                <InfoRow
                  label="Exact Bytes"
                  value={`${tab.size.toLocaleString()} B`}
                  mono
                  copyable
                  copied={copiedKey === 'Bytes'}
                  onCopy={() => handleCopy('Bytes', String(tab.size))}
                />
                <InfoRow
                  label="Modified"
                  value={modifiedDate ? modifiedDate.toLocaleString() : '—'}
                  mono
                />
                {modifiedDate && (
                  <InfoRow
                    label="ISO-8601"
                    value={modifiedDate.toISOString()}
                    mono
                  />
                )}
              </div>
            </section>

            {/* Image Dimensions (if image) */}
            {imageInfo && (
              <section className="space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground px-1">
                  <ImageIcon className="w-3.5 h-3.5 text-muted-foreground" />
                  <span>Raster Geometry</span>
                </div>
                <div className="border-y border-border divide-y divide-border/70 text-xs">
                  <InfoRow
                    label="Dimensions"
                    value={`${imageInfo.width} × ${imageInfo.height} px`}
                    mono
                  />
                  <InfoRow
                    label="Megapixels"
                    value={`${((imageInfo.width * imageInfo.height) / 1_000_000).toFixed(2)} MP`}
                    mono
                  />
                  <InfoRow
                    label="Aspect Ratio"
                    value={imageInfo.aspectRatio}
                    mono
                  />
                </div>
              </section>
            )}

            {/* Encoding & Stream Inspection */}
            <section className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground px-1">
                <Cpu className="w-3.5 h-3.5 text-muted-foreground" />
                <span>Encoding &amp; Stream</span>
              </div>
              <div className="border-y border-border divide-y divide-border/70 text-xs">
                <InfoRow label="Encoding" value={encoding} mono />
                <InfoRow label="Signature" value={magicSignature} mono />
                {textStats && (
                  <>
                    <InfoRow label="Lines" value={textStats.lines.toLocaleString()} mono />
                    <InfoRow label="Words" value={textStats.words.toLocaleString()} mono />
                    <InfoRow label="Characters" value={textStats.chars.toLocaleString()} mono />
                  </>
                )}
              </div>
            </section>

            {/* Sync / Source */}
            <section className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground px-1">
                <Shield className="w-3.5 h-3.5 text-muted-foreground" />
                <span>Workspace Origin</span>
              </div>
              <div className="border-y border-border divide-y divide-border/70 text-xs">
                <InfoRow
                  label="Read Source"
                  value={isDirectDisk ? 'Direct Disk Stream' : 'Local Browser'}
                  mono
                />
                <InfoRow
                  label="Live Disk Sync"
                  value={tab.liveSyncActive ? 'Active' : 'Inactive'}
                  mono
                />
                {tab.sourceUrl && (
                  <InfoRow
                    label="Remote URL"
                    value={tab.sourceUrl}
                    mono
                    copyable
                    copied={copiedKey === 'URL'}
                    onCopy={() => handleCopy('URL', tab.sourceUrl || '')}
                  />
                )}
              </div>
            </section>
          </div>
        </ScrollArea>
      )}
    </aside>
  );
};

interface InfoRowProps {
  label: string;
  value: string;
  mono?: boolean;
  copyable?: boolean;
  copied?: boolean;
  onCopy?: () => void;
}

const InfoRow: React.FC<InfoRowProps> = ({ label, value, mono, copyable, copied, onCopy }) => (
  <div className="px-2.5 py-1.5 flex items-start justify-between gap-2 group">
    <span className="text-[11px] text-muted-foreground shrink-0 pt-0.5">{label}</span>
    <div className="flex items-center gap-1 min-w-0 justify-end">
      <span
        title={value}
        className={`text-[11px] text-foreground text-right break-all line-clamp-2 select-text ${
          mono ? 'font-mono tabular-nums' : ''
        }`}
      >
        {value}
      </span>
      {copyable && onCopy && (
        <button
          type="button"
          onClick={onCopy}
          className="opacity-0 group-hover:opacity-100 focus:opacity-100 p-0.5 rounded text-muted-foreground hover:text-foreground transition-opacity cursor-pointer shrink-0"
          title={`Copy ${label}`}
        >
          {copied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
        </button>
      )}
    </div>
  </div>
);
