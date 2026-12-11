/**
 * @license Apache-2.0
 * Developer: Suhail Akhtar (https://suhail.top)
 */

import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import hljs from 'highlight.js';
import 'highlight.js/styles/atom-one-dark.css';
import {
  Code,
  Copy,
  Check,
  Search,
  WrapText,
  ZoomIn,
  ZoomOut,
  Globe,
  Database,
  Play,
  Terminal,
  RotateCcw,
  ChevronUp,
  ChevronDown,
  Trash2,
  Clock,
  AlertCircle,
  Save,
  RefreshCw,
  Sliders,
  Settings2,
  FileCode,
  ArrowDown,
  ArrowUp,
  X,
  Replace,
  Type,
  AlignLeft,
  Eye,
  Edit3,
  CheckCircle2,
  HelpCircle,
  ExternalLink,
  ShieldCheck,
  HardDrive,
  Zap,
  Package
} from 'lucide-react';
import { getFileExtension } from '../../services/fileDetector';
import { formatCode } from '../../services/codeFormatter';
import {
  ConsoleLogItem,
  SupportedRunner,
  RUNNERS_REGISTRY,
  detectRunner,
  runJavaScript,
  runPython,
  runSQL,
  runBash,
  runBrainfuck
} from '../../services/codeRunners';

export interface CodeViewerProps {
  textContent?: string;
  filename: string;
  fileHandle?: FileSystemFileHandle;
  liveSyncActive?: boolean;
  syncStatus?: 'synced' | 'syncing' | 'modified_external' | 'paused' | 'error';
  lastSyncedAt?: number;
  hasUnsavedChanges?: boolean;
  onContentChange?: (newContent: string) => void;
  onSaveToDisk?: (contentToSave?: string) => Promise<boolean>;
  onReloadFromDisk?: () => Promise<void>;
  onToggleLiveSync?: () => void;
  onSwitchToLivePreview?: () => void;
  onSwitchToDatabase?: () => void;
  onOpenRunnersGuide?: () => void;
  onOpenNpmTester?: () => void;
}

type LineHeightOption = 'compact' | 'normal' | 'relaxed' | 'spacious';
export type FontFamilyOption =
  | 'jetbrains'
  | 'fira'
  | 'sourcecode'
  | 'robotomono'
  | 'ibmplex'
  | 'inconsolata'
  | 'spacemono'
  | 'cascadia'
  | 'consolas'
  | 'system';

const EXT_LANG_MAP: Record<string, string> = {
  js: 'javascript', jsx: 'javascript', ts: 'typescript', tsx: 'typescript',
  mts: 'typescript', cts: 'typescript', mjs: 'javascript', cjs: 'javascript',
  html: 'html', htm: 'html', svg: 'xml', xml: 'xml', css: 'css', scss: 'scss',
  py: 'python', pyw: 'python', java: 'java',
  cpp: 'cpp', c: 'c', h: 'c', hpp: 'cpp', cs: 'csharp', php: 'php', rb: 'ruby', rs: 'rust',
  go: 'go', sql: 'sql', sh: 'bash', bash: 'bash', zsh: 'bash', env: 'bash',
  json: 'json', yaml: 'yaml', yml: 'yaml', md: 'markdown',
  dockerfile: 'dockerfile', makefile: 'makefile', toml: 'ini', ini: 'ini'
};

const LINE_HEIGHT_VALUES: Record<LineHeightOption, number> = {
  compact: 1.35,
  normal: 1.6,
  relaxed: 1.85,
  spacious: 2.1
};

export const FONT_FAMILY_CLASSES: Record<FontFamilyOption, string> = {
  jetbrains: "'JetBrains Mono', monospace",
  fira: "'Fira Code', monospace",
  sourcecode: "'Source Code Pro', monospace",
  robotomono: "'Roboto Mono', monospace",
  ibmplex: "'IBM Plex Mono', monospace",
  inconsolata: "'Inconsolata', monospace",
  spacemono: "'Space Mono', monospace",
  cascadia: "'Cascadia Code', 'Cascadia Mono', 'Consolas', monospace",
  consolas: "'Consolas', 'Monaco', 'Courier New', monospace",
  system: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', monospace"
};

