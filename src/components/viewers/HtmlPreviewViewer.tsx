/**
 * @license Apache-2.0
 * Developer: Suhail Akhtar (https://suhail.top)
 */

import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Globe,
  Code,
  Layout,
  Smartphone,
  Tablet,
  Monitor,
  RefreshCw,
  ExternalLink,
  Copy,
  Check,
  Download,
  Terminal,
  ChevronDown,
  ChevronRight,
  Layers,
  Search,
  Eye,
  Columns
} from 'lucide-react';
import hljs from 'highlight.js';
import 'highlight.js/styles/atom-one-dark.css';

interface HtmlPreviewViewerProps {
  textContent?: string;
  filename: string;
  onSwitchToCode?: () => void;
}

interface ConsoleMessage {
  id: string;
  type: 'log' | 'warn' | 'error' | 'info';
  message: string;
  timestamp: string;
}

export const HtmlPreviewViewer: React.FC<HtmlPreviewViewerProps> = ({
  textContent = '',
  filename,
  onSwitchToCode
}) => {
  const [viewMode, setViewMode] = useState<'preview' | 'split' | 'code' | 'dom'>('preview');
  const [viewport, setViewport] = useState<'responsive' | 'tablet' | 'mobile'>('responsive');
  const [copied, setCopied] = useState<boolean>(false);
  const [reloadKey, setReloadKey] = useState<number>(0);
  const [isConsoleOpen, setIsConsoleOpen] = useState<boolean>(false);
  const [consoleLogs, setConsoleLogs] = useState<ConsoleMessage[]>([]);
  const [domSearchTerm, setDomSearchTerm] = useState<string>('');
  const [allowScripts, setAllowScripts] = useState<boolean>(true);

  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  // Injected HTML with console interceptor
  const injectedHtml = useMemo(() => {
    if (!textContent) return '';

    // If scripts are disabled, strip script tags
    let processedContent = textContent;
    if (!allowScripts) {
      processedContent = processedContent.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '<!-- Script disabled for static preview -->');
    }

    const consoleBridgeScript = `
      <script>
        (function() {
          function sendLog(type, args) {
            try {
              var formatted = Array.prototype.slice.call(args).map(function(item) {
                if (typeof item === 'object') {
                  try { return JSON.stringify(item); } catch(e) { return String(item); }
                }
                return String(item);
              }).join(' ');
              window.parent.postMessage({
                source: 'omniview-html-preview',
                type: type,
                message: formatted,
                timestamp: new Date().toLocaleTimeString()
              }, '*');
            } catch(err) {}
          }

          var _log = console.log;
          var _warn = console.warn;
          var _error = console.error;
          var _info = console.info;

          console.log = function() { sendLog('log', arguments); _log.apply(console, arguments); };
          console.warn = function() { sendLog('warn', arguments); _warn.apply(console, arguments); };
          console.error = function() { sendLog('error', arguments); _error.apply(console, arguments); };
          console.info = function() { sendLog('info', arguments); _info.apply(console, arguments); };

          window.addEventListener('error', function(e) {
            sendLog('error', [e.message + ' at line ' + e.lineno]);
          });
        })();
      </script>
    `;

    if (processedContent.includes('<head>')) {
      return processedContent.replace('<head>', '<head>' + consoleBridgeScript);
    } else if (processedContent.includes('<html>')) {
      return processedContent.replace('<html>', '<html><head>' + consoleBridgeScript + '</head>');
    } else {
      return consoleBridgeScript + processedContent;
    }
  }, [textContent, reloadKey, allowScripts]);

  // Listen to iframe console messages
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data && event.data.source === 'omniview-html-preview') {
        setConsoleLogs(prev => [
          ...prev.slice(-99),
          {
            id: String(Date.now() + Math.random()),
            type: event.data.type || 'log',
            message: event.data.message || '',
            timestamp: event.data.timestamp || new Date().toLocaleTimeString()
          }
        ]);
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  // Highlighted code for Code tab
  const highlightedCode = useMemo(() => {
    try {
      return hljs.highlight(textContent, { language: 'html' }).value;
    } catch {
      return textContent.replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }
  }, [textContent]);

  // Parsed DOM Tree for DOM Inspector
  const parsedDomTree = useMemo(() => {
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(textContent, 'text/html');
      return doc.documentElement;
    } catch {
      return null;
    }
  }, [textContent]);

  const handleCopyHtml = () => {
    navigator.clipboard.writeText(textContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([textContent], { type: 'text/html;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename || 'preview.html';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleOpenInNewTab = () => {
    const blob = new Blob([textContent], { type: 'text/html;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  };

  return (
    <div className="flex flex-col flex-1 h-full min-h-0 min-w-0 bg-background text-foreground overflow-hidden">
      {/* Slim Top Toolbar */}
      <div className="min-h-9 px-3 py-1 bg-background border-b border-border/60 flex flex-wrap items-center justify-between gap-2 shrink-0 select-none">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex items-center gap-1.5 text-xs font-medium text-foreground min-w-0">
            <Globe className="w-3.5 h-3.5 text-primary shrink-0" />
            <span className="truncate">{filename}</span>
          </div>

          <div className="apple-segmented-track">
            <button
              onClick={() => setViewMode('preview')}
              className={`apple-segmented-item flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                viewMode === 'preview' ? 'apple-segmented-item-active' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Eye className="w-3 h-3" />
              <span>Preview</span>
            </button>
            <button
              onClick={() => setViewMode('split')}
              className={`apple-segmented-item flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                viewMode === 'split' ? 'apple-segmented-item-active' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Columns className="w-3 h-3" />
              <span>Split</span>
            </button>
            <button
              onClick={() => setViewMode('code')}
              className={`apple-segmented-item flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                viewMode === 'code' ? 'apple-segmented-item-active' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Code className="w-3 h-3" />
              <span>Source</span>
            </button>
            <button
              onClick={() => setViewMode('dom')}
              className={`apple-segmented-item flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                viewMode === 'dom' ? 'apple-segmented-item-active' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Layers className="w-3 h-3" />
              <span>DOM</span>
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {(viewMode === 'preview' || viewMode === 'split') && (
            <div className="hidden sm:flex items-center bg-background p-0.5 rounded-md border border-border">
              <button
                onClick={() => setViewport('responsive')}
                title="Desktop 100% Width"
                className={`p-1 rounded-sm transition-colors cursor-pointer ${
                  viewport === 'responsive' ? 'bg-muted text-primary' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setViewport('tablet')}
                title="Tablet 768px View"
                className={`p-1 rounded-sm transition-colors cursor-pointer ${
                  viewport === 'tablet' ? 'bg-muted text-primary' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <Tablet className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setViewport('mobile')}
                title="Mobile 375px View"
                className={`p-1 rounded-sm transition-colors cursor-pointer ${
                  viewport === 'mobile' ? 'bg-muted text-primary' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <button
            onClick={() => setIsConsoleOpen(!isConsoleOpen)}
            className={`h-6.5 flex items-center gap-1.5 px-2 rounded-md text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
              isConsoleOpen || consoleLogs.some((l) => l.type === 'error')
                ? 'bg-primary/10 text-primary border-primary/30'
                : 'bg-background text-muted-foreground border-border hover:text-foreground hover:bg-muted'
            }`}
            title="Toggle Console Log Inspector"
          >
            <Terminal className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Console</span>
            {consoleLogs.length > 0 && (
              <span
                className={`text-[10px] px-1 rounded-sm font-mono tabular-nums ${
                  consoleLogs.some((l) => l.type === 'error')
                    ? 'bg-red-500 text-white'
                    : 'bg-muted text-foreground'
                }`}
              >
                {consoleLogs.length}
              </span>
            )}
          </button>

          <button
            onClick={() => {
              setReloadKey((k) => k + 1);
              setConsoleLogs([]);
            }}
            title="Reload Preview"
            className="h-6.5 w-6.5 flex items-center justify-center bg-background hover:bg-muted text-muted-foreground hover:text-foreground rounded-md border border-border transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={handleOpenInNewTab}
            title="Open in New Tab"
            className="h-6.5 w-6.5 flex items-center justify-center bg-background hover:bg-muted text-muted-foreground hover:text-foreground rounded-md border border-border transition-colors cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={handleCopyHtml}
            className="h-6.5 flex items-center gap-1 bg-background hover:bg-muted text-foreground px-2 rounded-md text-xs font-medium border border-border transition-colors cursor-pointer whitespace-nowrap"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3 text-muted-foreground" />}
            <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy'}</span>
          </button>

          <button
            onClick={handleDownload}
            className="h-6.5 w-6.5 flex items-center justify-center bg-background hover:bg-muted text-muted-foreground hover:text-foreground rounded-md border border-border transition-colors cursor-pointer"
            title="Download HTML"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Canvas Area */}
      <div className="flex-1 flex min-h-0 min-w-0 overflow-hidden relative bg-background">
        {viewMode === 'preview' && (
          <div className="flex-1 flex flex-col items-center justify-center p-2 sm:p-4 min-h-0 min-w-0 overflow-auto bg-surface-subtle">
            <div
              className={`h-full transition-all duration-200 flex flex-col bg-white rounded-lg overflow-hidden border border-border ${
                viewport === 'mobile'
                  ? 'w-[375px] max-h-[720px]'
                  : viewport === 'tablet'
                  ? 'w-[768px] max-h-[920px]'
                  : 'w-full'
              }`}
            >
              {viewport !== 'responsive' && (
                <div className="px-3 py-1 bg-surface-subtle text-muted-foreground text-[10px] font-mono tabular-nums flex items-center justify-between select-none shrink-0 border-b border-border">
                  <span>{viewport === 'mobile' ? 'Mobile (375px)' : 'Tablet (768px)'}</span>
                  <span>Sandboxed Frame</span>
                </div>
              )}

              <iframe
                key={reloadKey}
                ref={iframeRef}
                title="HTML Live Preview"
                srcDoc={injectedHtml}
                sandbox="allow-scripts allow-forms allow-modals allow-same-origin"
                className="w-full flex-1 border-0 bg-white"
              />
            </div>
          </div>
        )}

        {viewMode === 'split' && (
          <div className="flex-1 flex flex-col md:flex-row min-h-0 min-w-0 overflow-hidden">
            <div className="w-full md:w-1/2 h-1/2 md:h-full border-b md:border-b-0 md:border-r border-border overflow-auto bg-[#161A22] p-4 text-xs font-mono">
              <pre
                className="hljs whitespace-pre-wrap leading-relaxed text-slate-100 !bg-transparent"
                dangerouslySetInnerHTML={{ __html: highlightedCode }}
              />
            </div>

            <div className="w-full md:w-1/2 h-1/2 md:h-full bg-surface-subtle p-2 overflow-hidden flex flex-col">
              <div className="w-full h-full bg-white rounded-md border border-border overflow-hidden flex flex-col">
                <iframe
                  key={reloadKey}
                  title="HTML Split Live Preview"
                  srcDoc={injectedHtml}
                  sandbox="allow-scripts allow-forms allow-modals allow-same-origin"
                  className="w-full flex-1 border-0 bg-white"
                />
              </div>
            </div>
          </div>
        )}

        {viewMode === 'code' && (
          <div className="flex-1 h-full min-h-0 overflow-auto bg-[#161A22] p-4 sm:p-5 text-xs font-mono text-slate-100">
            <pre
              className="hljs whitespace-pre-wrap leading-relaxed max-w-5xl mx-auto !bg-transparent"
              dangerouslySetInnerHTML={{ __html: highlightedCode }}
            />
          </div>
        )}

        {viewMode === 'dom' && (
          <div className="flex-1 flex flex-col h-full min-h-0 overflow-hidden bg-background p-4 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-border">
              <div className="flex items-center gap-2">
                <Layers className="w-3.5 h-3.5 text-primary" />
                <span className="text-xs font-semibold text-foreground">DOM Element Hierarchy</span>
              </div>
              <div className="flex items-center h-7 bg-surface-subtle px-2.5 rounded-md border border-border text-xs focus-within:border-primary/60">
                <Search className="w-3 h-3 text-muted-foreground mr-1.5" />
                <input
                  type="text"
                  placeholder="Filter tag or class..."
                  value={domSearchTerm}
                  onChange={(e) => setDomSearchTerm(e.target.value)}
                  className="bg-transparent text-foreground placeholder:text-muted-foreground/70 focus:outline-none w-36 text-xs font-mono"
                />
              </div>
            </div>

            <div className="flex-1 overflow-auto bg-card p-3 rounded-lg border border-border font-mono text-xs space-y-0.5">
              {parsedDomTree ? (
                <DomNodeItem node={parsedDomTree} searchTerm={domSearchTerm} />
              ) : (
                <div className="text-muted-foreground">Could not parse DOM hierarchy.</div>
              )}
            </div>
          </div>
        )}

        {isConsoleOpen && (
          <div className="absolute bottom-0 left-0 right-0 h-48 bg-card border-t border-border shadow-lg flex flex-col z-30 font-mono text-xs">
            <div className="flex items-center justify-between px-3 py-1.5 bg-surface-subtle border-b border-border select-none">
              <div className="flex items-center gap-2 tabular-nums">
                <Terminal className="w-3.5 h-3.5 text-emerald-500" />
                <span className="font-semibold text-foreground text-xs">Preview Console</span>
                <span className="text-[11px] text-muted-foreground">({consoleLogs.length})</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setConsoleLogs([])}
                  className="text-[11px] text-muted-foreground hover:text-foreground px-2 py-0.5 rounded-sm hover:bg-muted cursor-pointer"
                >
                  Clear
                </button>
                <button
                  onClick={() => setIsConsoleOpen(false)}
                  className="text-muted-foreground hover:text-foreground px-1.5 py-0.5 rounded-sm hover:bg-muted cursor-pointer"
                >
                  &times;
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-2 space-y-1 bg-background text-foreground">
              {consoleLogs.length > 0 ? (
                consoleLogs.map((log) => (
                  <div
                    key={log.id}
                    className={`flex items-start gap-2 p-1 px-2 rounded-sm text-[11px] font-mono leading-relaxed ${
                      log.type === 'error'
                        ? 'bg-red-500/10 text-red-600 dark:text-red-300 border border-red-500/20'
                        : log.type === 'warn'
                        ? 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20'
                        : 'hover:bg-muted/50'
                    }`}
                  >
                    <span className="text-muted-foreground text-[10px] shrink-0 tabular-nums">{log.timestamp}</span>
                    <span
                      className={`text-[10px] uppercase font-semibold px-1 rounded-sm shrink-0 ${
                        log.type === 'error'
                          ? 'bg-red-500/15 text-red-600 dark:text-red-400'
                          : log.type === 'warn'
                          ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                          : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      {log.type}
                    </span>
                    <span className="whitespace-pre-wrap break-all">{log.message}</span>
                  </div>
                ))
              ) : (
                <div className="text-muted-foreground italic p-4 text-center text-xs">
                  No console messages captured yet.
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const DomNodeItem: React.FC<{ node: Element; depth?: number; searchTerm?: string }> = ({
  node,
  depth = 0,
  searchTerm = '',
}) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(depth < 3);

  const tagName = node.tagName?.toLowerCase() || '';
  if (!tagName) return null;

  const children = Array.from(node.children);
  const hasChildren = children.length > 0;
  const classNames = node.className && typeof node.className === 'string' ? node.className.trim() : '';
  const idAttr = node.id || '';

  const isMatch =
    searchTerm &&
    (tagName.includes(searchTerm.toLowerCase()) ||
      classNames.toLowerCase().includes(searchTerm.toLowerCase()) ||
      idAttr.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className={`space-y-0.5 ${depth > 0 ? 'ml-4 pl-2 border-l border-border' : ''}`}>
      <div
        onClick={() => hasChildren && setIsExpanded(!isExpanded)}
        className={`flex items-center gap-1.5 py-0.5 px-1.5 rounded-sm text-xs transition-colors cursor-pointer ${
          isMatch ? 'bg-amber-500/15 text-amber-600 dark:text-amber-300 font-semibold' : 'hover:bg-muted/60'
        }`}
      >
        {hasChildren ? (
          <span className="text-muted-foreground text-[10px]">
            {isExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
          </span>
        ) : (
          <span className="w-3" />
        )}

        <span className="text-primary font-semibold">&lt;{tagName}</span>
        {idAttr && <span className="text-emerald-600 dark:text-emerald-400 font-medium">#{idAttr}</span>}
        {classNames && (
          <span className="text-sky-600 dark:text-sky-400 text-[11px] truncate max-w-[200px]">
            .{classNames.split(' ').join('.')}
          </span>
        )}
        <span className="text-primary font-semibold">&gt;</span>

        {!hasChildren && node.textContent && (
          <span className="text-muted-foreground truncate max-w-[250px] text-[11px] italic ml-1">
            "{node.textContent.trim().substring(0, 40)}"
          </span>
        )}
      </div>

      {hasChildren && isExpanded && (
        <div className="space-y-0.5">
          {children.map((child, idx) => (
            <DomNodeItem key={idx} node={child} depth={depth + 1} searchTerm={searchTerm} />
          ))}
        </div>
      )}
    </div>
  );
};
