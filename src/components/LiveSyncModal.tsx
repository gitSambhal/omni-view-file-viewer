/**
 * @license Apache-2.0
 * Developer: Suhail Akhtar (https://suhail.top)
 * OmniView Live Sync Monitor (shadcn/ui + Radix UI)
 */

import React from 'react';
import { RefreshCw, HardDrive, Clock, CheckCircle2, AlertCircle, Play, Pause, FileText, Info } from 'lucide-react';
import { TabFile } from '../types/file';
import { formatFileSize } from '../services/fileDetector';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from './ui/dialog';
import { Button } from './ui/button';
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell
} from './ui/table';
import { ScrollArea } from './ui/scroll-area';

interface LiveSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  tabs: TabFile[];
  onToggleLiveSyncTab: (id: string) => void;
  isSyncing: boolean;
}

export const LiveSyncModal: React.FC<LiveSyncModalProps> = ({
  isOpen,
  onClose,
  tabs,
  onToggleLiveSyncTab,
  isSyncing
}) => {
  const liveTabs = tabs.filter(t => t.liveSyncActive);
  const totalReloads = tabs.reduce((acc, t) => acc + (t.syncCount || 0), 0);
  const isNativeSupported = 'showOpenFilePicker' in window;

  const formatTimestamp = (ts?: number) => {
    if (!ts) return 'Not yet synced';
    const date = new Date(ts);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  return (
    <Dialog open={isOpen} onOpenChange={open => !open && onClose()}>
      <DialogContent className="max-w-3xl p-0 gap-0 overflow-hidden">
        {/* Header */}
        <DialogHeader className="p-4 pr-12 border-b border-border bg-surface-subtle text-left">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-md bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 flex items-center justify-center shrink-0">
              <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <DialogTitle className="text-sm font-semibold">Live Disk Sync</DialogTitle>
                {isSyncing && (
                  <span className="font-mono text-[11px] text-emerald-600 dark:text-emerald-400">
                    · Syncing
                  </span>
                )}
              </div>
              <DialogDescription className="text-xs mt-0.5">
                Real-time disk timestamp monitoring and reload history
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* Body */}
        <ScrollArea className="max-h-[65vh] p-5 space-y-5 text-xs">
          {/* Single-elevation 4-column summary strip (zero card-in-card nesting) */}
          <div className="grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-border border border-border rounded-[6px] bg-surface-subtle/50">
            <div className="p-3.5">
              <div className="flex items-center justify-between text-[11px] text-muted-foreground mb-1">
                <span>Monitored</span>
                <HardDrive className="w-3.5 h-3.5 text-primary" />
              </div>
              <div className="text-lg font-semibold text-foreground font-mono tabular-nums">
                {liveTabs.length} / {tabs.length}
              </div>
              <div className="text-[11px] text-muted-foreground mt-0.5">Files watched</div>
            </div>

            <div className="p-3.5">
              <div className="flex items-center justify-between text-[11px] text-muted-foreground mb-1">
                <span>Interval</span>
                <Clock className="w-3.5 h-3.5 text-amber-500" />
              </div>
              <div className="text-lg font-semibold text-foreground font-mono tabular-nums">
                1.5s
              </div>
              <div className="text-[11px] text-muted-foreground mt-0.5">1,500 ms poll</div>
            </div>

            <div className="p-3.5">
              <div className="flex items-center justify-between text-[11px] text-muted-foreground mb-1">
                <span>Reloads</span>
                <RefreshCw className="w-3.5 h-3.5 text-emerald-500" />
              </div>
              <div className="text-lg font-semibold text-foreground font-mono tabular-nums">
                {totalReloads}
              </div>
              <div className="text-[11px] text-muted-foreground mt-0.5">Auto-updates</div>
            </div>

            <div className="p-3.5">
              <div className="flex items-center justify-between text-[11px] text-muted-foreground mb-1">
                <span>Disk API</span>
                {isNativeSupported ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                ) : (
                  <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                )}
              </div>
              <div className="text-xs font-semibold text-foreground truncate mt-1">
                {isNativeSupported ? 'File System Access' : 'Standard File API'}
              </div>
              <div className="text-[11px] text-muted-foreground mt-0.5">
                {isNativeSupported ? 'Native handle ready' : 'Fallback mode'}
              </div>
            </div>
          </div>

          {/* Monitored Files Table */}
          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-foreground">
              Open Workspace Files
            </h3>

            {tabs.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground text-xs border border-border rounded-[6px]">
                No active tabs open in workspace.
              </div>
            ) : (
              <div className="overflow-hidden border border-border rounded-[6px]">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>File Name</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Access</TableHead>
                      <TableHead>Last Synced</TableHead>
                      <TableHead>Reloads</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {tabs.map(tab => (
                      <TableRow key={tab.id}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <FileText className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                            <span className="font-medium text-foreground truncate max-w-[160px]">
                              {tab.name}
                            </span>
                          </div>
                          <div className="text-[11px] font-mono tabular-nums text-muted-foreground">
                            {formatFileSize(tab.size)}
                          </div>
                        </TableCell>

                        <TableCell className="text-xs font-mono">
                          {tab.liveSyncActive ? (
                            tab.syncStatus === 'syncing' ? (
                              <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                                <RefreshCw className="w-3 h-3 animate-spin" />
                                <span>Syncing</span>
                              </span>
                            ) : (
                              <span className="text-emerald-600 dark:text-emerald-400">Watching</span>
                            )
                          ) : (
                            <span className="text-muted-foreground">Paused</span>
                          )}
                        </TableCell>

                        <TableCell className="text-xs font-mono text-muted-foreground">
                          {tab.fileHandle ? (
                            <span className="text-emerald-600 dark:text-emerald-400 font-medium">Native Handle</span>
                          ) : (
                            <span>Disk Slice</span>
                          )}
                        </TableCell>

                        <TableCell className="text-xs font-mono tabular-nums text-muted-foreground">
                          {formatTimestamp(tab.lastSyncedAt)}
                        </TableCell>

                        <TableCell className="text-xs font-mono tabular-nums font-semibold text-foreground">
                          {tab.syncCount || 0}
                        </TableCell>

                        <TableCell className="text-right">
                          <Button
                            variant={tab.liveSyncActive ? 'outline' : 'default'}
                            size="sm"
                            onClick={() => onToggleLiveSyncTab(tab.id)}
                            className="h-7 text-xs gap-1 ml-auto"
                          >
                            {tab.liveSyncActive ? (
                              <>
                                <Pause className="w-3 h-3" /> Pause
                              </>
                            ) : (
                              <>
                                <Play className="w-3 h-3" /> Enable
                              </>
                            )}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>

          {/* Note */}
          <div className="border-t border-border pt-3.5 flex items-start gap-2.5 text-xs text-muted-foreground">
            <Info className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              When files are opened with File System Access permissions, OmniView checks disk timestamps every 1.5 seconds and refreshes previews automatically on external edits.
            </p>
          </div>
        </ScrollArea>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-border bg-surface-subtle flex justify-end">
          <Button
            variant="default"
            size="sm"
            onClick={onClose}
            className="text-xs h-8"
          >
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
