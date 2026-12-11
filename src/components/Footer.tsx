/**
 * @license Apache-2.0
 * Developer: Suhail Akhtar (https://suhail.top)
 * OmniView File Studio - Quiet Workbench Footer
 */

import React from 'react';
import { TabFile } from '../types/file';
import { RefreshCw } from 'lucide-react';

interface FooterProps {
  activeTab: TabFile | null;
  onOpenChangelog: () => void;
  onToggleViewMode?: () => void;
  onToggleMetadata?: () => void;
  onOpenLiveSyncDashboard?: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  activeTab,
  onOpenChangelog,
  onOpenLiveSyncDashboard
}) => {
  const isDirectDisk = Boolean(activeTab?.fileRaw || activeTab?.fileHandle);

  return (
    <footer className="h-7 flex items-center justify-between px-4 bg-card border-t border-border text-[11px] text-muted-foreground select-none gap-3 transition-colors z-20 shrink-0 font-sans">
      {/* Left: Real Active Document Context */}
      <div className="flex items-center gap-2 min-w-0 truncate">
        {activeTab ? (
          <>
            <span className="font-mono uppercase text-foreground/80">
              {activeTab.extension || activeTab.category}
            </span>
            <span className="text-border" aria-hidden="true">·</span>
            <span className="text-muted-foreground truncate">
              {isDirectDisk ? 'Direct Disk Stream' : 'Local Workspace'}
            </span>

            {activeTab.liveSyncActive && (
              <>
                <span className="text-border" aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={onOpenLiveSyncDashboard}
                  className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 hover:underline font-medium transition-colors cursor-pointer font-mono whitespace-nowrap"
                  title="Live Disk Sync"
                >
                  <RefreshCw className={`w-2.5 h-2.5 ${activeTab.syncStatus === 'syncing' ? 'animate-spin' : ''}`} />
                  <span>Synced</span>
                </button>
              </>
            )}
          </>
        ) : (
          <span className="text-muted-foreground truncate">
            Direct disk streaming · Zero server uploads
          </span>
        )}
      </div>

      {/* Right: Mandatory Attribution & Unboxed SemVer Trigger */}
      <div className="flex items-center gap-2.5 shrink-0 font-sans">
        <span className="text-muted-foreground">
          Created by{' '}
          <a
            href="https://suhail.top"
            target="_blank"
            rel="noopener noreferrer"
            className="text-foreground hover:text-primary font-medium transition-colors"
          >
            Suhail Akhtar
          </a>
        </span>

        <span className="text-border" aria-hidden="true">·</span>

        <button
          type="button"
          onClick={onOpenChangelog}
          className="text-[11px] font-mono tabular-nums text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          title="What's New & Changelog"
        >
          v4.5.0
        </button>
      </div>
    </footer>
  );
};
