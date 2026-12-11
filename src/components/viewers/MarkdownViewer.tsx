/**
 * @license Apache-2.0
 * Developer: Suhail Akhtar (https://suhail.top)
 */

import React, { useState, useMemo, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import hljs from 'highlight.js';
import 'highlight.js/styles/atom-one-dark.css';
import { Eye, Code, Columns2, Copy, Check } from 'lucide-react';

interface MarkdownViewerProps {
  textContent?: string;
  filename: string;
}

const textOf = (node: React.ReactNode): string => {
  if (node == null || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join('');
  if (React.isValidElement(node)) return textOf((node.props as { children?: React.ReactNode }).children);
  return '';
};

const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .trim()
    .replace(/\s+/g, '-');

/** Headings (levels 1 to 3) outside fenced code, for the outline rail. */
const extractOutline = (source: string) => {
  const items: Array<{ level: number; text: string; id: string }> = [];
  let inFence = false;
  for (const line of source.split('\n')) {
    if (/^\s*(```|~~~)/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const m = /^(#{1,3})\s+(.+?)\s*#*\s*$/.exec(line);
    if (m) {
      const text = m[2].replace(/[*_`]|\[([^\]]*)\]\([^)]*\)/g, '$1');
      items.push({ level: m[1].length, text, id: slugify(text) });
    }
  }
  return items;
};

const CodeBlock: React.FC<{ language: string; code: string }> = ({ language, code }) => {
  const [copied, setCopied] = useState(false);
  const html = useMemo(() => {
    try {
      return language && hljs.getLanguage(language)
        ? hljs.highlight(code, { language }).value
        : hljs.highlightAuto(code).value;
    } catch {
      return code.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    }
  }, [code, language]);

  return (
    <div className="md-code group">
      <div className="md-code-bar">
        <span>{language || 'text'}</span>
        <button
          type="button"
          onClick={() => {
            navigator.clipboard?.writeText(code).then(() => {
              setCopied(true);
              setTimeout(() => setCopied(false), 1400);
            });
          }}
          aria-label="Copy code"
        >
          {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre>
        <code className="hljs" dangerouslySetInnerHTML={{ __html: html }} />
      </pre>
    </div>
  );
};

const heading =
  (Tag: 'h1' | 'h2' | 'h3') =>
  ({ children }: { children?: React.ReactNode }) =>
    React.createElement(Tag, { id: slugify(textOf(children)) }, children);

const MARKDOWN_COMPONENTS = {
  h1: heading('h1'),
  h2: heading('h2'),
  h3: heading('h3'),
  pre: ({ children }: { children?: React.ReactNode }) => <>{children}</>,
  code: ({ className, children }: { className?: string; children?: React.ReactNode }) => {
    const text = textOf(children);
    const lang = /language-([\w+-]+)/.exec(className || '')?.[1];
    if (lang || text.includes('\n')) {
      return <CodeBlock language={lang || ''} code={text.replace(/\n$/, '')} />;
    }
    return <code>{children}</code>;
  },
  a: ({ href, children }: { href?: string; children?: React.ReactNode }) => (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  )
};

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

  const outline = useMemo(() => extractOutline(content), [content]);
  const [activeId, setActiveId] = useState<string>('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = scrollRef.current;
    if (!root || outline.length < 2) return;
    const targets = outline.map(o => root.querySelector<HTMLElement>(`#${CSS.escape(o.id)}`)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      entries => {
        const visible = entries.filter(e => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActiveId(visible[0].target.id);
      },
      { root, rootMargin: '0px 0px -70% 0px' }
    );
    targets.forEach(t => io.observe(t));
    return () => io.disconnect();
  }, [outline, content, mode]);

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
          <div
            ref={scrollRef}
            className={`${mode === 'split' ? 'w-1/2' : 'w-full'} h-full min-h-0 min-w-0 overflow-auto bg-background scroll-smooth`}
          >
            <div className="mx-auto flex w-full max-w-[1080px] gap-14 px-6 py-10 md:px-12 md:py-14">
              <article className="min-w-0 flex-1 max-w-[720px] mx-auto xl:mx-0">
                <div className="markdown-body break-words">
                  <ReactMarkdown remarkPlugins={[remarkGfm]} components={MARKDOWN_COMPONENTS}>
                    {markdownPreviewSource}
                  </ReactMarkdown>
                </div>
              </article>

              {mode === 'preview' && outline.length > 2 && (
                <nav aria-label="On this page" className="md-outline hidden xl:block w-52 shrink-0">
                  <ul>
                    {outline.map((o, idx) => (
                      <li key={`${o.id}-${idx}`} style={{ paddingLeft: `${(o.level - 1) * 12}px` }}>
                        <a
                          href={`#${o.id}`}
                          data-active={activeId === o.id}
                          onClick={e => {
                            e.preventDefault();
                            scrollRef.current
                              ?.querySelector(`#${CSS.escape(o.id)}`)
                              ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                          }}
                        >
                          {o.text}
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
