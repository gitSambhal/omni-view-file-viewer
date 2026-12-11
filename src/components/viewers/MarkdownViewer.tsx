/**
 * @license Apache-2.0
 * Developer: Suhail Akhtar (https://suhail.top)
 */

import React, { useState, useMemo, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Eye, Code, Columns2 } from 'lucide-react';

interface MarkdownViewerProps {
  textContent?: string;
  filename: string;
}

const SAFE_MARKDOWN_CHAR_LIMIT = 350_000;

export const MarkdownViewer: React.FC<MarkdownViewerProps> = ({ textContent = '' }) => {
  const [content, setContent] = useState<string>(textContent);
  const [mode, setMode] = useState<'preview' | 'split' | 'raw'>('preview');
  const [forceFullRender, setForceFullRender] = useState<boolean>(false);

  useEffect(() => {
    setContent(textContent);
    setForceFullRender(false);
  }, [textContent]);

  const wordCount = useMemo(() => {
    const trimmed = content.trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
  }, [content]);

  const isOversizedMarkdown = content.length > SAFE_MARKDOWN_CHAR_LIMIT && !forceFullRender;
  const markdownPreviewSource = isOversizedMarkdown
    ? content.slice(0, SAFE_MARKDOWN_CHAR_LIMIT)
    : content;

  return (
    <div className="flex flex-col flex-1 h-full min-h-0 min-w-0 bg-background text-foreground overflow-hidden font-sans">
      {/* Quiet View Mode Strip (blends directly into reading canvas) */}
      <div className="h-8 px-4 border-b border-border/50 flex items-center justify-between gap-2 shrink-0">
        <span className="text-[11px] font-mono tabular-nums text-muted-foreground">
          {wordCount.toLocaleString()} words · {Math.max(1, Math.ceil(wordCount / 200))} min read
        </span>

        <div className="apple-segmented-track">
          <button
            type="button"
            onClick={() => setMode('preview')}
            className={`apple-segmented-item flex items-center gap-1 cursor-pointer whitespace-nowrap ${
              mode === 'preview' ? 'apple-segmented-item-active' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Eye className="w-3 h-3" />
            <span>Preview</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('split')}
            className={`apple-segmented-item flex items-center gap-1 cursor-pointer whitespace-nowrap ${
              mode === 'split' ? 'apple-segmented-item-active' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Columns2 className="w-3 h-3" />
            <span>Split</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('raw')}
            className={`apple-segmented-item flex items-center gap-1 cursor-pointer whitespace-nowrap ${
              mode === 'raw' ? 'apple-segmented-item-active' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Code className="w-3 h-3" />
            <span>Source</span>
          </button>
        </div>
      </div>

      {isOversizedMarkdown && mode !== 'raw' && (
        <div className="h-7 px-4 bg-surface-subtle border-b border-border flex items-center justify-between gap-2 text-[11px] text-muted-foreground shrink-0">
          <span className="truncate">
            Rendered preview capped at first 350 KB ({content.length.toLocaleString()} chars total) to keep scrolling smooth.
          </span>
          <button
            type="button"
            onClick={() => setForceFullRender(true)}
            className="text-primary hover:underline font-medium shrink-0 cursor-pointer"
          >
            Render full document
          </button>
        </div>
      )}

      {/* Main Markdown Body */}
      <div className="flex-1 min-h-0 min-w-0 overflow-hidden bg-background flex">
        {(mode === 'raw' || mode === 'split') && (
          <div className={`${mode === 'split' ? 'w-1/2 border-r border-border' : 'w-full'} flex flex-col h-full min-h-0 min-w-0 bg-background`}>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full h-full p-5 md:p-6 bg-transparent text-foreground font-mono text-[12.5px] focus:outline-none resize-none leading-relaxed"
              placeholder="Type Markdown content here..."
            />
          </div>
        )}

        {(mode === 'preview' || mode === 'split') && (
          <div className={`${mode === 'split' ? 'w-1/2' : 'w-full'} h-full min-h-0 min-w-0 overflow-auto px-6 py-8 md:px-12 md:py-10 bg-background`}>
            <article className="w-full max-w-[740px] mx-auto text-foreground">
              <div className="markdown-body max-w-none break-words overflow-x-auto">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {markdownPreviewSource}
                </ReactMarkdown>
              </div>
            </article>
          </div>
        )}
      </div>
    </div>
  );
};
