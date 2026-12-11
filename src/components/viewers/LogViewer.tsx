/**
 * @license Apache-2.0
 * Developer: Suhail Akhtar (https://suhail.top)
 */

import React, { useState, useMemo } from 'react';
import { Terminal, Search, AlertCircle, AlertTriangle, Info, CheckCircle, Bug, WrapText } from 'lucide-react';

interface LogViewerProps {
  textContent?: string;
  filename: string;
}

type LogLevel = 'ALL' | 'ERROR' | 'WARN' | 'INFO' | 'DEBUG' | 'SUCCESS';

interface LogEntry {
  id: number;
  raw: string;
  lowerRaw: string;
  level: LogLevel;
  timestamp?: string;
  message: string;
}

const LOGS_PER_PAGE = 500;

export const LogViewer: React.FC<LogViewerProps> = ({ textContent = '', filename }) => {
  const [selectedLevel, setSelectedLevel] = useState<LogLevel>('ALL');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [wrapLines, setWrapLines] = useState<boolean>(true);
  const [page, setPage] = useState<number>(0);

  const parsedLogs = useMemo(() => {
    if (!textContent) return [];
    const lines = textContent.split('\n');
    return lines.map((line, idx): LogEntry => {
      const upper = line.toUpperCase();
      let level: LogLevel = 'INFO';
      if (upper.includes('ERROR') || upper.includes('FATAL') || upper.includes('FAIL') || upper.includes('EXCEPTION')) {
        level = 'ERROR';
      } else if (upper.includes('WARN') || upper.includes('WARNING')) {
        level = 'WARN';
      } else if (upper.includes('DEBUG') || upper.includes('TRACE')) {
        level = 'DEBUG';
      } else if (upper.includes('SUCCESS') || upper.includes('OK') || upper.includes('PASSED')) {
        level = 'SUCCESS';
      }

      const timeMatch = line.match(/\d{4}-\d{2}-\d{2}[T\s]\d{2}:\d{2}:\d{2}(\.\d+)?|\d{2}:\d{2}:\d{2}/);
      return {
        id: idx + 1,
        raw: line,
        lowerRaw: line.toLowerCase(),
        level,
        timestamp: timeMatch ? timeMatch[0] : undefined,
        message: line,
      };
    });
  }, [textContent]);

  const counts = useMemo(() => {
    const c = { ALL: parsedLogs.length, ERROR: 0, WARN: 0, INFO: 0, DEBUG: 0, SUCCESS: 0 };
    for (let i = 0; i < parsedLogs.length; i++) {
      const lvl = parsedLogs[i].level;
      if (lvl in c) c[lvl]++;
    }
    return c;
  }, [parsedLogs]);

  const filteredLogs = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return parsedLogs.filter((entry) => {
      if (selectedLevel !== 'ALL' && entry.level !== selectedLevel) return false;
      if (q) return entry.lowerRaw.includes(q);
      return true;
    });
  }, [parsedLogs, selectedLevel, searchTerm]);

  const totalPages = Math.max(1, Math.ceil(filteredLogs.length / LOGS_PER_PAGE));
  const safePage = Math.min(page, totalPages - 1);
  const visibleLogs = useMemo(() => {
    const start = safePage * LOGS_PER_PAGE;
    return filteredLogs.slice(start, start + LOGS_PER_PAGE);
  }, [filteredLogs, safePage]);

  const getLevelBadge = (level: LogLevel) => {
    switch (level) {
      case 'ERROR':
        return (
          <span className="bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/25 px-1.5 py-0.5 rounded-sm text-[10px] font-semibold flex items-center gap-1 shrink-0">
            <AlertCircle className="w-2.5 h-2.5" /> ERR
          </span>
        );
      case 'WARN':
        return (
          <span className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/25 px-1.5 py-0.5 rounded-sm text-[10px] font-semibold flex items-center gap-1 shrink-0">
            <AlertTriangle className="w-2.5 h-2.5" /> WARN
          </span>
        );
      case 'DEBUG':
        return (
          <span className="bg-muted text-muted-foreground border border-border px-1.5 py-0.5 rounded-sm text-[10px] font-semibold flex items-center gap-1 shrink-0">
            <Bug className="w-2.5 h-2.5" /> DBG
          </span>
        );
      case 'SUCCESS':
        return (
          <span className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 px-1.5 py-0.5 rounded-sm text-[10px] font-semibold flex items-center gap-1 shrink-0">
            <CheckCircle className="w-2.5 h-2.5" /> OK
          </span>
        );
      default:
        return (
          <span className="bg-primary/10 text-primary border border-primary/25 px-1.5 py-0.5 rounded-sm text-[10px] font-semibold flex items-center gap-1 shrink-0">
            <Info className="w-2.5 h-2.5" /> INFO
          </span>
        );
    }
  };

  return (
    <div className="flex flex-col flex-1 h-full min-h-0 min-w-0 bg-background text-foreground font-mono text-xs overflow-hidden">
      {/* Top Controls Bar */}
      <div className="min-h-9 px-3 py-1.5 bg-surface-subtle border-b border-border flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <Terminal className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          <span className="font-medium text-foreground truncate">{filename}</span>
          <span className="text-[11px] text-muted-foreground font-mono tabular-nums bg-background px-1.5 py-0.5 rounded-sm border border-border whitespace-nowrap">
            {filteredLogs.length.toLocaleString()} / {parsedLogs.length.toLocaleString()}
          </span>
        </div>

        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
          {(['ALL', 'ERROR', 'WARN', 'INFO', 'DEBUG', 'SUCCESS'] as LogLevel[]).map((lvl) => (
            <button
              key={lvl}
              onClick={() => setSelectedLevel(lvl)}
              className={`h-6 px-2 rounded-sm text-[11px] font-medium transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 border ${
                selectedLevel === lvl
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-background hover:bg-muted text-muted-foreground hover:text-foreground border-border'
              }`}
            >
              <span>{lvl}</span>
              <span className="opacity-70 text-[10px] tabular-nums">{counts[lvl]}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <div className="flex items-center h-6.5 bg-background px-2 rounded-md border border-border text-xs focus-within:border-primary/60">
            <Search className="w-3 h-3 text-muted-foreground mr-1.5" />
            <input
              type="text"
              placeholder="Filter output..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-transparent text-foreground placeholder:text-muted-foreground/70 focus:outline-none w-32 sm:w-40 text-xs font-mono"
            />
          </div>
          <button
            onClick={() => setWrapLines(!wrapLines)}
            className={`h-6.5 px-2 rounded-md text-xs font-medium transition-colors cursor-pointer border flex items-center gap-1 whitespace-nowrap shrink-0 ${
              wrapLines
                ? 'bg-primary/10 text-primary border-primary/30'
                : 'bg-background text-muted-foreground border-border hover:text-foreground'
            }`}
          >
            <WrapText className="w-3.5 h-3.5" />
            <span>Wrap</span>
          </button>
        </div>
      </div>

      {/* Log Terminal List */}
      <div className="flex-1 min-h-0 overflow-auto p-3 space-y-0.5 bg-background">
        {visibleLogs.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">
            No log entries match the selected filters.
          </div>
        ) : (
          visibleLogs.map((log) => (
            <div
              key={log.id}
              className={`flex items-start gap-2 py-1 px-2 rounded-sm hover:bg-muted/50 transition-colors ${
                log.level === 'ERROR'
                  ? 'bg-red-500/5'
                  : log.level === 'WARN'
                  ? 'bg-amber-500/5'
                  : ''
              }`}
            >
              <span className="text-muted-foreground/60 select-none w-10 shrink-0 text-right pr-1 text-[11px] font-mono tabular-nums">
                {log.id}
              </span>
              {getLevelBadge(log.level)}
              {log.timestamp && (
                <span className="text-muted-foreground shrink-0 text-[11px] tabular-nums">{log.timestamp}</span>
              )}
              <span
                className={`flex-1 min-w-0 ${
                  wrapLines ? 'whitespace-pre-wrap break-words' : 'whitespace-nowrap overflow-x-auto'
                } ${
                  log.level === 'ERROR'
                    ? 'text-red-600 dark:text-red-300 font-medium'
                    : log.level === 'WARN'
                    ? 'text-amber-700 dark:text-amber-300'
                    : 'text-foreground'
                }`}
              >
                {log.message}
              </span>
            </div>
          ))
        )}
      </div>

      {/* Pagination Bar for Large Log Files */}
      {filteredLogs.length > LOGS_PER_PAGE && (
        <div className="h-7 px-3 border-t border-border bg-card flex items-center justify-between text-[11px] text-muted-foreground font-mono tabular-nums shrink-0">
          <span>
            Showing {(safePage * LOGS_PER_PAGE + 1).toLocaleString()}–{Math.min((safePage + 1) * LOGS_PER_PAGE, filteredLogs.length).toLocaleString()} of {filteredLogs.length.toLocaleString()} lines
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage === 0}
              onClick={() => setPage(p => Math.max(0, p - 1))}
              className="px-2 py-0.5 rounded border border-border bg-surface-subtle text-foreground disabled:opacity-40 cursor-pointer"
            >
              Prev
            </button>
            <span>
              {safePage + 1} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages - 1}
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
