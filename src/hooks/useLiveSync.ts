/**
 * @license Apache-2.0
 * Developer: Suhail Akhtar (https://suhail.top)
 */

import { useEffect, useRef, useState } from 'react';
import { TabFile } from '../types/file';
import { readDiskTextWindow } from '../services/diskReader';
import { getFileExtension } from '../services/fileDetector';

interface UseLiveSyncOptions {
  tabs: TabFile[];
  onFileUpdated: (updatedTab: Partial<TabFile> & { id: string }) => void;
  onNotify: (type: 'info' | 'success' | 'warning', title: string, message: string) => void;
  enabled?: boolean;
  pollIntervalMs?: number;
}

export function useLiveSync({
  tabs,
  onFileUpdated,
  onNotify,
  enabled = true,
  pollIntervalMs = 1200
}: UseLiveSyncOptions) {
  const tabsRef = useRef(tabs);
  tabsRef.current = tabs;
  const [isSyncing, setIsSyncing] = useState(false);
  const syncTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!enabled) return;

    let isCancelled = false;

    const checkFileStatus = async () => {
      const currentTabs = tabsRef.current;
      const liveTabs = currentTabs.filter(t => t.liveSyncActive && t.fileHandle);

      if (liveTabs.length === 0) return;

      for (const tab of liveTabs) {
        if (isCancelled || !tab.fileHandle) continue;

        try {
          const newFile = await tab.fileHandle.getFile();
          if (newFile.lastModified > tab.lastModified) {
            // Trigger visual live sync indicator
            setIsSyncing(true);
            if (syncTimeoutRef.current) clearTimeout(syncTimeoutRef.current);
            syncTimeoutRef.current = setTimeout(() => {
              setIsSyncing(false);
            }, 1800);

            let textContent: string | undefined;
            let arrayBuffer: ArrayBuffer | undefined;
            let objectUrl: string | undefined;
            let isPartialPreview = tab.isPartialPreview;
            let diskStreamOffset = tab.diskStreamOffset;
            let diskStreamEndOffset = tab.diskStreamEndOffset;
            let diskStreamWindowBytes = tab.diskStreamWindowBytes;

            const isTextCategory = [
              'code', 'markdown', 'text', 'json', 'log', 'subtitle', 'geojson', 'http'
            ].includes(tab.category) || newFile.type.startsWith('text/');

            const isStreamingMediaOrPdf = ['image', 'pdf', 'video', 'audio'].includes(tab.category);
            const isDirectStreamContainer = ['archive', 'binary', 'hex'].includes(tab.category);

            if (isStreamingMediaOrPdf) {
              if (tab.objectUrl && !tab.objectUrl.startsWith('data:')) {
                try {
                  URL.revokeObjectURL(tab.objectUrl);
                } catch (_) {}
              }
              objectUrl = URL.createObjectURL(newFile);
            } else if (!isDirectStreamContainer && tab.isHydrated !== false) {
              const ext = getFileExtension(newFile.name).toLowerCase();
              if (isTextCategory || ['csv', 'tsv', 'sql', 'dump', 'ddl'].includes(ext)) {
                const winBytes = tab.diskStreamWindowBytes || 2 * 1024 * 1024;
                if (newFile.size <= 2 * 1024 * 1024 || (tab.bypassSizeLimit && newFile.size <= 500 * 1024 * 1024)) {
                  const win = await readDiskTextWindow(newFile, 0, newFile.size);
                  textContent = win.text;
                  isPartialPreview = false;
                  diskStreamOffset = 0;
                  diskStreamEndOffset = win.endOffset;
                } else {
                  const targetOffset = Math.min(tab.diskStreamOffset || 0, Math.max(0, newFile.size - 1));
                  const win = await readDiskTextWindow(newFile, targetOffset, winBytes, {
                    alignLines: targetOffset > 0,
                    prependFirstLineHeader: ['csv', 'tsv'].includes(ext)
                  });
                  textContent = win.text;
                  isPartialPreview = win.isPartial;
                  diskStreamOffset = win.startOffset;
                  diskStreamEndOffset = win.endOffset;
                  diskStreamWindowBytes = winBytes;
                }
              } else if (newFile.size <= 150 * 1024 * 1024) {
                arrayBuffer = await newFile.arrayBuffer();
              }
            }

            const now = Date.now();
            const nextSyncCount = (tab.syncCount || 0) + 1;

            onFileUpdated({
              id: tab.id,
              lastModified: newFile.lastModified,
              size: newFile.size,
              fileRaw: newFile,
              textContent: textContent !== undefined ? textContent : tab.isHydrated === false ? undefined : tab.textContent,
              arrayBuffer: arrayBuffer !== undefined ? arrayBuffer : tab.isHydrated === false ? undefined : tab.arrayBuffer,
              objectUrl: objectUrl || tab.objectUrl,
              isPartialPreview,
              diskStreamOffset,
              diskStreamEndOffset,
              diskStreamWindowBytes,
              lastSyncedAt: now,
              syncCount: nextSyncCount,
              syncStatus: 'synced',
              hasUnsavedChanges: false
            });

            onNotify(
              'info',
              'Live File Sync',
              `"${newFile.name}" updated from disk and reloaded.`
            );
          }
        } catch (err: any) {
          console.warn(`Live sync check skipped for ${tab.name}:`, err);
        }
      }
    };

    const intervalId = setInterval(checkFileStatus, pollIntervalMs);

    const handleFocus = () => {
      checkFileStatus();
    };

    window.addEventListener('focus', handleFocus);

    return () => {
      isCancelled = true;
      clearInterval(intervalId);
      window.removeEventListener('focus', handleFocus);
      if (syncTimeoutRef.current) clearTimeout(syncTimeoutRef.current);
    };
  }, [enabled, pollIntervalMs, onFileUpdated, onNotify]);

  return { isSyncing };
}
