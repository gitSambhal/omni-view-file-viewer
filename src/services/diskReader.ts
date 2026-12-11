/**
 * @license Apache-2.0
 * Developer: Suhail Akhtar (https://suhail.top)
 * Direct-from-Disk Streaming Reader & Multi-GB Text Search Engine (File.slice + FileSystemFileHandle)
 */

export interface DiskTextWindowResult {
  text: string;
  startOffset: number;
  endOffset: number;
  isPartial: boolean;
  totalSize: number;
}

export interface ReadDiskTextOptions {
  alignLines?: boolean;
  prependFirstLineHeader?: boolean;
}

export interface SearchDiskOptions {
  startOffset?: number;
  caseSensitive?: boolean;
  onProgress?: (percent: number) => void;
  signal?: AbortSignal;
}

/**
 * Resolves the freshest File handle from disk (re-querying FileSystemFileHandle when available
 * so growing log files or external edits reflect live bytes on disk).
 */
export async function getFreshDiskFile(source: {
  fileRaw?: File;
  fileHandle?: FileSystemFileHandle;
}): Promise<File | undefined> {
  if (source.fileHandle) {
    try {
      return await source.fileHandle.getFile();
    } catch {
      // Fallback to existing File reference if permission prompt wasn't granted in current context
    }
  }
  return source.fileRaw;
}

/**
 * Reads a bounded UTF-8 byte window directly from disk via File.slice() without loading the full file into RAM.
 * Cleanly aligns UTF-8 multi-byte character and newline boundaries.
 */
export async function readDiskTextWindow(
  file: File,
  requestedOffset: number,
  windowBytes: number,
  options: ReadDiskTextOptions = {}
): Promise<DiskTextWindowResult> {
  const totalSize = file.size;
  if (totalSize === 0) {
    return { text: '', startOffset: 0, endOffset: 0, isPartial: false, totalSize: 0 };
  }

  const safeWindow = Math.max(64 * 1024, windowBytes);
  const clampedStart = Math.max(0, Math.min(requestedOffset, Math.max(0, totalSize - 1)));
  const rawEnd = Math.min(totalSize, clampedStart + safeWindow);

  const sliceBuf = await file.slice(clampedStart, rawEnd).arrayBuffer();
  const bytes = new Uint8Array(sliceBuf);

  let localStart = 0;
  if (clampedStart > 0) {
    // Advance past UTF-8 continuation bytes (10xxxxxx) up to 3 bytes
    while (localStart < bytes.length && localStart < 3 && (bytes[localStart] & 0xc0) === 0x80) {
      localStart++;
    }

    // Snap forward to the start of the next complete line if alignLines is enabled
    if (options.alignLines) {
      const scanCap = Math.min(bytes.length, 32 * 1024);
      let nlIdx = -1;
      for (let i = localStart; i < scanCap; i++) {
        if (bytes[i] === 0x0a) {
          nlIdx = i;
          break;
        }
      }
      if (nlIdx !== -1 && nlIdx + 1 < bytes.length) {
        localStart = nlIdx + 1;
      }
    }
  }

  let localEnd = bytes.length;
  if (rawEnd < totalSize && localEnd > localStart) {
    // Trim any incomplete trailing multi-byte UTF-8 sequence
    let back = localEnd - 1;
    let contCount = 0;
    while (back > localStart && (bytes[back] & 0xc0) === 0x80 && contCount < 3) {
      back--;
      contCount++;
    }
    if (back >= localStart) {
      const lead = bytes[back];
      let expectedLen = 1;
      if ((lead & 0xe0) === 0xc0) expectedLen = 2;
      else if ((lead & 0xf0) === 0xe0) expectedLen = 3;
      else if ((lead & 0xf8) === 0xf0) expectedLen = 4;
      if (localEnd - back < expectedLen) {
        localEnd = back;
      }
    }

    // Trim trailing partial line when alignLines is active and another newline exists
    if (options.alignLines && localEnd > localStart) {
      const minKeep = Math.min(localEnd, localStart + Math.floor((localEnd - localStart) * 0.5));
      for (let i = localEnd - 1; i >= minKeep; i--) {
        if (bytes[i] === 0x0a) {
          localEnd = i + 1;
          break;
        }
      }
    }
  }

  const decoder = new TextDecoder('utf-8', { fatal: false });
  let text = decoder.decode(bytes.subarray(localStart, localEnd));

  const actualStart = clampedStart + localStart;
  const actualEnd = clampedStart + localEnd;
  const isPartial = actualStart > 0 || actualEnd < totalSize;

  // Preserve CSV/TSV column headers when streaming past byte 0
  if (options.prependFirstLineHeader && actualStart > 0) {
    try {
      const headBuf = await file.slice(0, Math.min(totalSize, 16 * 1024)).arrayBuffer();
      const headText = decoder.decode(new Uint8Array(headBuf));
      const firstNl = headText.indexOf('\n');
      if (firstNl > 0) {
        const headerLine = headText.slice(0, firstNl).replace(/\r$/, '');
        if (headerLine.trim().length > 0) {
          text = `${headerLine}\n${text}`;
        }
      }
    } catch {
      // Ignore header prepend failure cleanly
    }
  }

  return {
    text,
    startOffset: actualStart,
    endOffset: actualEnd,
    isPartial,
    totalSize
  };
}

