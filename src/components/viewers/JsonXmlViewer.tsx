/**
 * @license Apache-2.0
 * Developer: Suhail Akhtar (https://suhail.top)
 */

import React, { useState, useMemo } from 'react';
import { ChevronRight, ChevronDown } from 'lucide-react';

interface JsonXmlViewerProps {
  textContent?: string;
  filename: string;
}

const MAX_CHILDREN_VISIBLE = 150;
const MAX_FORMATTED_CHARS = 500_000;

const JsonNode: React.FC<{ name?: string; value: any; isLast?: boolean; depth?: number }> = ({
  name,
  value,
  isLast = true,
  depth = 0
}) => {
  const isObject = value !== null && typeof value === 'object';
  const isArray = Array.isArray(value);
  const childCount = isObject ? (isArray ? value.length : Object.keys(value).length) : 0;

  const [expanded, setExpanded] = useState<boolean>(() => depth < 2 && childCount <= 60);
  const [visibleCount, setVisibleCount] = useState<number>(MAX_CHILDREN_VISIBLE);

  if (!isObject) {
    let valString = '';
    try {
      valString = JSON.stringify(value);
    } catch {
      valString = String(value);
    }
    let valColor = 'text-emerald-600 dark:text-emerald-400';
    if (typeof value === 'number') valColor = 'text-amber-600 dark:text-amber-400 tabular-nums';
    if (typeof value === 'boolean') valColor = 'text-sky-600 dark:text-sky-400';
    if (value === null) valColor = 'text-muted-foreground italic';

    return (
      <div className="pl-4 font-mono text-xs py-0.5 hover:bg-muted/50 rounded-sm">
        {name !== undefined && <span className="text-primary mr-1.5">"{name}":</span>}
        <span className={valColor}>{valString}</span>
        {!isLast && <span className="text-muted-foreground">,</span>}
      </div>
    );
  }

  const keys = isArray ? null : Object.keys(value);
  const renderLimit = Math.min(childCount, visibleCount);
  const remaining = childCount - renderLimit;

  return (
    <div className="pl-4 font-mono text-xs py-0.5">
      <div
        onClick={() => setExpanded(!expanded)}
        className="inline-flex items-center gap-1 cursor-pointer hover:bg-muted/60 rounded-sm px-1 text-foreground select-none"
      >
        {expanded ? (
          <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
        ) : (
          <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
        )}
        {name !== undefined && <span className="text-primary font-semibold">"{name}":</span>}
        <span className="text-muted-foreground font-semibold">{isArray ? '[' : '{'}</span>
        {!expanded && (
          <span className="text-muted-foreground text-[10px] ml-1 bg-surface-subtle border border-border px-1.5 rounded-sm tabular-nums">
            {isArray ? `${childCount.toLocaleString()} items` : `${childCount.toLocaleString()} keys`}
          </span>
        )}
        {!expanded && <span className="text-muted-foreground font-semibold">{isArray ? ']' : '}'}</span>}
      </div>

      {expanded && (
        <div className="border-l border-border ml-2">
          {isArray
            ? value.slice(0, renderLimit).map((item: any, idx: number) => (
                <JsonNode
                  key={idx}
                  value={item}
                  isLast={idx === childCount - 1}
                  depth={depth + 1}
                />
              ))
            : keys!.slice(0, renderLimit).map((key: string, idx: number) => (
                <JsonNode
                  key={key}
                  name={key}
                  value={value[key]}
                  isLast={idx === childCount - 1}
                  depth={depth + 1}
                />
              ))}

          {remaining > 0 && (
            <button
              type="button"
              onClick={() => setVisibleCount(c => c + MAX_CHILDREN_VISIBLE)}
              className="ml-4 my-1 px-2 py-0.5 text-[11px] font-mono rounded border border-border bg-surface-subtle text-primary hover:bg-muted cursor-pointer"
            >
              Show next {Math.min(remaining, MAX_CHILDREN_VISIBLE)} ({remaining.toLocaleString()} remaining)
            </button>
          )}
        </div>
      )}

      {expanded && (
        <div className="pl-4 text-muted-foreground font-semibold">
          {isArray ? ']' : '}'}
          {!isLast && <span>,</span>}
        </div>
      )}
    </div>
  );
};

