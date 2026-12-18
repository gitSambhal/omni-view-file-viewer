/**
 * @license Apache-2.0
 * Developer: Suhail Akhtar (https://suhail.top)
 * Right-click menu for an open file. Used by the tab strip and the sidebar.
 */

import React from 'react';
import {
  Columns2,
  X,
  XCircle,
  ArrowRightCircle,
  Layers,
  Copy,
  RefreshCw,
  Binary,
  Download
} from 'lucide-react';
import { TabFile } from '../types/file';
import {
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuLabel
} from './ui/context-menu';

export interface TabContextMenuContentProps {
  tab: TabFile;
  onOpenInSplitPane?: (id: string) => void;
  onCloseTab: (id: string) => void;
  onCloseOtherTabs?: (id: string) => void;
  onCloseTabsToRight?: (id: string) => void;
  onCloseAllTabs?: () => void;
  onDuplicateTab?: (id: string) => void;
  onToggleLiveSyncTab?: (id: string) => void;
  onToggleHexViewTab?: (id: string) => void;
  onDownloadTabFile?: (id: string) => void;
  onOpenLiveSyncDashboard?: () => void;
}

export const TabContextMenuContent: React.FC<TabContextMenuContentProps> = ({
  tab,
  onOpenInSplitPane,
  onCloseTab,
  onCloseOtherTabs,
  onCloseTabsToRight,
  onCloseAllTabs,
  onDuplicateTab,
  onToggleLiveSyncTab,
  onToggleHexViewTab,
  onDownloadTabFile,
  onOpenLiveSyncDashboard
}) => (
    <ContextMenuContent className="w-56">
      <ContextMenuLabel className="font-mono text-[11px] text-muted-foreground truncate">
        {tab.relativePath || tab.name}
      </ContextMenuLabel>
      <ContextMenuSeparator />

      {onOpenInSplitPane && (
        <>
          <ContextMenuItem onClick={() => onOpenInSplitPane(tab.id)}>
            <Columns2 className="w-3.5 h-3.5 text-primary mr-2" />
            <span>Open in Split Pane</span>
          </ContextMenuItem>
          <ContextMenuSeparator />
        </>
      )}

      <ContextMenuItem onClick={() => onCloseTab(tab.id)}>
        <X className="w-3.5 h-3.5 text-destructive mr-2" />
        <span>Close Tab</span>
        <ContextMenuShortcut>⌘W</ContextMenuShortcut>
      </ContextMenuItem>

      {onCloseOtherTabs && (
        <ContextMenuItem onClick={() => onCloseOtherTabs(tab.id)}>
          <XCircle className="w-3.5 h-3.5 text-amber-500 mr-2" />
          <span>Close Other Tabs</span>
        </ContextMenuItem>
      )}

      {onCloseTabsToRight && (
        <ContextMenuItem onClick={() => onCloseTabsToRight(tab.id)}>
          <ArrowRightCircle className="w-3.5 h-3.5 text-primary mr-2" />
          <span>Close Tabs to Right</span>
        </ContextMenuItem>
      )}

      {onCloseAllTabs && (
        <ContextMenuItem onClick={onCloseAllTabs}>
          <Layers className="w-3.5 h-3.5 text-muted-foreground mr-2" />
          <span>Close All Tabs</span>
        </ContextMenuItem>
      )}

      <ContextMenuSeparator />

      {onDuplicateTab && (
        <ContextMenuItem onClick={() => onDuplicateTab(tab.id)}>
          <Copy className="w-3.5 h-3.5 text-primary mr-2" />
          <span>Duplicate Tab</span>
        </ContextMenuItem>
      )}

      {onToggleLiveSyncTab && (
        <ContextMenuItem onClick={() => onToggleLiveSyncTab(tab.id)}>
          <RefreshCw className="w-3.5 h-3.5 text-emerald-500 mr-2" />
          <span>{tab.liveSyncActive ? 'Disable Live Sync' : 'Enable Live Sync'}</span>
        </ContextMenuItem>
      )}

      {onOpenLiveSyncDashboard && (
        <ContextMenuItem onClick={onOpenLiveSyncDashboard}>
          <RefreshCw className="w-3.5 h-3.5 text-primary mr-2" />
          <span>Live Sync Monitor</span>
        </ContextMenuItem>
      )}

      {onToggleHexViewTab && (
        <ContextMenuItem onClick={() => onToggleHexViewTab(tab.id)}>
          <Binary className="w-3.5 h-3.5 text-cyan-500 mr-2" />
          <span>{tab.viewMode === 'hex' ? 'Standard Preview' : 'Hex Byte Inspector'}</span>
        </ContextMenuItem>
      )}

      {onDownloadTabFile && (
        <ContextMenuItem onClick={() => onDownloadTabFile(tab.id)}>
          <Download className="w-3.5 h-3.5 text-primary mr-2" />
          <span>Download File</span>
        </ContextMenuItem>
      )}
    </ContextMenuContent>
);