/**
 * Streams through an entire local File in 4 MB chunks via File.slice() to locate a text query
 * without loading multi-GB files into RAM.
 */
export async function searchDiskText(
  file: File,
  query: string,
  options: SearchDiskOptions = {}
): Promise<{ matchOffset: number } | null> {
  const trimmed = query;
  if (!trimmed || file.size === 0) return null;

  const CHUNK_SIZE = 4 * 1024 * 1024;
  const OVERLAP = Math.max(256, trimmed.length * 4);
  const caseSensitive = Boolean(options.caseSensitive);
  const needle = caseSensitive ? trimmed : trimmed.toLowerCase();
  const decoder = new TextDecoder('utf-8', { fatal: false });
  const encoder = new TextEncoder();

  let offset = Math.max(0, Math.min(options.startOffset ?? 0, file.size));
  const total = file.size;

  while (offset < total) {
    if (options.signal?.aborted) {
      throw new DOMException('Disk search aborted', 'AbortError');
    }

    const end = Math.min(total, offset + CHUNK_SIZE);
    const buf = await file.slice(offset, end).arrayBuffer();
    const rawText = decoder.decode(new Uint8Array(buf));
    const haystack = caseSensitive ? rawText : rawText.toLowerCase();
    const hitIdx = haystack.indexOf(needle);

    if (hitIdx !== -1) {
      const prefixBytes = encoder.encode(rawText.slice(0, hitIdx)).byteLength;
      return { matchOffset: Math.min(total - 1, offset + prefixBytes) };
    }

    if (options.onProgress) {
      options.onProgress(Math.min(100, Math.round((end / total) * 100)));
    }

    if (end >= total) break;
    offset = Math.max(offset + 1, end - OVERLAP);

    // Yield to browser UI thread for responsive cancel/progress rendering
    await new Promise(resolve => setTimeout(resolve, 0));
  }

  return null;
}

/**
 * Parses human-friendly offset strings: "50%", "1.5GB", "250MB", "512KB", "0x100000", or plain byte integers.
 */
export function parseOffsetInput(raw: string, totalSize: number): number | null {
  const cleaned = raw.trim().toLowerCase();
  if (!cleaned || totalSize <= 0) return null;

  if (cleaned.endsWith('%')) {
    const pct = parseFloat(cleaned.slice(0, -1));
    if (isNaN(pct)) return null;
    const clampedPct = Math.max(0, Math.min(100, pct));
    return Math.floor((clampedPct / 100) * Math.max(0, totalSize - 1));
  }

  if (cleaned.startsWith('0x')) {
    const hex = parseInt(cleaned, 16);
    if (isNaN(hex) || hex < 0) return null;
    return Math.min(hex, Math.max(0, totalSize - 1));
  }

  const unitMatch = cleaned.match(/^([\d.]+)\s*(b|kb|k|mb|m|gb|g|tb|t)?$/);
  if (!unitMatch) return null;
  const val = parseFloat(unitMatch[1]);
  if (isNaN(val) || val < 0) return null;

  const unit = unitMatch[2] || 'b';
  const mult =
    unit === 'tb' || unit === 't'
      ? 1024 ** 4
      : unit === 'gb' || unit === 'g'
      ? 1024 ** 3
      : unit === 'mb' || unit === 'm'
      ? 1024 ** 2
      : unit === 'kb' || unit === 'k'
      ? 1024
      : 1;

  return Math.min(Math.floor(val * mult), Math.max(0, totalSize - 1));
}
