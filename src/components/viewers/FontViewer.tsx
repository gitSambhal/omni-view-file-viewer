/**
 * @license Apache-2.0
 * Developer: Suhail Akhtar (https://suhail.top)
 * Typographic Font & Glyph Specimen Studio (.ttf, .otf, .woff, .woff2)
 */

import React, { useState, useEffect, useMemo } from 'react';
import { Type, Sliders, Grid, List, Check } from 'lucide-react';

interface FontViewerProps {
  arrayBuffer?: ArrayBuffer;
  filename?: string;
}

const SAMPLE_TEXT_OPTIONS = [
  'The quick brown fox jumps over the lazy dog',
  'Sphinx of black quartz, judge my vow',
  'Pack my box with five dozen liquor jugs',
];

export const FontViewer: React.FC<FontViewerProps> = ({
  arrayBuffer,
  filename = 'custom_font.ttf',
}) => {
  const [fontFamilyName, setFontFamilyName] = useState<string>('CustomPreviewFont');
  const [customText, setCustomText] = useState<string>('The quick brown fox jumps over the lazy dog');
  const [activeTab, setActiveTab] = useState<'waterfall' | 'glyphs' | 'specimen'>('waterfall');
  const [fontSize, setFontSize] = useState<number>(36);
  const [letterSpacing, setLetterSpacing] = useState<number>(0);
  const [lineHeight, setLineHeight] = useState<number>(1.4);
  const [copiedGlyph, setCopiedGlyph] = useState<string | null>(null);

  useEffect(() => {
    if (!arrayBuffer) return;
    const fontId = `OmniViewFont_${Date.now()}`;
    setFontFamilyName(fontId);

    try {
      const font = new FontFace(fontId, arrayBuffer);
      font.load().then((loadedFont) => {
        document.fonts.add(loadedFont);
      }).catch((err) => {
        console.warn('FontFace load error:', err);
      });
    } catch (e) {
      console.warn('FontFace API error:', e);
    }
  }, [arrayBuffer]);

  const glyphs = useMemo(() => {
    const chars: string[] = [];
    for (let i = 65; i <= 90; i++) chars.push(String.fromCharCode(i));
    for (let i = 97; i <= 122; i++) chars.push(String.fromCharCode(i));
    for (let i = 48; i <= 57; i++) chars.push(String.fromCharCode(i));
    const symbols = '!@#$%^&*()_+-=[]{}|;:,.<>?/~`"\'\\§±©®™€£¥₹';
    for (const s of symbols) chars.push(s);
    return chars;
  }, []);

  const handleCopyChar = (char: string) => {
    navigator.clipboard.writeText(char);
    setCopiedGlyph(char);
    setTimeout(() => setCopiedGlyph(null), 1500);
  };

  const waterfallSizes = [12, 16, 20, 24, 32, 40, 48, 64, 72];

  return (
    <div className="flex flex-col h-full w-full bg-background text-foreground font-sans overflow-hidden">
      {/* Quiet View Switch Strip */}
      <div className="h-8 px-4 border-b border-border/50 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <Type className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
          <span className="text-[11px] font-mono text-muted-foreground">Typeface Specimen</span>
        </div>

        <div className="apple-segmented-track shrink-0">
          <button
            onClick={() => setActiveTab('waterfall')}
            className={`apple-segmented-item flex items-center gap-1 cursor-pointer whitespace-nowrap ${
              activeTab === 'waterfall' ? 'apple-segmented-item-active' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <List className="w-3 h-3" />
            <span>Waterfall</span>
          </button>
          <button
            onClick={() => setActiveTab('glyphs')}
            className={`apple-segmented-item flex items-center gap-1 cursor-pointer whitespace-nowrap ${
              activeTab === 'glyphs' ? 'apple-segmented-item-active' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Grid className="w-3 h-3" />
            <span>Glyphs ({glyphs.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('specimen')}
            className={`apple-segmented-item flex items-center gap-1 cursor-pointer whitespace-nowrap ${
              activeTab === 'specimen' ? 'apple-segmented-item-active' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Sliders className="w-3 h-3" />
            <span>Specimen</span>
          </button>
        </div>
      </div>

      {/* Interactive Input Bar */}
      <div className="px-3 py-2 bg-background border-b border-border flex flex-wrap items-center justify-between gap-2 shrink-0">
        <input
          type="text"
          value={customText}
          onChange={(e) => setCustomText(e.target.value)}
          placeholder="Type sample sentence..."
          className="flex-1 min-w-[220px] h-7 px-2.5 text-xs bg-surface-subtle border border-border rounded-md text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/60"
        />

        <div className="hidden lg:flex items-center gap-1 text-[11px]">
          {SAMPLE_TEXT_OPTIONS.map((opt, i) => (
            <button
              key={i}
              onClick={() => setCustomText(opt)}
              className="h-7 px-2 rounded-md bg-surface-subtle hover:bg-muted text-muted-foreground hover:text-foreground border border-border truncate max-w-[150px] cursor-pointer transition-colors"
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      {/* Main Preview Area */}
      <div className="flex-1 min-h-0 overflow-y-auto p-5 sm:p-6">
        {activeTab === 'waterfall' && (
          <div className="space-y-6 max-w-5xl mx-auto">
            {waterfallSizes.map((sz) => (
              <div key={sz} className="space-y-1.5 border-b border-border pb-5">
                <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-muted-foreground">
                  <span>{sz}px</span>
                  <span>{(sz * 0.75).toFixed(1)}pt</span>
                </div>
                <div
                  style={{
                    fontFamily: fontFamilyName,
                    fontSize: `${sz}px`,
                    lineHeight: 1.3,
                  }}
                  className="text-foreground break-words select-text"
                >
                  {customText || 'The quick brown fox jumps over the lazy dog'}
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'glyphs' && (
          <div className="max-w-5xl mx-auto space-y-3">
            <div className="text-xs text-muted-foreground flex items-center justify-between font-mono tabular-nums">
              <span>{glyphs.length} glyphs</span>
              <span>Click any glyph to copy</span>
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-8 md:grid-cols-12 gap-2">
              {glyphs.map((char, idx) => {
                const isCopied = copiedGlyph === char;
                return (
                  <button
                    key={idx}
                    onClick={() => handleCopyChar(char)}
                    className={`p-2.5 bg-card hover:bg-surface-subtle border rounded-[6px] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer group ${
                      isCopied ? 'border-emerald-500/50 bg-emerald-500/5' : 'border-border hover:border-primary/40'
                    }`}
                  >
                    <span
                      style={{ fontFamily: fontFamilyName }}
                      className="text-xl text-foreground group-hover:text-primary transition-colors"
                    >
                      {char}
                    </span>
                    <span className="text-[10px] font-mono tabular-nums text-muted-foreground flex items-center gap-0.5">
                      {isCopied ? <Check className="w-2.5 h-2.5 text-emerald-500" /> : `U+${char.charCodeAt(0).toString(16).toUpperCase().padStart(4, '0')}`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'specimen' && (
          <div className="max-w-4xl mx-auto space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-card p-4 rounded-[6px] border border-border">
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Font Size</span>
                  <span className="font-mono font-semibold text-foreground tabular-nums">{fontSize}px</span>
                </div>
                <input
                  type="range"
                  min="12"
                  max="120"
                  value={fontSize}
                  onChange={(e) => setFontSize(Number(e.target.value))}
                  className="w-full accent-primary cursor-pointer"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Letter Spacing</span>
                  <span className="font-mono font-semibold text-foreground tabular-nums">{letterSpacing}px</span>
                </div>
                <input
                  type="range"
                  min="-4"
                  max="20"
                  value={letterSpacing}
                  onChange={(e) => setLetterSpacing(Number(e.target.value))}
                  className="w-full accent-primary cursor-pointer"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Line Height</span>
                  <span className="font-mono font-semibold text-foreground tabular-nums">{lineHeight}</span>
                </div>
                <input
                  type="range"
                  min="0.8"
                  max="2.5"
                  step="0.1"
                  value={lineHeight}
                  onChange={(e) => setLineHeight(Number(e.target.value))}
                  className="w-full accent-primary cursor-pointer"
                />
              </div>
            </div>

            <div className="bg-card border border-border rounded-[6px] p-6 sm:p-8 min-h-[320px]">
              <div
                contentEditable
                suppressContentEditableWarning
                style={{
                  fontFamily: fontFamilyName,
                  fontSize: `${fontSize}px`,
                  letterSpacing: `${letterSpacing}px`,
                  lineHeight,
                }}
                className="outline-none text-foreground select-text break-words"
              >
                {customText}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
