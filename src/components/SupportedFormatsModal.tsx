/**
 * @license Apache-2.0
 * Developer: Suhail Akhtar (https://suhail.top)
 * Comprehensive Supported Formats & Reader Capabilities Directory Modal (shadcn/ui)
 */

import React, { useState, useMemo } from 'react';
import {
  Search,
  Layers,
  ShieldCheck,
  Globe
} from 'lucide-react';
import { SUPPORTED_FORMATS, SUPPORTED_CATEGORIES } from '../data/supportedFormats';
import { getFormatSeo, FormatSeoRecord } from '../data/formatSeoData';
import { FormatSeoModal } from './FormatSeoModal';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from './ui/dialog';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { ScrollArea } from './ui/scroll-area';

interface SupportedFormatsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoadSamples?: () => void;
}

export const SupportedFormatsModal: React.FC<SupportedFormatsModalProps> = ({
  isOpen,
  onClose,
  onLoadSamples
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedSeoRecord, setSelectedSeoRecord] = useState<FormatSeoRecord | null>(null);

  const filteredFormats = useMemo(() => {
    return SUPPORTED_FORMATS.filter(fmt => {
      const matchCat =
        selectedCategory === 'all' ||
        fmt.category === selectedCategory ||
        (selectedCategory === 'code' && fmt.category === 'code') ||
        (selectedCategory === 'json' && (fmt.category === 'json' || fmt.category === 'markdown'));

      const matchSearch =
        searchQuery === '' ||
        fmt.extension.toLowerCase().includes(searchQuery.toLowerCase()) ||
        fmt.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        fmt.categoryName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        fmt.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        fmt.capabilities.some(c => c.toLowerCase().includes(searchQuery.toLowerCase()));

      return matchCat && matchSearch;
    });
  }, [searchQuery, selectedCategory]);

  return (
    <Dialog open={isOpen} onOpenChange={open => !open && onClose()}>
      <DialogContent className="max-w-4xl w-[95vw] h-[85vh] max-h-[850px] flex flex-col p-0 gap-0 overflow-hidden">
        {/* Header */}
        <DialogHeader className="p-4 pr-12 border-b border-border bg-surface-subtle text-left shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-md border border-border bg-card text-primary flex items-center justify-center shrink-0">
              <Layers className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <DialogTitle className="text-sm font-semibold">Supported Formats</DialogTitle>
                <span className="text-border" aria-hidden="true">·</span>
                <span className="font-mono text-xs tabular-nums text-muted-foreground">
                  {SUPPORTED_FORMATS.length}+ formats
                </span>
              </div>
              <DialogDescription className="text-xs mt-0.5">
                Offline local parsing and direct-from-disk streaming with zero server uploads
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* Filter & Search Bar */}
        <div className="p-3 bg-card border-b border-border space-y-2.5 shrink-0">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search by extension (e.g. .dbf, .iso, .pdf, .sqlite), format, or feature..."
              className="pl-8 text-xs h-8 bg-surface-subtle"
            />
          </div>

          <div className="flex items-center gap-1 overflow-x-auto pb-0.5 text-xs no-scrollbar">
            {SUPPORTED_CATEGORIES.map(cat => (
              <Button
                key={cat.id}
                variant={selectedCategory === cat.id ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setSelectedCategory(cat.id)}
                className="h-7 text-xs px-2.5 rounded-md whitespace-nowrap shrink-0"
              >
                {cat.label}
              </Button>
            ))}
          </div>
        </div>

        {/* Formats Grid */}
        <ScrollArea className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredFormats.map((fmt, idx) => {
              const IconComp = fmt.icon;
              return (
                <div
                  key={idx}
                  className="bg-surface-subtle/50 border border-border rounded-[6px] p-3.5 space-y-2.5 transition-colors group hover:border-foreground/25 flex flex-col justify-between"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <IconComp className={`w-4 h-4 ${fmt.color} shrink-0`} />
                        <div className="min-w-0">
                          <h4 className="font-semibold text-xs text-foreground leading-snug truncate">
                            {fmt.name}
                          </h4>
                          <span className="text-[11px] text-muted-foreground">{fmt.categoryName}</span>
                        </div>
                      </div>

                      <span className="font-mono font-semibold text-[11px] text-foreground shrink-0">
                        {fmt.extension}
                      </span>
                    </div>

                    <p className="text-[11.5px] text-muted-foreground leading-relaxed break-words">{fmt.description}</p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border/70">
                    <span className="text-[10.5px] font-mono text-muted-foreground truncate">
                      {fmt.capabilities.join(' · ')}
                    </span>

                    <button
                      type="button"
                      onClick={() => setSelectedSeoRecord(getFormatSeo(fmt.extension))}
                      className="inline-flex items-center gap-1 font-mono text-[10.5px] text-muted-foreground hover:text-primary transition-colors cursor-pointer shrink-0"
                      title="View SEO Snippet, Search Keywords & Schema.org JSON-LD"
                    >
                      <Globe className="w-3 h-3 text-primary" />
                      <span>Specs</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredFormats.length === 0 && (
            <div className="py-12 text-center space-y-2">
              <p className="text-muted-foreground text-xs">No formats match &ldquo;{searchQuery}&rdquo;.</p>
              <Button
                variant="link"
                size="sm"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                }}
                className="text-xs"
              >
                Clear all filters
              </Button>
            </div>
          )}
        </ScrollArea>

        {/* Format SEO & Structured Data Inspector Dialog */}
        <FormatSeoModal
          isOpen={!!selectedSeoRecord}
          onClose={() => setSelectedSeoRecord(null)}
          formatRecord={selectedSeoRecord}
        />

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-surface-subtle border-t border-border shrink-0">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
            <span className="text-[11.5px]">All formats parse locally inside your browser with zero server uploads.</span>
          </div>

          <div className="flex items-center gap-2 ml-auto">
            {onLoadSamples && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  onLoadSamples();
                  onClose();
                }}
                className="h-8 gap-1.5 text-xs"
              >
                <Layers className="w-3.5 h-3.5 text-primary" />
                <span>Load Samples</span>
              </Button>
            )}

            <Button
              variant="default"
              size="sm"
              onClick={onClose}
              className="h-8 text-xs"
            >
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
