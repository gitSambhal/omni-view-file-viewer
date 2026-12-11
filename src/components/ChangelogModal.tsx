/**
 * @license Apache-2.0
 * Developer: Suhail Akhtar (https://suhail.top)
 * OmniView File Studio - Changelog Modal
 */

import React from 'react';
import { Layers, ExternalLink } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from './ui/dialog';
import { Button } from './ui/button';
import { ScrollArea } from './ui/scroll-area';

interface ChangelogModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ReleaseEntry {
  version: string;
  title: string;
  latest?: boolean;
  items: Array<{ lead?: string; text: string }>;
}

const RELEASES: ReleaseEntry[] = [
  {
    version: 'v4.5.0',
    title: 'Precision Workbench Redesign & Direct Disk Streaming',
    latest: true,
    items: [
      {
        lead: 'Direct-from-Disk Streaming Engine:',
        text: 'Stream multi-GB files on demand via File.slice() without buffering the whole file into memory, with per-file error isolation when opening batches.'
      },
      {
        lead: 'Precision Studio Shell & Merged Document Bar:',
        text: 'Stationary centered Cmd/Ctrl+K command bar, unified 44px document tab & action bar, collapsible Explorer rail, Interactive Quick-Launch Hub, and Inspector drawer.'
      },
      {
        lead: 'Warm Ivory & Deep Espresso Themes:',
        text: 'Optical paper light mode and low-glare espresso dark mode paired with 6 precision ink accents, balanced display typography, and tabular numeric readouts.'
      },
      {
        lead: 'Dedicated Media Gallery & Lightbox:',
        text: 'Cycle through opened images, videos, and audio files with keyboard navigation without opening extra tabs.'
      }
    ]
  },
  {
    version: 'v4.3.1',
    title: 'Native In-Archive PDF Previewer',
    items: [
      {
        lead: 'Sandboxed PDF.js In-Archive Preview:',
        text: 'Replaced embedded iframe previews with the native PDF.js canvas engine inside ZIP, TAR, VHD, and ISO containers.'
      },
      {
        lead: 'Memory-Aligned Slicing:',
        text: 'Guaranteed byteOffset 0 alignment for WebAssembly and PDF decoders on extracted archive entries.'
      },
      {
        lead: 'Multi-Format In-Archive Previews:',
        text: 'Preview Word (.docx), Excel (.xlsx), SQLite (.db), Markdown, and source code directly inside containers.'
      }
    ]
  },
  {
    version: 'v4.3.0',
    title: 'Universal Archive & Virtual Disk Suite',
    items: [
      {
        lead: '13+ Archive Formats:',
        text: 'Client-side inspection for ZIP, TAR, TAR.GZ, TGZ, GZ, BZ2, 7Z, RAR (4.x/5.0), CAB, DEB, AR, and CPIO.'
      },
      {
        lead: 'VHD / VHDX & ISO-9660 Disk Images:',
        text: 'MBR/GPT partition analysis, FAT filesystem mounting, and optical volume traversal without disk extraction.'
      }
    ]
  },
  {
    version: 'v4.2.0',
    title: 'Streamlined Workspace & Zero-Pill Discipline',
    items: [
      {
        lead: 'Focused Landing Workspace:',
        text: 'Replaced noisy multi-card landing chrome with a calm studio drop zone and organized format directory.'
      },
      {
        lead: 'Single-Toolbar Architecture:',
        text: 'Consolidated zoom, copy, print, and reader controls into a single contextual workspace bar.'
      }
    ]
  },
  {
    version: 'v3.5.0',
    title: 'Code Execution Engines, NPM CDN & REST Client',
    items: [
      {
        lead: 'In-Browser Code Runners:',
        text: 'Execute JavaScript, TypeScript, Python (Pyodide), SQL (AlaSQL/SQLite), HTML, and Markdown safely in the browser.'
      },
      {
        lead: 'Live Sync & Watch:',
        text: 'Monitor local disk files via the File System Access API for automatic live reloads on save.'
      }
    ]
  }
];

export const ChangelogModal: React.FC<ChangelogModalProps> = ({ isOpen, onClose }) => {
  return (
    <Dialog open={isOpen} onOpenChange={open => !open && onClose()}>
      <DialogContent className="max-w-2xl p-0 gap-0 overflow-hidden font-sans">
        <DialogHeader className="px-5 py-4 border-b border-border bg-surface-subtle text-left">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <DialogTitle className="text-base font-semibold tracking-tight">
                What&apos;s New in OmniView
              </DialogTitle>
              <DialogDescription className="text-xs mt-0.5">
                Release v4.5.0 · Direct-from-disk streaming &amp; workbench redesign
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <ScrollArea className="max-h-[65vh]">
          <div className="divide-y divide-border">
            {RELEASES.map(release => (
              <section key={release.version} className="px-5 py-4 space-y-2.5">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="text-sm font-semibold text-foreground tracking-tight">
                    {release.title}
                  </h3>
                  <span
                    className={`text-[11px] font-mono tabular-nums shrink-0 ${
                      release.latest ? 'text-primary font-semibold' : 'text-muted-foreground'
                    }`}
                  >
                    {release.version}{release.latest ? ' · Latest' : ''}
                  </span>
                </div>
                <ul className="space-y-1.5 text-xs text-muted-foreground leading-relaxed">
                  {release.items.map((item, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span aria-hidden="true" className="text-muted-foreground/50 select-none">
                        –
                      </span>
                      <span>
                        {item.lead && (
                          <strong className="font-medium text-foreground">{item.lead} </strong>
                        )}
                        {item.text}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            ))}

            <div className="px-5 py-3.5 bg-surface-subtle/50 flex items-center justify-between text-xs text-muted-foreground">
              <span>Developer Attribution</span>
              <a
                href="https://suhail.top"
                target="_blank"
                rel="noopener noreferrer"
                className="text-foreground hover:text-primary font-medium inline-flex items-center gap-1 transition-colors"
              >
                <span>Created by Suhail Akhtar</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </ScrollArea>

        <div className="px-5 py-3 bg-surface-subtle border-t border-border flex justify-end">
          <Button variant="default" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
