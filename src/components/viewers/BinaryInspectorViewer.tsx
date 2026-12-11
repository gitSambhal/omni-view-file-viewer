/**
 * @license Apache-2.0
 * Developer: Suhail Akhtar (https://suhail.top)
 * Binary & Dynamic Link Library (DLL) Deep Inspector
 */

import React, { useState, useMemo, useEffect } from 'react';
import {
  Binary,
  Cpu,
  Layers,
  Search,
  Copy,
  Check,
  FileCode,
  Shield,
  Hash,
  Terminal,
  Activity,
  Filter,
  ExternalLink,
  Code,
  FolderTree,
  SlidersHorizontal,
  FileCheck
} from 'lucide-react';
import { HexViewer } from '../HexViewer';

interface BinaryInspectorViewerProps {
  arrayBuffer?: ArrayBuffer;
  fileRaw?: File;
  filename?: string;
}

interface SectionInfo {
  name: string;
  virtualSize: number;
  virtualAddress: number;
  rawSize: number;
  rawAddress: number;
  characteristics: string;
  entropy?: number;
  type: 'code' | 'data' | 'resource' | 'reloc' | 'unknown';
}

interface ExtractedString {
  text: string;
  offset: number;
  encoding: 'ascii' | 'utf16';
  category: 'api' | 'path' | 'url' | 'guid' | 'general';
}

interface BinaryAnalysis {
  format: string;
  architecture: string;
  fileType: string;
  subsystem?: string;
  magicHex: string;
  entryPoint?: number;
  imageBase?: string;
  timestamp?: string;
  sections: SectionInfo[];
  detectedFeatures: string[];
  extractedStrings: ExtractedString[];
  totalSize: number;
}

