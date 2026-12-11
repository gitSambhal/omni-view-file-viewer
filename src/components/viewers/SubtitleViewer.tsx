/**
 * @license Apache-2.0
 * Developer: Suhail Akhtar (https://suhail.top)
 */

import React, { useState, useMemo } from 'react';
import { Captions, Search, Clock } from 'lucide-react';

interface SubtitleViewerProps {
  textContent?: string;
  filename: string;
}

interface SubtitleCue {
  id: number;
  timeframe: string;
  startSeconds: number;
  endSeconds: number;
  text: string;
}

export const SubtitleViewer: React.FC<SubtitleViewerProps> = ({ textContent = '', filename }) => {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedCueId, setSelectedCueId] = useState<number | null>(null);

  const parsedCues = useMemo(() => {
    if (!textContent) return [];
    const cues: SubtitleCue[] = [];
    const blocks = textContent.replace(/\r/g, '').split('\n\n');

    let cueIndex = 1;
    for (const block of blocks) {
      const lines = block.trim().split('\n');
      if (lines.length < 2) continue;
      const timeLineIdx = lines.findIndex((l) => l.includes('-->'));
      if (timeLineIdx === -1) continue;

      cues.push({
        id: cueIndex++,
        timeframe: lines[timeLineIdx],
        startSeconds: 0,
        endSeconds: 0,
        text: lines.slice(timeLineIdx + 1).join('\n'),
      });
    }
    return cues;
  }, [textContent]);

  const filteredCues = useMemo(() => {
    if (!searchTerm) return parsedCues;
    const term = searchTerm.toLowerCase();
    return parsedCues.filter((c) => c.text.toLowerCase().includes(term) || c.timeframe.toLowerCase().includes(term));
  }, [parsedCues, searchTerm]);

  return (
    <div className="flex flex-col flex-1 h-full min-h-0 min-w-0 bg-background text-foreground font-sans text-xs overflow-hidden">
      {/* Slim Header Bar */}
      <div className="h-9 px-3 bg-surface-subtle border-b border-border flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <Captions className="w-3.5 h-3.5 text-primary shrink-0" />
          <span className="font-medium text-foreground truncate">{filename}</span>
          <span className="text-[11px] text-muted-foreground font-mono tabular-nums whitespace-nowrap">
            {parsedCues.length.toLocaleString()} cues
          </span>
        </div>

        <div className="flex items-center h-6.5 bg-background px-2 rounded-md border border-border text-xs focus-within:border-primary/60 shrink-0">
          <Search className="w-3 h-3 text-muted-foreground mr-1.5" />
          <input
            type="text"
            placeholder="Search cues..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-transparent text-foreground placeholder:text-muted-foreground/70 focus:outline-none w-36 sm:w-44 text-xs font-mono"
          />
        </div>
      </div>

      {/* Cues List */}
      <div className="flex-1 min-h-0 overflow-auto p-4 space-y-2 bg-background">
        {filteredCues.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">
            No dialogue cues matched your search.
          </div>
        ) : (
          filteredCues.map((cue) => (
            <div
              key={cue.id}
              onClick={() => setSelectedCueId(cue.id)}
              className={`p-3 rounded-[6px] border transition-colors cursor-pointer max-w-4xl mx-auto ${
                selectedCueId === cue.id
                  ? 'bg-primary/5 border-primary/40'
                  : 'bg-card border-border hover:border-foreground/20'
              }`}
            >
              <div className="flex items-center gap-2 text-[11px] font-mono tabular-nums text-primary mb-1">
                <span className="font-semibold">#{cue.id}</span>
                <Clock className="w-3 h-3 text-muted-foreground" />
                <span className="text-muted-foreground">{cue.timeframe}</span>
              </div>
              <p className="text-foreground text-sm whitespace-pre-wrap leading-relaxed">
                {cue.text}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
