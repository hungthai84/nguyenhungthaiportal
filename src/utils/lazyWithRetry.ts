import React, { ComponentType, LazyExoticComponent } from 'react';

const CHUNK_RELOAD_STORAGE_KEY = 'nht_chunk_reload_at';
const CHUNK_RELOAD_COOLDOWN_MS = 15_000;
const RETRY_DELAYS_MS = [250, 600, 1200];

const DYNAMIC_IMPORT_ERROR_PATTERNS = [
  /failed to fetch dynamically imported module/i,
  /importing a module script failed/i,
  /error loading dynamically imported module/i,
  /loading chunk [\d\w-]+ failed/i,
  /loading css chunk [\d\w-]+ failed/i,
  /chunkloaderror/i,
  /unable to preload css/i,
];

export function isDynamicImportError(error: unknown): boolean {
  if (!error) return false;
  const name = typeof error === 'object' && 'name' in error ? String((error as { name?: unknown }).name ?? '') : '';
  const message =
    typeof error === 'string'
      ? error
      : typeof error === 'object' && 'message' in error
        ? String((error as { message?: unknown }).message ?? '')
        : String(error);

  if (name === 'ChunkLoadError') return true;
  return DYNAMIC_IMPORT_ERROR_PATTERNS.some((pattern) => pattern.test(message));
}

export function triggerSafeChunkReload(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const raw = window.sessionStorage.getItem(CHUNK_RELOAD_STORAGE_KEY);
    const lastReloadAt = raw ? Number(raw) : 0;
    const now = Date.now();
    if (Number.isFinite(lastReloadAt) && now - lastReloadAt < CHUNK_RELOAD_COOLDOWN_MS) {
      return false;
    }
    window.sessionStorage.setItem(CHUNK_RELOAD_STORAGE_KEY, String(now));
  } catch {
    // sessionStorage unavailable (e.g. strict sandboxed iframe) — proceed once without throwing
  }
  window.location.reload();
  return true;
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

/**
 * Resilient wrapper around React.lazy() that automatically retries transient
 * dynamic ES module fetch failures (e.g. cold-start preview proxy blips or
 * invalidated Vite dev chunks) before falling back to a single guarded reload.
 */
export function lazyWithRetry<T extends ComponentType<any>>(
  importer: () => Promise<{ default: T }>,
  maxRetries = RETRY_DELAYS_MS.length
): LazyExoticComponent<T> {
  return React.lazy(async () => {
    let lastError: unknown;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        return await importer();
      } catch (error) {
        lastError = error;
        if (!isDynamicImportError(error)) {
          throw error;
        }
        if (attempt < maxRetries) {
          const delay = RETRY_DELAYS_MS[attempt] ?? 1200;
          await wait(delay);
        }
      }
    }

    if (isDynamicImportError(lastError) && triggerSafeChunkReload()) {
      // Keep Suspense fallback mounted cleanly while the page reloads
      return new Promise<{ default: T }>(() => {});
    }

    throw lastError;
  });
}

let preloadRecoveryInstalled = false;

export function installVitePreloadErrorRecovery(): void {
  if (typeof window === 'undefined' || preloadRecoveryInstalled) return;
  preloadRecoveryInstalled = true;

  window.addEventListener('vite:preloadError', (event) => {
    if (triggerSafeChunkReload()) {
      event.preventDefault();
    }
  });
}