export const CodeViewer: React.FC<CodeViewerProps> = ({
  textContent = '',
  filename,
  fileHandle,
  liveSyncActive = false,
  syncStatus = 'synced',
  lastSyncedAt,
  hasUnsavedChanges = false,
  onContentChange,
  onSaveToDisk,
  onReloadFromDisk,
  onToggleLiveSync,
  onSwitchToLivePreview,
  onSwitchToDatabase,
  onOpenRunnersGuide,
  onOpenNpmTester
}) => {
  const ext = getFileExtension(filename);
  const defaultLang = EXT_LANG_MAP[ext] || 'plaintext';

  // State: Code Content & History
  const [code, setCode] = useState<string>(textContent);
  const [isFormatting, setIsFormatting] = useState<boolean>(false);
  const [formatMessage, setFormatMessage] = useState<{ text: string; isError?: boolean } | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isReloading, setIsReloading] = useState<boolean>(false);
  const [isReadOnly, setIsReadOnly] = useState<boolean>(false);

  // Code Editor Preferences (stored locally)
  const [language, setLanguage] = useState<string>(defaultLang);

  // Active Runner State & Auto-detection
  const [selectedRunner, setSelectedRunner] = useState<SupportedRunner>(() => detectRunner(filename, defaultLang));

  // Sync internal state when external textContent updates (e.g. from disk live sync)
  useEffect(() => {
    setCode(textContent);
  }, [textContent]);

  // Synchronize runner when filename or language changes
  useEffect(() => {
    setSelectedRunner(detectRunner(filename, language));
  }, [filename, language]);

  const [wordWrap, setWordWrap] = useState<boolean>(false);
  const [fontSize, setFontSize] = useState<number>(() => {
    const saved = localStorage.getItem('omni_editor_fontsize');
    return saved ? parseInt(saved, 10) : 13;
  });
  const [lineHeight, setLineHeight] = useState<LineHeightOption>(() => {
    return (localStorage.getItem('omni_editor_lineheight') as LineHeightOption) || 'normal';
  });
  const [fontFamily, setFontFamily] = useState<FontFamilyOption>(() => {
    return (localStorage.getItem('omni_editor_font') as FontFamilyOption) || 'jetbrains';
  });
  const [tabWidth, setTabWidth] = useState<number>(2);
  const [showLineNumbers, setShowLineNumbers] = useState<boolean>(true);
  const [fontLigatures, setFontLigatures] = useState<boolean>(true);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);

  // Search and Replace State
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [replaceTerm, setReplaceTerm] = useState<string>('');
  const [isCaseSensitive, setIsCaseSensitive] = useState<boolean>(false);
  const [activeMatchIndex, setActiveMatchIndex] = useState<number>(0);

  // Cursor & Selection stats
  const [cursorPos, setCursorPos] = useState<{ line: number; col: number; selectionLength: number }>({
    line: 1,
    col: 1,
    selectionLength: 0
  });

  // Code Execution Runner State
  const [isConsoleOpen, setIsConsoleOpen] = useState<boolean>(false);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [executionTime, setExecutionTime] = useState<number | null>(null);
  const [executionStatus, setExecutionStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [consoleLogs, setConsoleLogs] = useState<ConsoleLogItem[]>([]);

  const [copied, setCopied] = useState<boolean>(false);

  // DOM Refs for synchronized scrolling
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const highlightLayerRef = useRef<HTMLDivElement | null>(null);
  const gutterRef = useRef<HTMLDivElement | null>(null);
  const formatMsgTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Capabilities
  const isHtmlCapable = ['html', 'htm', 'xhtml', 'svg', 'xml'].includes(ext) ||
                        Boolean(code && (code.includes('<html') || code.includes('<!DOCTYPE') || code.includes('<svg')));
  const isSqlCapable = ext === 'sql' || defaultLang === 'sql' || Boolean(code && code.includes('CREATE TABLE'));
  const isRunnable = ['js', 'jsx', 'ts', 'tsx', 'mjs', 'py', 'sh', 'bash', 'json', 'sql'].includes(ext) ||
                     ['javascript', 'typescript', 'python', 'bash', 'sql', 'json'].includes(language);

  // Split lines
  const lines = useMemo(() => code.split('\n'), [code]);
  const totalLines = lines.length;

  // Search Matches calculation (capped at 2,000 matches for instant responsiveness)
  const searchMatches = useMemo(() => {
    if (!searchTerm) return [];
    const matches: { index: number; line: number; col: number; length: number }[] = [];
    const term = isCaseSensitive ? searchTerm : searchTerm.toLowerCase();
    const source = isCaseSensitive ? code : code.toLowerCase();

    let pos = 0;
    let currentLine = 1;
    let lastPos = 0;
    while ((pos = source.indexOf(term, pos)) !== -1) {
      for (let i = lastPos; i < pos; i++) {
        if (source.charCodeAt(i) === 10) currentLine++;
      }
      lastPos = pos;
      const lastNewLine = source.lastIndexOf('\n', pos - 1);
      const colNum = lastNewLine === -1 ? pos + 1 : pos - lastNewLine;

      matches.push({
        index: pos,
        line: currentLine,
        col: colNum,
        length: term.length
      });
      if (matches.length >= 2000) break;
      pos += term.length || 1;
    }
    return matches;
  }, [code, searchTerm, isCaseSensitive]);

  // Syntax highlighting (bypass synchronous highlight.js AST on huge files >200KB / >5000 lines to keep 60fps)
  const isLargeFile = code.length > 200_000 || totalLines > 5000;
  const highlightedCode = useMemo(() => {
    const escapeHtml = (str: string) =>
      str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    if (isLargeFile) {
      return escapeHtml(code);
    }
    try {
      if (language && hljs.getLanguage(language)) {
        return hljs.highlight(code, { language }).value;
      }
      return hljs.highlightAuto(code).value;
    } catch {
      return escapeHtml(code);
    }
  }, [code, language, isLargeFile]);

  // Synchronized scroll handler
  const handleScroll = (e: React.UIEvent<HTMLTextAreaElement>) => {
    const target = e.currentTarget;
    if (highlightLayerRef.current) {
      highlightLayerRef.current.scrollTop = target.scrollTop;
      highlightLayerRef.current.scrollLeft = target.scrollLeft;
    }
    if (gutterRef.current) {
      gutterRef.current.scrollTop = target.scrollTop;
    }
  };

  // Cursor position tracking
  const updateCursorStats = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    const pos = el.selectionStart || 0;
    const end = el.selectionEnd || 0;
    const textBefore = el.value.substring(0, pos);
    const line = textBefore.split('\n').length;
    const lastNewline = textBefore.lastIndexOf('\n');
    const col = lastNewline === -1 ? pos + 1 : pos - lastNewline;
    setCursorPos({
      line,
      col,
      selectionLength: Math.abs(end - pos)
    });
  }, []);

  // Update code content handler
  const handleCodeChange = (newText: string) => {
    setCode(newText);
    if (onContentChange) {
      onContentChange(newText);
    }
    updateCursorStats();
  };

  // Keyboard Shortcuts (Tab indentation, auto-close, save, format, run)
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const el = e.currentTarget;
    const { selectionStart, selectionEnd, value } = el;

    // 1. Format Code Shortcut: Shift+Alt+F or Ctrl+Shift+I or Cmd+Shift+I
    if ((e.shiftKey && e.altKey && e.key.toLowerCase() === 'f') ||
        ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'i')) {
      e.preventDefault();
      handleFormatCode();
      return;
    }

    // 2. Save to Disk Shortcut: Ctrl+S / Cmd+S
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      handleSaveCode();
      return;
    }

    // 3. Search Shortcut: Ctrl+F / Cmd+F
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') {
      e.preventDefault();
      setIsSearchOpen(true);
      return;
    }

    // 4. Run Code Shortcut: Ctrl+Enter / Cmd+Enter
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      handleRunCode();
      return;
    }

    // 5. Tab key handling (Insert spaces or indent selection)
    if (e.key === 'Tab') {
      e.preventDefault();
      const indentStr = ' '.repeat(tabWidth);

      if (selectionStart === selectionEnd) {
        // Single cursor insert indent
        if (!e.shiftKey) {
          const nextVal = value.substring(0, selectionStart) + indentStr + value.substring(selectionEnd);
          handleCodeChange(nextVal);
          requestAnimationFrame(() => {
            el.selectionStart = el.selectionEnd = selectionStart + tabWidth;
            updateCursorStats();
          });
        }
      } else {
        // Multi-line block indent/outdent
        const startLineIdx = value.substring(0, selectionStart).lastIndexOf('\n') + 1;
        const endLineIdx = value.indexOf('\n', selectionEnd);
        const actualEndIdx = endLineIdx === -1 ? value.length : endLineIdx;
        const block = value.substring(startLineIdx, actualEndIdx);
        const blockLines = block.split('\n');

        let modifiedBlock = '';
        let diffStart = 0;
        let diffTotal = 0;

        if (!e.shiftKey) {
          // Indent all lines
          modifiedBlock = blockLines.map((line, i) => {
            if (i === 0) diffStart = tabWidth;
            diffTotal += tabWidth;
            return indentStr + line;
          }).join('\n');
        } else {
          // Outdent all lines
          modifiedBlock = blockLines.map((line, i) => {
            let removed = 0;
            if (line.startsWith(indentStr)) {
              removed = tabWidth;
            } else if (line.startsWith(' ')) {
              removed = line.match(/^ +/)![0].length;
              removed = Math.min(removed, tabWidth);
            }
            if (i === 0) diffStart = -removed;
            diffTotal -= removed;
            return line.substring(removed);
          }).join('\n');
        }

        const nextVal = value.substring(0, startLineIdx) + modifiedBlock + value.substring(actualEndIdx);
        handleCodeChange(nextVal);
        requestAnimationFrame(() => {
          el.selectionStart = Math.max(0, selectionStart + diffStart);
          el.selectionEnd = Math.max(0, selectionEnd + diffTotal);
          updateCursorStats();
        });
      }
      return;
    }

    // 6. Enter key auto-indentation
    if (e.key === 'Enter') {
      e.preventDefault();
      const textBefore = value.substring(0, selectionStart);
      const currentLine = textBefore.substring(textBefore.lastIndexOf('\n') + 1);
      const indentMatch = currentLine.match(/^(\s*)/);
      let indent = indentMatch ? indentMatch[1] : '';

      // Increase indent after opening bracket or colon
      const trimmedLine = currentLine.trim();
      if (trimmedLine.endsWith('{') || trimmedLine.endsWith('[') || trimmedLine.endsWith('(') || trimmedLine.endsWith(':') || trimmedLine.endsWith('=>')) {
        indent += ' '.repeat(tabWidth);
      }

      const nextVal = value.substring(0, selectionStart) + '\n' + indent + value.substring(selectionEnd);
      handleCodeChange(nextVal);
      requestAnimationFrame(() => {
        el.selectionStart = el.selectionEnd = selectionStart + 1 + indent.length;
        updateCursorStats();
      });
      return;
    }

    // 7. Auto-closing brackets and quotes
    const pairMap: Record<string, string> = {
      '(': ')',
      '{': '}',
      '[': ']',
      '"': '"',
      "'": "'",
      '`': '`'
    };

    if (pairMap[e.key]) {
      const closing = pairMap[e.key];
      // If text selected, wrap it
      if (selectionStart !== selectionEnd) {
        e.preventDefault();
        const selected = value.substring(selectionStart, selectionEnd);
        const nextVal = value.substring(0, selectionStart) + e.key + selected + closing + value.substring(selectionEnd);
        handleCodeChange(nextVal);
        requestAnimationFrame(() => {
          el.selectionStart = selectionStart + 1;
          el.selectionEnd = selectionEnd + 1;
          updateCursorStats();
        });
        return;
      }
    }
  };

  // Format Code handler
  const handleFormatCode = async () => {
    setIsFormatting(true);
    setFormatMessage(null);

    try {
      const result = await formatCode(code, language, {
        tabWidth,
        useTabs: false,
        printWidth: 95
      });

      if (result.success && result.formatted !== code) {
        handleCodeChange(result.formatted);
        showFormatNotice(`✨ Code formatted cleanly (${language})`);
      } else if (result.success) {
        showFormatNotice('✓ Code is already cleanly formatted');
      } else {
        showFormatNotice(`Warning: ${result.error || 'Formatting adjusted'}`, true);
      }
    } catch (err: any) {
      showFormatNotice(`Format failed: ${err.message}`, true);
    } finally {
      setIsFormatting(false);
    }
  };

  const showFormatNotice = (text: string, isError = false) => {
    if (formatMsgTimeoutRef.current) clearTimeout(formatMsgTimeoutRef.current);
    setFormatMessage({ text, isError });
    formatMsgTimeoutRef.current = setTimeout(() => {
      setFormatMessage(null);
    }, 3500);
  };

  // Save Code to Disk / Trigger Live Sync Save
  const handleSaveCode = async () => {
    setIsSaving(true);
    try {
      if (onSaveToDisk) {
        await onSaveToDisk(code);
      } else {
        // Fallback file download if no disk handler
        const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
      }
      showFormatNotice('💾 Saved successfully to disk.');
    } catch (err: any) {
      showFormatNotice(`Save error: ${err.message}`, true);
    } finally {
      setIsSaving(false);
    }
  };

  // Reload from Disk
  const handleReload = async () => {
    if (!onReloadFromDisk) return;
    setIsReloading(true);
    try {
      await onReloadFromDisk();
      showFormatNotice('🔄 Reloaded fresh from disk.');
    } catch (err: any) {
      showFormatNotice(`Reload error: ${err.message}`, true);
    } finally {
      setIsReloading(false);
    }
  };

  // Copy code to clipboard
  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Find & Replace Handlers
  const handleNextMatch = () => {
    if (searchMatches.length === 0) return;
    const nextIdx = (activeMatchIndex + 1) % searchMatches.length;
    setActiveMatchIndex(nextIdx);
    scrollToMatch(searchMatches[nextIdx]);
  };

  const handlePrevMatch = () => {
    if (searchMatches.length === 0) return;
    const prevIdx = (activeMatchIndex - 1 + searchMatches.length) % searchMatches.length;
    setActiveMatchIndex(prevIdx);
    scrollToMatch(searchMatches[prevIdx]);
  };

  const scrollToMatch = (match: { index: number; length: number }) => {
    const el = textareaRef.current;
    if (!el) return;
    el.focus();
    el.setSelectionRange(match.index, match.index + match.length);
    updateCursorStats();
  };

  const handleReplaceOne = () => {
    if (searchMatches.length === 0) return;
    const match = searchMatches[activeMatchIndex] || searchMatches[0];
    const nextVal = code.substring(0, match.index) + replaceTerm + code.substring(match.index + match.length);
    handleCodeChange(nextVal);
  };

  const handleReplaceAll = () => {
    if (!searchTerm) return;
    const regex = new RegExp(
      searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
      isCaseSensitive ? 'g' : 'gi'
    );
    const count = (code.match(regex) || []).length;
    const nextVal = code.replace(regex, replaceTerm);
    handleCodeChange(nextVal);
    showFormatNotice(`Replaced ${count} occurrence(s).`);
  };

  // Safe Universal Code Execution Runner
  const handleRunCode = async () => {
    if (isHtmlCapable && onSwitchToLivePreview && selectedRunner === 'javascript' && !['javascript', 'typescript'].includes(language)) {
      onSwitchToLivePreview();
      return;
    }

    setIsConsoleOpen(true);
    setIsRunning(true);
    setConsoleLogs([]);
    setExecutionStatus('idle');

    const startTime = performance.now();
    const logs: ConsoleLogItem[] = [];

    const addLog = (type: ConsoleLogItem['type'], content: any, tableData?: any) => {
      const now = new Date();
      const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}.${now.getMilliseconds().toString().padStart(3, '0')}`;
      let str = '';
      if (typeof content === 'object') {
        try {
          str = JSON.stringify(content, null, 2);
        } catch (_) {
          str = String(content);
        }
      } else {
        str = String(content);
      }
      logs.push({
        id: Math.random().toString(36).substring(2, 9),
        type,
        content: str,
        tableData,
        time: timeStr
      });
      setConsoleLogs([...logs]);
    };

    try {
      if (selectedRunner === 'python') {
        await runPython(code, addLog);
      } else if (selectedRunner === 'sql') {
        await runSQL(code, addLog);
      } else if (selectedRunner === 'bash') {
        await runBash(code, addLog);
      } else if (selectedRunner === 'brainfuck') {
        runBrainfuck(code, addLog);
      } else if (selectedRunner === 'json') {
        try {
          const parsed = JSON.parse(code);
          addLog('info', `Valid JSON Document (${Object.keys(parsed).length} root keys).`);
          addLog('return', parsed);
        } catch (e: any) {
          addLog('error', `JSON Syntax Error: ${e.message}`);
        }
      } else if (selectedRunner === 'regex') {
        const lines = code.split('\n');
        let patternStr = '([A-Za-z0-9_]+)';
        let flags = 'g';
        const matchRegexLine = lines[0].match(/(?:\/\/\s*)?\/([^/]+)\/([gimsuy]*)/);
        if (matchRegexLine) {
          patternStr = matchRegexLine[1];
          flags = matchRegexLine[2] || 'g';
        }
        const textToSearch = lines.slice(matchRegexLine ? 1 : 0).join('\n');
        const re = new RegExp(patternStr, flags);
        const matches = [...textToSearch.matchAll(re)];
        addLog('info', `Regex /${patternStr}/${flags}: found ${matches.length} match(es).`);
        if (matches.length > 0) {
          const matchRows = matches.slice(0, 50).map((m, idx) => ({
            '#': String(idx + 1),
            'Match': m[0],
            'Index': String(m.index),
            'Groups': m.slice(1).join(', ') || '-'
          }));
          addLog('table', `Found ${matches.length} matches:`, {
            columns: ['#', 'Match', 'Index', 'Groups'],
            rows: matchRows.map(r => [r['#'], r['Match'], r['Index'], r['Groups']])
          });
        }
      } else {
        // javascript / typescript default
        const result = await runJavaScript(code, addLog);
        if (result !== undefined) {
          addLog('return', result);
        }
        if (logs.length === 0) {
          addLog('info', 'Execution finished with 0 console logs.');
        }
      }
      setExecutionStatus('success');
    } catch (err: any) {
      if (logs.length === 0 || logs[logs.length - 1]?.type !== 'error') {
        addLog('error', err.message || String(err));
      }
      setExecutionStatus('error');
    } finally {
      const endTime = performance.now();
      setExecutionTime(endTime - startTime);
      setIsRunning(false);
    }
  };

  const currentLineHeight = LINE_HEIGHT_VALUES[lineHeight];
  const currentFontFamily = FONT_FAMILY_CLASSES[fontFamily];

  return (
    <div className="flex flex-col flex-1 h-full min-h-0 min-w-0 bg-background text-foreground font-mono overflow-hidden transition-colors relative select-text">
      {/* 1. Streamlined Single-Row Editor Toolbar */}
      <div className="flex items-center justify-between px-3 py-1 bg-background border-b border-border/60 gap-2 z-20 shrink-0 select-none overflow-x-auto no-scrollbar min-h-9">
        {/* Left Action Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Primary Run Code Sandbox Button & Unified Language/Runner Selector */}
          <div className="flex items-center gap-0.5 bg-surface-subtle p-0.5 rounded-md border border-border">
            <button
              onClick={handleRunCode}
              disabled={isRunning}
              className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white px-2.5 h-6 rounded-sm text-xs font-medium transition-colors cursor-pointer disabled:opacity-40 whitespace-nowrap"
              title={`Run in ${selectedRunner.toUpperCase()} Sandbox (Ctrl+Enter)`}
            >
              <Play className={`w-3 h-3 fill-current ${isRunning ? 'animate-spin' : ''}`} />
              <span>{isRunning ? 'Running...' : 'Run'}</span>
            </button>

            {/* Unified Language & Execution Engine Selector */}
            <select
              value={language}
              onChange={e => {
                const newLang = e.target.value;
                setLanguage(newLang);
                setSelectedRunner(detectRunner(filename, newLang));
              }}
              className="bg-transparent text-foreground text-xs px-2 py-0.5 rounded focus:outline-none cursor-pointer border-none font-medium"
              title="Select Language & Execution Engine"
            >
              <option value="typescript" className="bg-popover text-popover-foreground">TypeScript</option>
              <option value="javascript" className="bg-popover text-popover-foreground">JavaScript</option>
              <option value="python" className="bg-popover text-popover-foreground">Python</option>
              <option value="html" className="bg-popover text-popover-foreground">HTML</option>
              <option value="css" className="bg-popover text-popover-foreground">CSS</option>
              <option value="scss" className="bg-popover text-popover-foreground">SCSS</option>
              <option value="json" className="bg-popover text-popover-foreground">JSON</option>
              <option value="sql" className="bg-popover text-popover-foreground">SQL</option>
              <option value="bash" className="bg-popover text-popover-foreground">Bash</option>
              <option value="markdown" className="bg-popover text-popover-foreground">Markdown</option>
              <option value="xml" className="bg-popover text-popover-foreground">XML / SVG</option>
              <option value="yaml" className="bg-popover text-popover-foreground">YAML</option>
              <option value="java" className="bg-popover text-popover-foreground">Java</option>
              <option value="cpp" className="bg-popover text-popover-foreground">C / C++</option>
              <option value="rust" className="bg-popover text-popover-foreground">Rust</option>
              <option value="go" className="bg-popover text-popover-foreground">Go</option>
              <option value="php" className="bg-popover text-popover-foreground">PHP</option>
              <option value="ruby" className="bg-popover text-popover-foreground">Ruby</option>
              <option value="ini" className="bg-popover text-popover-foreground">INI / TOML</option>
              <option value="plaintext" className="bg-popover text-popover-foreground">Plain Text</option>
            </select>

            {/* Code Runners Directory / Guide Button */}
            {onOpenRunnersGuide && (
              <button
                onClick={onOpenRunnersGuide}
                className="p-1 text-muted-foreground hover:text-primary hover:bg-muted rounded transition-colors cursor-pointer"
                title="Supported Code Runners Guide & Engine Specs"
              >
                <HelpCircle className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="h-4 w-px bg-border mx-0.5 hidden sm:block" />

          {/* Format Code Button */}
          <button
            onClick={handleFormatCode}
            disabled={isFormatting || isReadOnly}
            className="flex items-center gap-1.5 bg-surface-subtle hover:bg-muted text-foreground border border-border px-2.5 h-7 rounded-md text-xs font-sans font-medium transition-colors cursor-pointer disabled:opacity-40 whitespace-nowrap"
            title="Format Code with Prettier (Shift+Alt+F)"
          >
            <AlignLeft className={`w-3.5 h-3.5 text-primary ${isFormatting ? 'animate-spin' : ''}`} />
            <span>{isFormatting ? 'Formatting...' : 'Format'}</span>
          </button>

          {/* Save Button */}
          <button
            onClick={handleSaveCode}
            disabled={isSaving}
            className={`flex items-center gap-1.5 px-2.5 h-7 rounded-md text-xs font-sans font-medium border transition-colors cursor-pointer whitespace-nowrap ${
              hasUnsavedChanges
                ? 'bg-amber-600 hover:bg-amber-500 text-white border-amber-500'
                : 'bg-surface-subtle hover:bg-muted text-foreground border-border'
            }`}
            title="Save Changes to Disk (Ctrl+S / Cmd+S)"
          >
            <Save className={`w-3.5 h-3.5 ${isSaving ? 'animate-spin' : ''}`} />
            <span>{isSaving ? 'Saving...' : hasUnsavedChanges ? 'Save *' : 'Save'}</span>
          </button>

          {/* Link Disk option if not handles */}
          {!fileHandle && (
            <button
              onClick={handleSaveCode}
              className="flex items-center gap-1 text-[11px] font-mono px-2 h-7 rounded-md bg-surface-subtle text-muted-foreground hover:text-foreground hover:bg-muted border border-border cursor-pointer whitespace-nowrap"
              title="Connect this file to local disk for automatic real-time sync"
            >
              <HardDrive className="w-3 h-3" />
              <span>Link Disk</span>
            </button>
          )}

          {/* Reload from Disk */}
          {fileHandle && onReloadFromDisk && (
            <button
              onClick={handleReload}
              disabled={isReloading}
              className="w-7 h-7 flex items-center justify-center bg-surface-subtle hover:bg-muted text-foreground border border-border rounded-md text-xs cursor-pointer"
              title="Force Reload from Disk"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isReloading ? 'animate-spin' : ''}`} />
            </button>
          )}

          {/* NPM Package Playground Button */}
          {onOpenNpmTester && (
            <button
              onClick={onOpenNpmTester}
              className="flex items-center gap-1.5 bg-surface-subtle hover:bg-muted text-amber-600 dark:text-amber-400 border border-amber-500/30 px-2.5 h-7 rounded-md text-xs font-sans font-medium transition-colors cursor-pointer whitespace-nowrap"
              title="Open NPM Package Tester & Live CDN Playground"
            >
              <Package className="w-3.5 h-3.5 text-amber-500" />
              <span>NPM Playground</span>
            </button>
          )}

          {/* Live Preview Switchers */}
          {isHtmlCapable && onSwitchToLivePreview && (
            <button
              onClick={onSwitchToLivePreview}
              className="flex items-center gap-1.5 bg-primary hover:bg-primary/90 text-primary-foreground px-2.5 h-7 rounded-md text-xs font-sans font-medium transition-colors cursor-pointer whitespace-nowrap"
              title="Open in Live HTML Sandbox Preview"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Live Preview</span>
            </button>
          )}

          {isSqlCapable && onSwitchToDatabase && (
            <button
              onClick={onSwitchToDatabase}
              className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white px-2.5 h-7 rounded-md text-xs font-sans font-medium transition-colors cursor-pointer whitespace-nowrap"
              title="Execute SQL queries in interactive Database Studio"
            >
              <Database className="w-3.5 h-3.5" />
              <span>SQL Studio</span>
            </button>
          )}
        </div>

        {/* Right Tools Group: Search, Copy, Settings */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Format Notification Toast Banner */}
          {formatMessage && (
            <div
              className={`animate-in fade-in slide-in-from-top-1 px-2.5 py-0.5 rounded-md text-[11px] font-sans flex items-center gap-1 border ${
                formatMessage.isError
                  ? 'bg-destructive/15 text-destructive border-destructive/30'
                  : 'bg-primary/15 text-primary border-primary/30'
              }`}
            >
              <span>{formatMessage.text}</span>
            </div>
          )}

          {/* Search Toggle */}
          <button
            onClick={() => setIsSearchOpen(!isSearchOpen)}
            className={`w-7 h-7 flex items-center justify-center rounded-md text-xs transition-colors cursor-pointer border ${
              isSearchOpen ? 'bg-primary text-primary-foreground border-primary' : 'bg-surface-subtle text-muted-foreground hover:text-foreground hover:bg-muted border-border'
            }`}
            title="Find and Replace (Ctrl+F)"
          >
            <Search className="w-3.5 h-3.5" />
          </button>

          {/* Editor Settings Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsSettingsOpen(!isSettingsOpen)}
              className={`w-7 h-7 flex items-center justify-center rounded-md text-xs transition-colors cursor-pointer border ${
                isSettingsOpen ? 'bg-primary text-primary-foreground border-primary' : 'bg-surface-subtle text-muted-foreground hover:text-foreground hover:bg-muted border-border'
              }`}
              title="Editor & Typography Settings"
            >
              <Settings2 className="w-3.5 h-3.5" />
            </button>

            {/* Settings Modal Popover */}
            {isSettingsOpen && (
              <div className="absolute right-0 top-9 w-72 bg-popover border border-border rounded-lg shadow-md p-4 z-50 text-xs space-y-3.5 text-popover-foreground font-sans animate-in fade-in zoom-in-95">
                <div className="flex items-center justify-between pb-2 border-b border-border">
                  <span className="font-semibold text-xs flex items-center gap-1.5 text-foreground">
                    <Settings2 className="w-3.5 h-3.5 text-primary" />
                    Editor & Format Settings
                  </span>
                  <button
                    onClick={() => setIsSettingsOpen(false)}
                    className="p-1 hover:bg-muted rounded text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Line Height Option */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                    <span>Line Height / Spacing</span>
                    <span className="font-mono tabular-nums text-primary">{currentLineHeight}x</span>
                  </div>
                  <div className="grid grid-cols-4 gap-1">
                    {(['compact', 'normal', 'relaxed', 'spacious'] as LineHeightOption[]).map(lh => (
                      <button
                        key={lh}
                        onClick={() => {
                          setLineHeight(lh);
                          localStorage.setItem('omni_editor_lineheight', lh);
                        }}
                        className={`py-1 rounded-md text-[10px] text-center border capitalize cursor-pointer transition-colors ${
                          lineHeight === lh
                            ? 'border-primary bg-primary/15 text-primary font-semibold'
                            : 'border-border bg-surface-subtle hover:bg-muted text-foreground'
                        }`}
                      >
                        {lh}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Font Size Option */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                    <span>Font Size</span>
                    <span className="font-mono tabular-nums text-primary">{fontSize}px</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        const next = Math.max(10, fontSize - 1);
                        setFontSize(next);
                        localStorage.setItem('omni_editor_fontsize', next.toString());
                      }}
                      className="p-1.5 bg-surface-subtle hover:bg-muted border border-border rounded-md cursor-pointer"
                    >
                      <ZoomOut className="w-3.5 h-3.5" />
                    </button>
                    <input
                      type="range"
                      min="10"
                      max="24"
                      value={fontSize}
                      onChange={e => {
                        const val = parseInt(e.target.value, 10);
                        setFontSize(val);
                        localStorage.setItem('omni_editor_fontsize', val.toString());
                      }}
                      className="flex-1 accent-primary h-1.5 bg-surface-elevated rounded-lg cursor-pointer"
                    />
                    <button
                      onClick={() => {
                        const next = Math.min(26, fontSize + 1);
                        setFontSize(next);
                        localStorage.setItem('omni_editor_fontsize', next.toString());
                      }}
                      className="p-1.5 bg-surface-subtle hover:bg-muted border border-border rounded-md cursor-pointer"
                    >
                      <ZoomIn className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Font Family Option */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                    <label>Monospace Font</label>
                    <span className="text-[10px] text-primary font-mono capitalize">{fontFamily}</span>
                  </div>
                  <select
                    value={fontFamily}
                    onChange={e => {
                      const f = e.target.value as FontFamilyOption;
                      setFontFamily(f);
                      localStorage.setItem('omni_editor_font', f);
                    }}
                    className="w-full bg-surface-subtle border border-border text-foreground text-xs px-2.5 py-1.5 rounded-md cursor-pointer focus:outline-none focus:border-primary"
                  >
                    <option value="jetbrains">JetBrains Mono (Default)</option>
                    <option value="fira">Fira Code (Ligatures)</option>
                    <option value="sourcecode">Source Code Pro</option>
                    <option value="robotomono">Roboto Mono</option>
                    <option value="ibmplex">IBM Plex Mono</option>
                    <option value="inconsolata">Inconsolata</option>
                    <option value="spacemono">Space Mono</option>
                    <option value="cascadia">Cascadia Code</option>
                    <option value="consolas">Consolas / Monaco</option>
                    <option value="system">System Monospace</option>
                  </select>

                  {/* Live Font Preview Box */}
                  <div
                    className="mt-1 px-2.5 py-1.5 bg-[#161A22] border border-border rounded-md text-xs text-primary overflow-hidden text-ellipsis whitespace-nowrap"
                    style={{
                      fontFamily: currentFontFamily,
                      fontSize: `${Math.min(14, fontSize)}px`,
                      fontVariantLigatures: fontLigatures ? 'normal' : 'none'
                    }}
                  >
                    const render = () =&gt; &#123; return true; &#125;;
                  </div>
                </div>

                {/* Tab Width & Features */}
                <div className="grid grid-cols-3 gap-2 pt-1.5 border-t border-border">
                  <div className="space-y-1">
                    <span className="text-[11px] text-muted-foreground">Tab Indent</span>
                    <select
                      value={tabWidth}
                      onChange={e => setTabWidth(parseInt(e.target.value, 10))}
                      className="w-full bg-surface-subtle border border-border text-foreground text-xs px-2 py-1 rounded-md cursor-pointer"
                    >
                      <option value={2}>2 Spaces</option>
                      <option value={4}>4 Spaces</option>
                      <option value={8}>8 Spaces</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[11px] text-muted-foreground">Ligatures</span>
                    <button
                      onClick={() => setFontLigatures(!fontLigatures)}
                      className={`w-full py-1 rounded-md text-xs font-medium border text-center cursor-pointer transition-colors ${
                        fontLigatures
                          ? 'bg-primary/15 border-primary text-primary'
                          : 'bg-surface-subtle border-border text-muted-foreground'
                      }`}
                    >
                      {fontLigatures ? 'On' : 'Off'}
                    </button>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[11px] text-muted-foreground">Word Wrap</span>
                    <button
                      onClick={() => setWordWrap(!wordWrap)}
                      className={`w-full py-1 rounded-md text-xs font-medium border text-center cursor-pointer transition-colors ${
                        wordWrap
                          ? 'bg-primary/15 border-primary text-primary'
                          : 'bg-surface-subtle border-border text-muted-foreground'
                      }`}
                    >
                      {wordWrap ? 'On' : 'Off'}
                    </button>
                  </div>
                </div>

                {/* Read-Only mode toggle */}
                <div className="flex items-center justify-between pt-2 border-t border-border">
                  <span className="text-[11px] text-muted-foreground">Read-Only View</span>
                  <input
                    type="checkbox"
                    checked={isReadOnly}
                    onChange={e => setIsReadOnly(e.target.checked)}
                    className="accent-primary cursor-pointer"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Copy Button */}
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 bg-primary hover:bg-primary/90 text-primary-foreground px-2.5 h-7 rounded-md text-xs font-medium transition-colors cursor-pointer"
            title="Copy all code to clipboard"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      </div>

      {/* 2. Floating / Docked Find & Replace Bar */}
      {isSearchOpen && (
        <div className="flex flex-wrap items-center justify-between px-3 py-1.5 bg-card border-b border-border z-20 text-xs gap-2 animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-2 flex-wrap flex-1">
            {/* Find Input */}
            <div className="flex items-center bg-surface-subtle border border-border rounded-md px-2.5 h-7 text-xs focus-within:border-primary">
              <Search className="w-3.5 h-3.5 text-muted-foreground mr-1.5" />
              <input
                type="text"
                placeholder="Find in file..."
                value={searchTerm}
                onChange={e => {
                  setSearchTerm(e.target.value);
                  setActiveMatchIndex(0);
                }}
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    if (e.shiftKey) handlePrevMatch();
                    else handleNextMatch();
                  }
                  if (e.key === 'Escape') setIsSearchOpen(false);
                }}
                className="bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none w-36 md:w-52"
                autoFocus
              />
              <span className="text-[10px] text-muted-foreground font-mono tabular-nums ml-1">
                {searchMatches.length > 0 ? `${activeMatchIndex + 1}/${searchMatches.length}` : '0 results'}
              </span>
            </div>

            {/* Replace Input */}
            <div className="flex items-center bg-surface-subtle border border-border rounded-md px-2.5 h-7 text-xs focus-within:border-primary">
              <Replace className="w-3.5 h-3.5 text-muted-foreground mr-1.5" />
              <input
                type="text"
                placeholder="Replace with..."
                value={replaceTerm}
                onChange={e => setReplaceTerm(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') handleReplaceOne();
                }}
                className="bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none w-36 md:w-52"
              />
            </div>

            {/* Match Navigators */}
            <div className="flex items-center gap-1">
              <button
                onClick={handlePrevMatch}
                disabled={searchMatches.length === 0}
                className="w-7 h-7 flex items-center justify-center bg-surface-subtle hover:bg-muted rounded-md text-muted-foreground hover:text-foreground border border-border cursor-pointer disabled:opacity-30"
                title="Previous Match (Shift+Enter)"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleNextMatch}
                disabled={searchMatches.length === 0}
                className="w-7 h-7 flex items-center justify-center bg-surface-subtle hover:bg-muted rounded-md text-muted-foreground hover:text-foreground border border-border cursor-pointer disabled:opacity-30"
                title="Next Match (Enter)"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setIsCaseSensitive(!isCaseSensitive)}
                className={`px-2 h-7 rounded-md text-[10px] font-bold border cursor-pointer ${
                  isCaseSensitive ? 'bg-primary/15 text-primary border-primary' : 'bg-surface-subtle text-muted-foreground hover:text-foreground border-border'
                }`}
                title="Match Case (Aa)"
              >
                Aa
              </button>
            </div>

            {/* Replace Buttons */}
            <div className="flex items-center gap-1">
              <button
                onClick={handleReplaceOne}
                disabled={searchMatches.length === 0 || isReadOnly}
                className="px-2.5 h-7 bg-surface-subtle hover:bg-muted text-foreground border border-border rounded-md text-[11px] cursor-pointer disabled:opacity-30"
              >
                Replace
              </button>
              <button
                onClick={handleReplaceAll}
                disabled={searchMatches.length === 0 || isReadOnly}
                className="px-2.5 h-7 bg-surface-subtle hover:bg-muted text-foreground border border-border rounded-md text-[11px] cursor-pointer disabled:opacity-30"
              >
                Replace All
              </button>
            </div>
          </div>

          <button
            onClick={() => setIsSearchOpen(false)}
            className="p-1 hover:bg-muted rounded text-muted-foreground hover:text-foreground cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 3. Main Synchronized Code Editor Area */}
      <div className="flex-1 flex min-h-0 min-w-0 relative overflow-hidden bg-[#161A22]">
        {/* Line Numbers Gutter */}
        {showLineNumbers && (
          <div
            ref={gutterRef}
            className="select-none text-right pr-3 pl-2 py-3 text-zinc-500 border-r border-zinc-800/80 font-mono tabular-nums overflow-hidden shrink-0 bg-[#12151C] z-10"
            style={{
              fontSize: `${fontSize}px`,
              lineHeight: currentLineHeight,
              fontFamily: currentFontFamily,
              width: `${Math.max(48, (totalLines.toString().length + 2) * 10)}px`
            }}
          >
            {lines.map((_, idx) => {
              const lineNum = idx + 1;
              const isCurrentLine = cursorPos.line === lineNum;
              const isMatchLine = searchMatches.some(m => m.line === lineNum);

              return (
                <div
                  key={idx}
                  className={`transition-colors ${
                    isCurrentLine ? 'text-primary font-semibold' : isMatchLine ? 'text-amber-400 font-semibold' : ''
                  }`}
                >
                  {lineNum}
                </div>
              );
            })}
          </div>
        )}

        {/* Code Canvas Stack */}
        <div className="flex-1 relative min-h-0 min-w-0 overflow-hidden">
          {/* Syntax Highlight Visual Layer (Background) */}
          <div
            ref={highlightLayerRef}
            className={`absolute inset-0 p-3 overflow-hidden pointer-events-none ${
              wordWrap ? 'whitespace-pre-wrap break-all' : 'whitespace-pre'
            }`}
            style={{
              fontSize: `${fontSize}px`,
              lineHeight: currentLineHeight,
              fontFamily: currentFontFamily,
              fontVariantLigatures: fontLigatures ? 'normal' : 'none',
              tabSize: tabWidth
            }}
          >
            <pre
              className="m-0 p-0 !bg-transparent"
              style={{
                fontFamily: currentFontFamily,
                fontSize: `${fontSize}px`,
                lineHeight: currentLineHeight,
                fontVariantLigatures: fontLigatures ? 'normal' : 'none',
                tabSize: tabWidth
              }}
              dangerouslySetInnerHTML={{ __html: highlightedCode + '\n' }}
            />
          </div>

          {/* Interactive Editable Code Textarea (Foreground with transparent text) */}
          <textarea
            ref={textareaRef}
            value={code}
            readOnly={isReadOnly}
            onChange={e => handleCodeChange(e.target.value)}
            onScroll={handleScroll}
            onClick={updateCursorStats}
            onKeyUp={updateCursorStats}
            onSelect={updateCursorStats}
            onKeyDown={handleKeyDown}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            className={`absolute inset-0 w-full h-full p-3 bg-transparent text-transparent caret-primary selection:bg-primary/30 selection:text-white resize-none focus:outline-none ${
              wordWrap ? 'whitespace-pre-wrap break-all' : 'whitespace-pre overflow-auto'
            }`}
            style={{
              fontSize: `${fontSize}px`,
              lineHeight: currentLineHeight,
              fontFamily: currentFontFamily,
              fontVariantLigatures: fontLigatures ? 'normal' : 'none',
              tabSize: tabWidth
            }}
          />
        </div>
      </div>

      {/* 4. Interactive Sandbox Execution Console Drawer */}
      {isConsoleOpen && (
        <div className="border-t border-zinc-800 bg-[#0B0D11] text-zinc-200 flex flex-col shrink-0 max-h-72 z-30 transition-all">
          <div className="flex items-center justify-between px-3 py-1.5 bg-[#12151C] border-b border-zinc-800 text-xs font-mono select-none">
            <div className="flex items-center gap-2">
              <Terminal className="w-3.5 h-3.5 text-emerald-400" />
              <span className="font-semibold text-zinc-200">Execution Output</span>

              <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 border border-zinc-700">
                {selectedRunner}
              </span>

              {executionTime !== null && (
                <span className="flex items-center gap-1 text-[10px] font-mono tabular-nums text-zinc-400 bg-zinc-800 px-2 py-0.5 rounded">
                  <Clock className="w-3 h-3 text-emerald-400" />
                  {executionTime.toFixed(1)} ms
                </span>
              )}

              {executionStatus === 'success' && (
                <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1">
                  <Check className="w-3 h-3" /> Ready
                </span>
              )}
              {executionStatus === 'error' && (
                <span className="text-[10px] text-red-400 font-semibold flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> Error
                </span>
              )}
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={handleRunCode}
                className="p-1 hover:bg-zinc-800 rounded text-zinc-400 hover:text-emerald-400 cursor-pointer"
                title="Re-run code (Ctrl+Enter)"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setConsoleLogs([])}
                className="p-1 hover:bg-zinc-800 rounded text-zinc-400 hover:text-zinc-200 cursor-pointer"
                title="Clear console output"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setIsConsoleOpen(false)}
                className="p-1 hover:bg-zinc-800 rounded text-zinc-400 hover:text-zinc-200 cursor-pointer"
                title="Close console"
              >
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="p-3 overflow-y-auto max-h-56 font-mono text-xs space-y-2 select-text">
            {consoleLogs.length === 0 ? (
              <div className="text-zinc-500 italic">No output. Press &quot;Run Code&quot; to execute.</div>
            ) : (
              consoleLogs.map(log => {
                const badgeColor = {
                  log: 'bg-zinc-800 text-zinc-300 border-zinc-700',
                  info: 'bg-blue-950/60 text-blue-300 border-blue-800',
                  warn: 'bg-amber-950/60 text-amber-300 border-amber-800',
                  error: 'bg-red-950/60 text-red-300 border-red-800',
                  return: 'bg-emerald-950/60 text-emerald-300 border-emerald-800',
                  table: 'bg-sky-950/60 text-sky-300 border-sky-800'
                }[log.type] || 'bg-zinc-800 text-zinc-300 border-zinc-700';

                return (
                  <div key={log.id} className="space-y-1">
                    <div className="flex items-start gap-2 leading-relaxed">
                      <span className="text-[10px] text-zinc-500 tabular-nums shrink-0 select-none pt-0.5">{log.time}</span>
                      <span className={`text-[9px] uppercase px-1.5 py-0.2 rounded border font-semibold shrink-0 select-none ${badgeColor}`}>
                        {log.type}
                      </span>
                      <pre className="text-zinc-200 whitespace-pre-wrap break-all flex-1 font-mono text-xs m-0">
                        {log.content}
                      </pre>
                    </div>

                    {/* Rich Data Table Rendering (if tableData provided) */}
                    {log.tableData && log.tableData.columns && (
                      <div className="ml-16 my-1.5 overflow-x-auto border border-zinc-800 rounded-lg max-h-48">
                        <table className="w-full text-left border-collapse text-[11px] font-mono tabular-nums">
                          <thead>
                            <tr className="bg-[#12151C] text-zinc-300 border-b border-zinc-800">
                              {log.tableData.columns.map((col: string, i: number) => (
                                <th key={i} className="p-1.5 px-2.5 font-semibold text-zinc-400">
                                  {col}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {log.tableData.rows.map((row: string[], ri: number) => (
                              <tr key={ri} className="border-b border-zinc-800/60 hover:bg-zinc-900/50">
                                {row.map((cell: string, ci: number) => (
                                  <td key={ci} className="p-1.5 px-2.5 text-zinc-200">
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* 5. Status Bar Footer */}
      <footer className="flex items-center justify-between px-3 py-1 bg-card border-t border-border text-[11px] text-muted-foreground select-none shrink-0 font-mono tabular-nums z-20">
        <div className="flex items-center gap-3">
          <span>Ln {cursorPos.line}, Col {cursorPos.col}</span>
          {cursorPos.selectionLength > 0 && (
            <span className="text-primary font-semibold">({cursorPos.selectionLength} chars selected)</span>
          )}
          <span className="hidden md:inline">{code.length.toLocaleString()} chars</span>
          <span className="hidden md:inline">{totalLines.toLocaleString()} lines</span>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden sm:inline">Spaces: {tabWidth}</span>
          <span className="hidden sm:inline">UTF-8</span>
          <span className="hidden sm:inline">{lineHeight} spacing</span>
          <span className="capitalize text-foreground font-semibold">{language}</span>
          {isReadOnly && (
            <span className="text-amber-500 font-semibold flex items-center gap-1">
              <Eye className="w-3 h-3" /> Read-Only
            </span>
          )}
        </div>
      </footer>
    </div>
  );
};