export const BinaryInspectorViewer: React.FC<BinaryInspectorViewerProps> = ({
  arrayBuffer,
  fileRaw,
  filename = 'binary.dll'
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'sections' | 'strings' | 'hex'>('overview');
  const [stringFilter, setStringFilter] = useState<'all' | 'api' | 'path' | 'url'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [minStrLength, setMinStrLength] = useState<number>(4);
  const [copiedOffset, setCopiedOffset] = useState<string | null>(null);
  const [slicedBuffer, setSlicedBuffer] = useState<ArrayBuffer | undefined>(undefined);

  useEffect(() => {
    if (arrayBuffer || !fileRaw) {
      setSlicedBuffer(undefined);
      return;
    }
    let cancelled = false;
    fileRaw
      .slice(0, Math.min(fileRaw.size, 4 * 1024 * 1024))
      .arrayBuffer()
      .then(buf => {
        if (!cancelled) setSlicedBuffer(buf);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [arrayBuffer, fileRaw]);

  const effectiveBuffer = arrayBuffer || slicedBuffer;

  // Parse Binary Data (PE, ELF, Mach-O, WASM, Java Class, Python PYC)
  const analysis: BinaryAnalysis = useMemo(() => {
    if (!effectiveBuffer || effectiveBuffer.byteLength === 0) {
      return {
        format: 'Empty / Unreadable',
        architecture: 'Unknown',
        fileType: 'Binary Data',
        magicHex: '0x00000000',
        sections: [],
        detectedFeatures: [],
        extractedStrings: [],
        totalSize: fileRaw ? fileRaw.size : 0
      };
    }

    const dataView = new DataView(effectiveBuffer);
    const bytes = new Uint8Array(effectiveBuffer);
    const byteLength = effectiveBuffer.byteLength;

    // Get First 4 Bytes safely
    const magic0 = byteLength > 0 ? bytes[0] : 0;
    const magic1 = byteLength > 1 ? bytes[1] : 0;
    const magic2 = byteLength > 2 ? bytes[2] : 0;
    const magic3 = byteLength > 3 ? bytes[3] : 0;
    const magicHex = `0x${Array.from(bytes.slice(0, Math.min(4, byteLength))).map(b => b.toString(16).padStart(2, '0').toUpperCase()).join('').padEnd(8, '0')}`;

    let format = 'Raw Binary / Firmware Stream';
    let architecture = 'Generic x86 / x64 / ARM';
    let fileType = 'Binary Container';
    let subsystem: string | undefined;
    let entryPoint: number | undefined;
    let imageBase: string | undefined;
    let timestamp: string | undefined;
    const sections: SectionInfo[] = [];
    const detectedFeatures: string[] = [];

    try {
      // 1. Windows PE (.dll, .exe, .sys, .ocx)
      if (magic0 === 0x4d && magic1 === 0x5a) {
        format = 'Portable Executable (PE)';
        fileType = filename.toLowerCase().endsWith('.dll') ? 'Dynamic Link Library (DLL)' : 'Windows Executable / PE';

        if (byteLength >= 0x40) {
          const peOffset = dataView.getUint32(0x3c, true);
          if (peOffset > 0 && peOffset + 24 <= byteLength && bytes[peOffset] === 0x50 && bytes[peOffset + 1] === 0x45) {
            const machine = dataView.getUint16(peOffset + 4, true);
            const numSections = dataView.getUint16(peOffset + 6, true);
            const timeDateStamp = dataView.getUint32(peOffset + 8, true);
            const characteristics = dataView.getUint16(peOffset + 22, true);

            if (machine === 0x8664) architecture = 'x64 (AMD64 / Intel 64-bit)';
            else if (machine === 0x014c) architecture = 'x86 (Intel 386 32-bit)';
            else if (machine === 0xaa64) architecture = 'ARM64 (AArch64 Windows)';
            else if (machine === 0x01c0) architecture = 'ARM (Thumb-2)';
            else architecture = `Machine 0x${machine.toString(16).toUpperCase()}`;

            if (characteristics & 0x2000) {
              fileType = 'Dynamic Link Library (DLL)';
            }

            if (timeDateStamp > 0) {
              try {
                timestamp = new Date(timeDateStamp * 1000).toUTCString();
              } catch (_) {}
            }

            // Optional Header (bounds checked)
            const optHeaderOffset = peOffset + 24;
            if (optHeaderOffset + 20 <= byteLength) {
              const optMagic = dataView.getUint16(optHeaderOffset, true);
              const is64 = optMagic === 0x20b;
              format = is64 ? 'PE32+ (64-bit Windows PE)' : 'PE32 (32-bit Windows PE)';

              entryPoint = dataView.getUint32(optHeaderOffset + 16, true);
              if (is64 && optHeaderOffset + 32 <= byteLength) {
                const baseHigh = dataView.getUint32(optHeaderOffset + 28, true);
                const baseLow = dataView.getUint32(optHeaderOffset + 24, true);
                imageBase = `0x${baseHigh.toString(16).padStart(8, '0')}${baseLow.toString(16).padStart(8, '0')}`;
              }

              if (optHeaderOffset + 70 <= byteLength) {
                const sub = dataView.getUint16(optHeaderOffset + 68, true);
                if (sub === 2) subsystem = 'Windows GUI (Graphical)';
                else if (sub === 3) subsystem = 'Windows CUI (Console CLI)';
                else if (sub === 1) subsystem = 'Native / Device Driver';
              }
            }

            // Read Section Headers safely
            const sizeOfOptHeader = dataView.getUint16(peOffset + 20, true);
            let secHeaderOffset = peOffset + 24 + sizeOfOptHeader;

            for (let i = 0; i < Math.min(numSections, 32); i++) {
              if (secHeaderOffset < 0 || secHeaderOffset + 40 > byteLength) break;
              let name = '';
              for (let j = 0; j < 8; j++) {
                const charCode = bytes[secHeaderOffset + j];
                if (charCode === 0) break;
                name += String.fromCharCode(charCode);
              }
              name = name.trim() || `.sec${i + 1}`;
              const virtualSize = dataView.getUint32(secHeaderOffset + 8, true);
              const virtualAddress = dataView.getUint32(secHeaderOffset + 12, true);
              const rawSize = dataView.getUint32(secHeaderOffset + 16, true);
              const rawAddress = dataView.getUint32(secHeaderOffset + 20, true);
              const secChars = dataView.getUint32(secHeaderOffset + 36, true);

              let secType: SectionInfo['type'] = 'unknown';
              if (name.startsWith('.text') || name.startsWith('.code')) secType = 'code';
              else if (name.startsWith('.data') || name.startsWith('.bss')) secType = 'data';
              else if (name.startsWith('.rsrc')) secType = 'resource';
              else if (name.startsWith('.reloc')) secType = 'reloc';

              sections.push({
                name,
                virtualSize,
                virtualAddress,
                rawSize,
                rawAddress,
                characteristics: `0x${secChars.toString(16).toUpperCase()}`,
                type: secType
              });

              secHeaderOffset += 40;
            }
          }
        }
      }
      // 2. Linux ELF (.so, .elf)
      else if (magic0 === 0x7f && magic1 === 0x45 && magic2 === 0x4c && magic3 === 0x46) {
        format = 'ELF (Executable & Linkable Format)';
        const is64 = byteLength > 4 && bytes[4] === 2;
        architecture = is64 ? 'x86-64 / AArch64 (64-bit)' : 'x86 / ARM (32-bit)';
        if (byteLength >= 18) {
          const eType = dataView.getUint16(16, true);
          if (eType === 3) fileType = 'Shared Object Library (.so)';
          else if (eType === 2) fileType = 'Linux Executable';
          else if (eType === 1) fileType = 'Relocatable Object File (.o)';
        }

        detectedFeatures.push('Linux Dynamic Symbol Table (dynsym)', 'Position Independent Code (PIC)');
      }
      // 3. Apple Mach-O (.dylib)
      else if (
        (magic0 === 0xfe && magic1 === 0xed && magic2 === 0xfa && (magic3 === 0xce || magic3 === 0xcf)) ||
        (magic0 === 0xcf && magic1 === 0xfa && magic2 === 0xed && magic3 === 0xfe)
      ) {
        format = 'Mach-O (macOS / iOS Dynamic Library)';
        architecture = magic3 === 0xcf || magic0 === 0xcf ? 'ARM64 / x86_64 64-bit' : '32-bit';
        fileType = 'Mach-O Dynamic Library (.dylib)';
        detectedFeatures.push('Apple Dynamic Loader Load Commands (LC_DYLIB)');
      }
      // 4. Java Class (.class)
      else if (magic0 === 0xca && magic1 === 0xfe && magic2 === 0xba && magic3 === 0xbe) {
        format = 'JVM Class Bytecode';
        architecture = 'Java Virtual Machine';
        fileType = 'Compiled Java Class File';
        if (byteLength >= 8) {
          const major = dataView.getUint16(6, false);
          detectedFeatures.push(`Java Bytecode Major Version ${major} (Java ${major >= 45 ? major - 44 : 'Classic'})`);
        }
      }
      // 5. WebAssembly (.wasm)
      else if (magic0 === 0x00 && magic1 === 0x61 && magic2 === 0x73 && magic3 === 0x6d) {
        format = 'WebAssembly (WASM Binary)';
        architecture = 'WASM Virtual Machine';
        fileType = 'Compiled WebAssembly Module';
        detectedFeatures.push('WASM Version 1.0', 'Wasm Memory & Table Sections');
      }
    } catch (err) {
      detectedFeatures.push('Partial header parse (truncated or malformed metadata)');
    }

    // 6. Extract Printable Strings & Symbols (capped to first 4 MB and max 600 hits to stay instant)
    const extracted: ExtractedString[] = [];
    const scanLimit = Math.min(byteLength, 4 * 1024 * 1024);
    let currentAscii = '';
    let currentOffset = 0;

    for (let i = 0; i < scanLimit && extracted.length < 600; i++) {
      const b = bytes[i];
      if (b >= 32 && b <= 126) {
        if (currentAscii.length === 0) currentOffset = i;
        if (currentAscii.length < 256) currentAscii += String.fromCharCode(b);
      } else {
        if (currentAscii.length >= minStrLength) {
          const lower = currentAscii.toLowerCase();
          let category: ExtractedString['category'] = 'general';

          if (
            lower.startsWith('http://') ||
            lower.startsWith('https://') ||
            lower.startsWith('ws://') ||
            lower.startsWith('wss://')
          ) {
            category = 'url';
          } else if (
            lower.includes('.dll') ||
            lower.includes('.pdb') ||
            lower.includes('.so') ||
            lower.startsWith('/') ||
            lower.includes(':\\') ||
            lower.includes('c:\\')
          ) {
            category = 'path';
          } else if (
            lower.includes('api') ||
            lower.includes('getproc') ||
            lower.includes('loadlibrary') ||
            lower.includes('malloc') ||
            lower.includes('free') ||
            lower.includes('init') ||
            lower.includes('main') ||
            lower.includes('create') ||
            lower.includes('kernel') ||
            currentAscii.includes('DllMain') ||
            currentAscii.includes('__')
          ) {
            category = 'api';
          }

          extracted.push({
            text: currentAscii,
            offset: currentOffset,
            encoding: 'ascii',
            category
          });
        }
        currentAscii = '';
      }
    }

    return {
      format,
      architecture,
      fileType,
      subsystem,
      magicHex,
      entryPoint,
      imageBase,
      timestamp,
      sections,
      detectedFeatures,
      extractedStrings: extracted,
      totalSize: fileRaw ? fileRaw.size : byteLength
    };
  }, [effectiveBuffer, fileRaw, filename, minStrLength]);

  // Filter extracted strings
  const filteredStrings = useMemo(() => {
    return analysis.extractedStrings.filter(s => {
      const matchCategory = stringFilter === 'all' || s.category === stringFilter;
      const matchSearch =
        searchQuery === '' ||
        s.text.toLowerCase().includes(searchQuery.toLowerCase()) ||
        `0x${s.offset.toString(16)}`.includes(searchQuery.toLowerCase());
      return matchCategory && matchSearch;
    });
  }, [analysis.extractedStrings, stringFilter, searchQuery]);

  const handleCopyText = (text: string, offsetId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedOffset(offsetId);
    setTimeout(() => setCopiedOffset(null), 2000);
  };

  return (
    <div className="flex flex-col h-full w-full bg-background text-foreground font-sans overflow-hidden">
      {/* Slim Header Bar */}
      <div className="min-h-9 px-3 py-1 bg-surface-subtle border-b border-border flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <Cpu className="w-3.5 h-3.5 text-primary shrink-0" />
          <span className="font-medium text-xs text-foreground truncate">{filename}</span>
          <span className="px-1.5 py-0.5 rounded-sm bg-primary/10 text-primary border border-primary/20 text-[10px] font-mono whitespace-nowrap">
            {analysis.format}
          </span>
          <span className="text-[11px] text-muted-foreground font-mono tabular-nums hidden sm:inline whitespace-nowrap">
            {(analysis.totalSize / 1024).toFixed(1)} KB
          </span>
        </div>

        {/* Segmented Tab Switcher */}
        <div className="apple-segmented-track shrink-0">
          <button
            onClick={() => setActiveTab('overview')}
            className={`apple-segmented-item flex items-center gap-1 cursor-pointer whitespace-nowrap ${
              activeTab === 'overview' ? 'apple-segmented-item-active' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Shield className="w-3 h-3" />
            <span>Headers</span>
          </button>
          {analysis.sections.length > 0 && (
            <button
              onClick={() => setActiveTab('sections')}
              className={`apple-segmented-item flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                activeTab === 'sections' ? 'apple-segmented-item-active' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Layers className="w-3 h-3" />
              <span>Sections ({analysis.sections.length})</span>
            </button>
          )}
          <button
            onClick={() => setActiveTab('strings')}
            className={`apple-segmented-item flex items-center gap-1 cursor-pointer whitespace-nowrap ${
              activeTab === 'strings' ? 'apple-segmented-item-active' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <FileCode className="w-3 h-3" />
            <span>Strings ({analysis.extractedStrings.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('hex')}
            className={`apple-segmented-item flex items-center gap-1 cursor-pointer whitespace-nowrap ${
              activeTab === 'hex' ? 'apple-segmented-item-active' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Binary className="w-3 h-3" />
            <span>Hex</span>
          </button>
        </div>
      </div>

      {/* Main Content Pane */}
      <div className="flex-1 min-h-0 overflow-y-auto">
        {activeTab === 'overview' && (
          <div className="p-5 sm:p-6 space-y-5 max-w-5xl mx-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="p-3.5 rounded-lg bg-card border border-border space-y-1">
                <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Container</span>
                <p className="font-semibold text-xs text-foreground">{analysis.fileType}</p>
                <p className="text-[11px] text-muted-foreground font-mono truncate">{filename}</p>
              </div>

              <div className="p-3.5 rounded-lg bg-card border border-border space-y-1">
                <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Architecture</span>
                <p className="font-semibold text-xs text-primary">{analysis.architecture}</p>
                <p className="text-[11px] text-muted-foreground font-mono tabular-nums">Magic: {analysis.magicHex}</p>
              </div>

              <div className="p-3.5 rounded-lg bg-card border border-border space-y-1">
                <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Subsystem</span>
                <p className="font-semibold text-xs text-foreground">{analysis.subsystem || 'Standard Native'}</p>
                <p className="text-[11px] text-muted-foreground font-mono tabular-nums">
                  {analysis.sections.length > 0 ? `${analysis.sections.length} Sections` : 'Flat Binary'}
                </p>
              </div>

              <div className="p-3.5 rounded-lg bg-card border border-border space-y-1">
                <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Entry Point</span>
                <p className="font-semibold text-xs text-emerald-600 dark:text-emerald-400 font-mono tabular-nums">
                  {analysis.entryPoint !== undefined ? `0x${analysis.entryPoint.toString(16).toUpperCase()}` : 'N/A'}
                </p>
                <p className="text-[11px] text-muted-foreground font-mono tabular-nums">Base: {analysis.imageBase || '0x00400000'}</p>
              </div>
            </div>

            <div className="bg-card border border-border rounded-lg p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-border pb-2.5">
                <h3 className="font-semibold text-xs text-foreground flex items-center gap-2">
                  <Shield className="w-3.5 h-3.5 text-primary" />
                  Binary Header & Metadata
                </h3>
                {analysis.timestamp && (
                  <span className="text-[11px] text-muted-foreground font-mono">{analysis.timestamp}</span>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-mono">
                <div className="space-y-1.5 bg-surface-subtle p-3 rounded-md border border-border">
                  <div className="flex justify-between py-1 border-b border-border/60">
                    <span className="text-muted-foreground">Signature:</span>
                    <span className="text-primary font-semibold tabular-nums">{analysis.magicHex}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-border/60">
                    <span className="text-muted-foreground">Format:</span>
                    <span className="text-foreground">{analysis.format}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-border/60">
                    <span className="text-muted-foreground">Architecture:</span>
                    <span className="text-foreground">{analysis.architecture}</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-muted-foreground">Byte Size:</span>
                    <span className="text-foreground tabular-nums">{analysis.totalSize.toLocaleString()} bytes</span>
                  </div>
                </div>

                <div className="space-y-1.5 bg-surface-subtle p-3 rounded-md border border-border">
                  <div className="flex justify-between py-1 border-b border-border/60">
                    <span className="text-muted-foreground">Virtual Sections:</span>
                    <span className="text-primary font-semibold tabular-nums">{analysis.sections.length}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-border/60">
                    <span className="text-muted-foreground">Entry Point:</span>
                    <span className="text-emerald-600 dark:text-emerald-400 tabular-nums">
                      {analysis.entryPoint !== undefined ? `0x${analysis.entryPoint.toString(16).toUpperCase()}` : '0x0000'}
                    </span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-border/60">
                    <span className="text-muted-foreground">Image Base:</span>
                    <span className="text-foreground tabular-nums">{analysis.imageBase || '0x00000000'}</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-muted-foreground">Processing:</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Client-Side Local</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-card border border-border rounded-lg p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-xs text-foreground">Extracted Symbols Preview</span>
                <button
                  onClick={() => setActiveTab('strings')}
                  className="text-xs text-primary hover:underline flex items-center gap-1 font-medium cursor-pointer"
                >
                  View all {analysis.extractedStrings.length.toLocaleString()} &rarr;
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 text-xs font-mono">
                {analysis.extractedStrings.slice(0, 9).map((s, idx) => (
                  <div
                    key={idx}
                    className="px-2.5 py-2 rounded-md bg-surface-subtle border border-border flex items-center justify-between hover:border-primary/40 transition-colors"
                  >
                    <span className="truncate text-foreground">{s.text}</span>
                    <span className="text-[10px] text-muted-foreground shrink-0 ml-2 tabular-nums">
                      0x{s.offset.toString(16)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'sections' && (
          <div className="p-5 sm:p-6 space-y-3 max-w-5xl mx-auto">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-sm text-foreground">Section Headers Table</h3>
                <p className="text-xs text-muted-foreground">Memory map and byte boundaries of executable segments</p>
              </div>
              <span className="text-xs font-mono tabular-nums text-muted-foreground">{analysis.sections.length} Sections</span>
            </div>

            <div className="bg-card border border-border rounded-lg overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-surface-subtle border-b border-border text-muted-foreground">
                  <tr>
                    <th className="p-2.5 font-medium">Section</th>
                    <th className="p-2.5 font-medium">Purpose</th>
                    <th className="p-2.5 font-medium">Virtual Addr</th>
                    <th className="p-2.5 font-medium">Virtual Size</th>
                    <th className="p-2.5 font-medium">Raw Size</th>
                    <th className="p-2.5 font-medium">Flags</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border text-foreground tabular-nums">
                  {analysis.sections.map((sec, idx) => (
                    <tr key={idx} className="hover:bg-muted/40 transition-colors">
                      <td className="p-2.5 font-semibold text-primary">{sec.name}</td>
                      <td className="p-2.5">
                        <span
                          className={`px-1.5 py-0.5 rounded-sm text-[10px] uppercase font-semibold border ${
                            sec.type === 'code'
                              ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25'
                              : sec.type === 'data'
                              ? 'bg-primary/10 text-primary border-primary/25'
                              : sec.type === 'resource'
                              ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/25'
                              : 'bg-surface-subtle text-muted-foreground border-border'
                          }`}
                        >
                          {sec.type === 'code'
                            ? 'Code (.text)'
                            : sec.type === 'data'
                            ? 'Data'
                            : sec.type === 'resource'
                            ? 'Resources'
                            : sec.type === 'reloc'
                            ? 'Reloc'
                            : 'Segment'}
                        </span>
                      </td>
                      <td className="p-2.5 text-muted-foreground">0x{sec.virtualAddress.toString(16).toUpperCase()}</td>
                      <td className="p-2.5">
                        {sec.virtualSize.toLocaleString()} B ({(sec.virtualSize / 1024).toFixed(1)} KB)
                      </td>
                      <td className="p-2.5 text-muted-foreground">
                        {sec.rawSize.toLocaleString()} B ({(sec.rawSize / 1024).toFixed(1)} KB)
                      </td>
                      <td className="p-2.5 text-muted-foreground">{sec.characteristics}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'strings' && (
          <div className="p-4 sm:p-6 space-y-3 max-w-5xl mx-auto flex flex-col h-full">
            <div className="flex flex-wrap items-center justify-between gap-2 bg-card p-2.5 rounded-lg border border-border">
              <div className="flex-1 min-w-[220px] relative">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-2 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search symbols, API names, paths, offsets..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-7 pl-8 pr-3 text-xs bg-surface-subtle border border-border rounded-md text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/60"
                />
              </div>

              <div className="apple-segmented-track">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'api', label: 'APIs' },
                  { id: 'path', label: 'Paths' },
                  { id: 'url', label: 'URLs' },
                ].map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setStringFilter(cat.id as any)}
                    className={`apple-segmented-item cursor-pointer whitespace-nowrap ${
                      stringFilter === cat.id ? 'apple-segmented-item-active' : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 bg-card border border-border rounded-lg overflow-hidden flex flex-col min-h-[280px]">
              <div className="px-3 py-1.5 bg-surface-subtle border-b border-border text-[11px] font-mono tabular-nums text-muted-foreground flex items-center justify-between shrink-0">
                <span>{filteredStrings.length.toLocaleString()} strings</span>
                <span>Min length: {minStrLength}</span>
              </div>

              <div className="flex-1 overflow-y-auto divide-y divide-border p-1.5">
                {filteredStrings.length === 0 ? (
                  <div className="p-8 text-center text-muted-foreground text-xs">No matching symbols found</div>
                ) : (
                  filteredStrings.map((s, idx) => (
                    <div
                      key={idx}
                      className="px-2.5 py-1.5 rounded-sm hover:bg-muted/50 transition-colors flex items-center justify-between gap-3 group text-xs font-mono select-text"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="text-[11px] text-primary font-semibold w-20 shrink-0 tabular-nums select-all">
                          0x{s.offset.toString(16).padStart(6, '0')}
                        </span>
                        <span
                          className={`truncate ${
                            s.category === 'api'
                              ? 'text-emerald-600 dark:text-emerald-400 font-medium'
                              : s.category === 'url'
                              ? 'text-primary underline'
                              : s.category === 'path'
                              ? 'text-amber-600 dark:text-amber-400'
                              : 'text-foreground'
                          }`}
                        >
                          {s.text}
                        </span>
                      </div>

                      <button
                        onClick={() => handleCopyText(s.text, `str-${idx}`)}
                        className="p-1 text-muted-foreground hover:text-foreground rounded-sm opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer shrink-0"
                        title="Copy string"
                      >
                        {copiedOffset === `str-${idx}` ? (
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'hex' && (
          <div className="h-full w-full">
            <HexViewer arrayBuffer={effectiveBuffer} fileRaw={fileRaw} filename={filename} />
          </div>
        )}
      </div>
    </div>
  );
};