export const JsonXmlViewer: React.FC<JsonXmlViewerProps> = ({ textContent = '' }) => {
  const [viewMode, setViewMode] = useState<'tree' | 'formatted'>('tree');

  const { parsedJson, parseWarning } = useMemo(() => {
    if (!textContent) return { parsedJson: null, parseWarning: null };
    try {
      return { parsedJson: JSON.parse(textContent), parseWarning: null };
    } catch {
      // Avoid expensive line splitting if a huge malformed file is opened
      if (textContent.length > 2 * 1024 * 1024) {
        return { parsedJson: null, parseWarning: 'Large file is not valid JSON — displaying raw text excerpt.' };
      }
      try {
        const lines = textContent.split('\n');
        const kvObj: Record<string, any> = {};
        let hasKv = false;
        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed || trimmed.startsWith('#') || trimmed.startsWith('//') || trimmed.startsWith(';')) continue;
          const eqIdx = trimmed.indexOf('=');
          const colonIdx = trimmed.indexOf(':');
          const splitIdx = eqIdx !== -1 ? eqIdx : colonIdx;
          if (splitIdx > 0) {
            const key = trimmed.slice(0, splitIdx).trim();
            let val: any = trimmed.slice(splitIdx + 1).trim();
            if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
              val = val.slice(1, -1);
            } else if (val === 'true') val = true;
            else if (val === 'false') val = false;
            else if (!isNaN(Number(val)) && val !== '') val = Number(val);
            kvObj[key] = val;
            hasKv = true;
          }
        }
        if (hasKv && Object.keys(kvObj).length > 0) return { parsedJson: kvObj, parseWarning: null };
      } catch {}
      return { parsedJson: null, parseWarning: null };
    }
  }, [textContent]);

  const formattedString = useMemo(() => {
    if (!parsedJson || viewMode !== 'formatted') return '';
    try {
      const full = JSON.stringify(parsedJson, null, 2);
      if (full.length > MAX_FORMATTED_CHARS) {
        return `${full.slice(0, MAX_FORMATTED_CHARS)}\n\n... [Truncated formatted output after ${MAX_FORMATTED_CHARS.toLocaleString()} chars for UI responsiveness]`;
      }
      return full;
    } catch {
      return textContent.slice(0, MAX_FORMATTED_CHARS);
    }
  }, [parsedJson, viewMode, textContent]);

  return (
    <div className="flex flex-col flex-1 h-full min-h-0 min-w-0 bg-background text-foreground overflow-hidden">
      {/* Quiet View Switch Strip */}
      <div className="h-8 px-4 border-b border-border/50 flex items-center justify-between gap-2 shrink-0">
        <span className="text-[11px] font-mono text-muted-foreground truncate">
          {parseWarning || (parsedJson ? 'Structured Node Tree' : 'Raw Key-Value Text')}
        </span>

        <div className="apple-segmented-track">
          <button
            type="button"
            onClick={() => setViewMode('tree')}
            className={`apple-segmented-item cursor-pointer whitespace-nowrap ${
              viewMode === 'tree' ? 'apple-segmented-item-active' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Tree
          </button>
          <button
            type="button"
            onClick={() => setViewMode('formatted')}
            className={`apple-segmented-item cursor-pointer whitespace-nowrap ${
              viewMode === 'formatted' ? 'apple-segmented-item-active' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Formatted
          </button>
        </div>
      </div>

      {/* Main Tree / Formatted Body */}
      <div className="flex-1 min-h-0 min-w-0 overflow-auto bg-background p-4">
        {parsedJson ? (
          viewMode === 'tree' ? (
            <JsonNode value={parsedJson} depth={0} />
          ) : (
            <pre className="text-xs font-mono text-foreground leading-relaxed whitespace-pre-wrap">
              {formattedString}
            </pre>
          )
        ) : (
          <pre className="text-xs font-mono text-foreground whitespace-pre-wrap">
            {textContent.length > MAX_FORMATTED_CHARS
              ? `${textContent.slice(0, MAX_FORMATTED_CHARS)}\n\n... [Truncated after ${MAX_FORMATTED_CHARS.toLocaleString()} chars]`
              : textContent}
          </pre>
        )}
      </div>
    </div>
  );
};
