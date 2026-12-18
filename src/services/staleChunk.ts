/**
 * @license Apache-2.0
 * Developer: Suhail Akhtar (https://suhail.top)
 * A new deploy renames the lazy-loaded files. A page that stays open from an
 * older deploy then fails to load them. One reload fetches the new version.
 */

const RELOAD_KEY = 'omniview_chunk_reload_at';
const RELOAD_WINDOW_MS = 30_000;

export function isChunkLoadError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error ?? '');
  return /Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed|Loading chunk [\w-]+ failed|Unable to preload CSS/i.test(
    message
  );
}

/** Reload once. Returns false when it already reloaded in the last 30 seconds. */
export function reloadOnceForNewVersion(): boolean {
  try {
    const last = Number(sessionStorage.getItem(RELOAD_KEY) || 0);
    if (Date.now() - last < RELOAD_WINDOW_MS) return false;
    sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
  } catch {
    return false;
  }
  window.location.reload();
  return true;
}

export function installStaleChunkRecovery(): void {
  // Vite fires this when a lazy chunk or its CSS fails to load.
  window.addEventListener('vite:preloadError', event => {
    event.preventDefault();
    reloadOnceForNewVersion();
  });
  window.addEventListener('unhandledrejection', event => {
    if (isChunkLoadError(event.reason)) reloadOnceForNewVersion();
  });
}
