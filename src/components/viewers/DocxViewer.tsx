/**
 * @license Apache-2.0
 * Developer: Suhail Akhtar (https://suhail.top)
 */

import React, { useState, useEffect } from 'react';
import mammoth from 'mammoth';
import {
  FileText,
  Eye,
  Code,
  AlertCircle,
  ZoomIn,
  ZoomOut,
  Copy,
  Printer,
  Search,
  Check
} from 'lucide-react';

interface DocxViewerProps {
  arrayBuffer?: ArrayBuffer;
  textContent?: string;
  filename: string;
}

export const DocxViewer: React.FC<DocxViewerProps> = ({ arrayBuffer, textContent, filename }) => {
  const [htmlContent, setHtmlContent] = useState<string>('');
  const [rawText, setRawText] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'formatted' | 'raw'>('formatted');
  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    async function parseDocx() {
      if (!arrayBuffer || arrayBuffer.byteLength === 0) {
        if (textContent) {
          setRawText(textContent);
          setHtmlContent(`<pre class="whitespace-pre-wrap font-sans text-sm">${textContent}</pre>`);
        } else {
          setError('No document data available to display.');
        }
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        // Convert DOCX to HTML using mammoth with custom style mappings
        const result = await mammoth.convertToHtml(
          { arrayBuffer: arrayBuffer.slice(0) },
          {
            styleMap: [
              "p[style-name='Title'] => h1.docx-title:fresh",
              "p[style-name='Subtitle'] => p.docx-subtitle:fresh",
              "p[style-name='Heading 1'] => h1:fresh",
              "p[style-name='Heading 2'] => h2:fresh",
              "p[style-name='Heading 3'] => h3:fresh",
              "p[style-name='Heading 4'] => h4:fresh",
              "p[style-name='Quote'] => blockquote:fresh",
              "p[style-name='Intense Quote'] => blockquote.intense-quote:fresh"
            ],
            convertImage: ((element: any) => {
              return element.read("base64").then((imageBuffer: string) => {
                return {
                  src: "data:" + element.contentType + ";base64," + imageBuffer
                };
              });
            }) as any
          }
        );

        const textResult = await mammoth.extractRawText({ arrayBuffer });
        setHtmlContent(result.value);
        setRawText(textResult.value);
      } catch (err: any) {
        console.error('Error parsing docx:', err);
        setError('Could not render DOCX layout. Displaying raw text fallback.');
        if (textContent) {
          setRawText(textContent);
        }
      } finally {
        setLoading(false);
      }
    }

    parseDocx();
  }, [arrayBuffer, textContent]);

  const handleCopyText = () => {
    navigator.clipboard.writeText(rawText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);
    const doc = iframe.contentDocument || iframe.contentWindow?.document;
    if (doc) {
      doc.open();
      doc.write(`
        <html>
          <head>
            <title>${filename}</title>
            <style>
              body { font-family: Georgia, 'Times New Roman', serif; padding: 40px; line-height: 1.6; color: #191714; }
              h1, h2, h3 { color: #191714; }
              table { width: 100%; border-collapse: collapse; margin: 16px 0; }
              th, td { border: 1px solid #d6d0c4; padding: 8px 12px; text-align: left; }
              img { max-width: 100%; height: auto; }
            </style>
          </head>
          <body>
            ${htmlContent}
          </body>
        </html>
      `);
      doc.close();
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      } catch {
        window.print();
      }
      setTimeout(() => iframe.remove(), 1500);
    } else {
      iframe.remove();
      window.print();
    }
  };

  const wordCount = rawText ? rawText.trim().split(/\s+/).filter(Boolean).length : 0;
  const charCount = rawText ? rawText.length : 0;

  return (
    <div className="flex flex-col flex-1 h-full min-h-0 min-w-0 bg-background text-foreground overflow-hidden font-sans">
      {/* Document Sub-bar */}
      <div className="flex flex-wrap items-center justify-between px-4 py-1.5 bg-background border-b border-border/60 gap-2 shrink-0 min-h-9">
        <div className="flex items-center gap-2 text-xs text-muted-foreground whitespace-nowrap">
          <span className="font-medium text-foreground flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-primary" />
            <span>Document</span>
          </span>
          <span aria-hidden="true" className="text-border">·</span>
          <span className="hidden sm:inline tabular-nums"><strong className="font-mono text-foreground font-medium">{wordCount.toLocaleString()}</strong> words</span>
          <span aria-hidden="true" className="text-border hidden sm:inline">·</span>
          <span className="hidden sm:inline tabular-nums"><strong className="font-mono text-foreground font-medium">{charCount.toLocaleString()}</strong> chars</span>
        </div>

        {/* Search Input */}
        <div className="flex items-center gap-2 flex-1 max-w-xs mx-2">
          <div className="relative w-full">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
            <input
              type="text"
              placeholder="Search in document..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full h-7 pl-8 pr-3 bg-surface-subtle text-xs text-foreground placeholder:text-muted-foreground rounded-md border border-border focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
        </div>

        {/* Controls & Mode switch */}
        <div className="flex items-center gap-1.5 shrink-0">
          {viewMode === 'formatted' && (
            <div className="flex items-center bg-surface-subtle rounded-md border border-border p-0.5 shrink-0">
              <button
                onClick={() => setZoomLevel(z => Math.max(50, z - 10))}
                className="p-1 hover:bg-card rounded text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
                title="Zoom Out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="text-[11px] font-mono tabular-nums text-foreground w-10 text-center">
                {zoomLevel}%
              </span>
              <button
                onClick={() => setZoomLevel(z => Math.min(200, z + 10))}
                className="p-1 hover:bg-card rounded text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
                title="Zoom In"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <button
            onClick={handleCopyText}
            className="flex items-center gap-1 px-2 h-7 bg-surface-subtle hover:bg-muted text-foreground rounded-md border border-border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
            title="Copy plain text"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5 text-muted-foreground" />}
            <span className="hidden md:inline">{copied ? 'Copied' : 'Copy'}</span>
          </button>

          <button
            onClick={handlePrint}
            className="flex items-center gap-1 px-2 h-7 bg-surface-subtle hover:bg-muted text-foreground rounded-md border border-border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
            title="Print Document"
          >
            <Printer className="w-3.5 h-3.5 text-muted-foreground" />
            <span className="hidden md:inline">Print</span>
          </button>

          <div className="apple-segmented-track">
            <button
              onClick={() => setViewMode('formatted')}
              className={`apple-segmented-item flex items-center gap-1 cursor-pointer ${
                viewMode === 'formatted' ? 'apple-segmented-item-active' : ''
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Formatted</span>
            </button>
            <button
              onClick={() => setViewMode('raw')}
              className={`apple-segmented-item flex items-center gap-1 cursor-pointer ${
                viewMode === 'raw' ? 'apple-segmented-item-active' : ''
              }`}
            >
              <Code className="w-3.5 h-3.5" />
              <span>Plain Text</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Document View Stage */}
      <div className="flex-1 min-h-0 min-w-0 overflow-auto p-4 md:p-8 bg-surface-subtle dark:bg-background flex justify-center items-start">
        {loading ? (
          <div className="flex flex-col items-center justify-center p-12 text-muted-foreground">
            <div className="w-7 h-7 border-2 border-primary border-t-transparent rounded-full animate-spin mb-3"></div>
            <p className="text-xs font-medium">Parsing document layout &amp; embedded media...</p>
          </div>
        ) : error ? (
          <div className="max-w-xl w-full p-4 bg-amber-500/10 border border-amber-500/30 rounded-[6px] text-amber-700 dark:text-amber-200 text-xs">
            <div className="flex items-center gap-2 font-semibold text-amber-600 dark:text-amber-300 mb-1">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
            <pre className="mt-3 p-3 bg-card rounded-md text-foreground whitespace-pre-wrap font-mono text-xs max-h-96 overflow-auto border border-border">
              {rawText}
            </pre>
          </div>
        ) : viewMode === 'formatted' ? (
          /* Clean Document Sheet */
          <div
            style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: 'top center' }}
            className="w-full max-w-[850px] bg-card text-card-foreground p-8 md:p-14 rounded-[6px] border border-border transition-transform min-h-[1056px] my-2"
          >
            {/* Theme-adaptive CSS rules for Word DOCX styling */}
            <style>{`
              .docx-container { color: var(--foreground); }
              .docx-container h1 { font-size: 1.875rem; font-weight: 700; color: var(--foreground); margin-top: 1.5rem; margin-bottom: 0.75rem; border-bottom: 1px solid var(--border); padding-bottom: 0.5rem; line-height: 1.25; }
              .docx-container h1.docx-title { font-size: 2.25rem; color: var(--foreground); border-bottom: none; text-align: center; }
              .docx-container p.docx-subtitle { font-size: 1.0625rem; color: var(--muted-foreground); text-align: center; margin-bottom: 2rem; }
              .docx-container h2 { font-size: 1.375rem; font-weight: 700; color: var(--foreground); margin-top: 1.25rem; margin-bottom: 0.5rem; }
              .docx-container h3 { font-size: 1.125rem; font-weight: 600; color: var(--foreground); margin-top: 1rem; margin-bottom: 0.5rem; }
              .docx-container h4 { font-size: 1rem; font-weight: 600; color: var(--muted-foreground); margin-top: 0.75rem; margin-bottom: 0.25rem; }
              .docx-container p { font-size: 0.95rem; line-height: 1.7; color: var(--foreground); margin-bottom: 1rem; opacity: 0.92; }
              .docx-container ul { list-style-type: disc; padding-left: 1.5rem; margin-bottom: 1rem; }
              .docx-container ol { list-style-type: decimal; padding-left: 1.5rem; margin-bottom: 1rem; }
              .docx-container li { font-size: 0.95rem; line-height: 1.65; color: var(--foreground); margin-bottom: 0.35rem; opacity: 0.92; }
              .docx-container table { width: 100%; border-collapse: collapse; margin: 1.5rem 0; font-size: 0.875rem; }
              .docx-container th { background-color: var(--surface-subtle); color: var(--foreground); font-weight: 600; border: 1px solid var(--border); padding: 0.625rem 0.875rem; text-align: left; }
              .docx-container td { border: 1px solid var(--border); padding: 0.5rem 0.875rem; color: var(--foreground); }
              .docx-container tr:nth-child(even) td { background-color: color-mix(in srgb, var(--surface-subtle) 50%, transparent); }
              .docx-container blockquote { border-left: 3px solid var(--primary); background-color: color-mix(in srgb, var(--primary) 8%, transparent); padding: 0.75rem 1.25rem; margin: 1.25rem 0; font-style: italic; color: var(--foreground); border-radius: 0 0.375rem 0.375rem 0; }
              .docx-container blockquote.intense-quote { border-left: 3px solid var(--primary); background-color: var(--surface-subtle); color: var(--foreground); }
              .docx-container img { max-width: 100%; height: auto; border-radius: 0.375rem; margin: 1rem auto; display: block; border: 1px solid var(--border); }
              .docx-container a { color: var(--primary); text-decoration: underline; text-underline-offset: 2px; }
              .docx-container strong { font-weight: 700; color: var(--foreground); }
              .docx-container em { font-style: italic; }
              .docx-container u { text-decoration: underline; }
            `}</style>

            <div
              className="docx-container font-sans"
              dangerouslySetInnerHTML={{ __html: htmlContent }}
            />
          </div>
        ) : (
          <div className="w-full max-w-4xl bg-card p-6 rounded-[6px] border border-border font-mono text-xs text-foreground leading-relaxed whitespace-pre-wrap overflow-auto max-h-full">
            {rawText}
          </div>
        )}
      </div>
    </div>
  );
};
