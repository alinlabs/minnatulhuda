/**
 * Lightweight caching utilities for media assets (images/videos) and API responses.
 * Keeps loaded assets and reference data immediately available across scrolling and route changes.
 */

export const loadedImageCache = new Set<string>();
export const loadedVideoCache = new Set<string>();
const inFlightImagePreloads = new Map<string, Promise<boolean>>();

export function normalizeCacheKey(raw: string): string {
  return raw.trim();
}

export function isImageCached(src?: string | null): boolean {
  if (!src) return false;
  return loadedImageCache.has(normalizeCacheKey(src));
}

export function markImageCached(src?: string | null): void {
  if (!src) return;
  loadedImageCache.add(normalizeCacheKey(src));
}

export function unmarkImageCached(src?: string | null): void {
  if (!src) return;
  loadedImageCache.delete(normalizeCacheKey(src));
}

export function isVideoCached(src?: string | null): boolean {
  if (!src) return false;
  return loadedVideoCache.has(normalizeCacheKey(src));
}

export function markVideoCached(src?: string | null): void {
  if (!src) return;
  loadedVideoCache.add(normalizeCacheKey(src));
}

export function unmarkVideoCached(src?: string | null): void {
  if (!src) return;
  loadedVideoCache.delete(normalizeCacheKey(src));
}

/**
 * Deduplicated browser image preload that records successful loads in `loadedImageCache`.
 */
export function preloadImage(src?: string | null): Promise<boolean> {
  if (!src || typeof Image === 'undefined') return Promise.resolve(false);
  const key = normalizeCacheKey(src);
  if (!key) return Promise.resolve(false);
  if (loadedImageCache.has(key)) return Promise.resolve(true);

  const existing = inFlightImagePreloads.get(key);
  if (existing) return existing;

  const promise = new Promise<boolean>((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      loadedImageCache.add(key);
      inFlightImagePreloads.delete(key);
      resolve(true);
    };
    img.onerror = () => {
      loadedImageCache.delete(key);
      inFlightImagePreloads.delete(key);
      resolve(false);
    };
    img.src = key;
  });

  inFlightImagePreloads.set(key, promise);
  return promise;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

interface CacheEnvelope<T> {
  value: T;
  expiresAt: number;
}

export class TtlCache<T> {
  private readonly memory = new Map<string, CacheEnvelope<T>>();
  private readonly inFlight = new Map<string, Promise<T>>();
  private readonly storagePrefix: string;
  private readonly ttlMs: number;
  private readonly getStorage: () => StorageLike | null;
  private readonly now: () => number;

  constructor(options: {
    storagePrefix: string;
    ttlMs: number;
    storage?: StorageLike | null;
    now?: () => number;
  }) {
    this.storagePrefix = options.storagePrefix;
    this.ttlMs = options.ttlMs;
    this.now = options.now ?? (() => Date.now());
    if (options.storage !== undefined) {
      this.getStorage = () => options.storage ?? null;
    } else {
      this.getStorage = () => {
        try {
          return typeof localStorage !== 'undefined' ? localStorage : null;
        } catch {
          return null;
        }
      };
    }
  }

  private storageKey(key: string): string {
    return `${this.storagePrefix}:${normalizeCacheKey(key)}`;
  }

  get(key: string): T | undefined {
    const normalized = normalizeCacheKey(key);
    const now = this.now();

    const memEntry = this.memory.get(normalized);
    if (memEntry) {
      if (memEntry.expiresAt > now) {
        return memEntry.value;
      }
      this.memory.delete(normalized);
    }

    const storage = this.getStorage();
    if (!storage) return undefined;

    try {
      const raw = storage.getItem(this.storageKey(normalized));
      if (!raw) return undefined;
      const parsed = JSON.parse(raw) as CacheEnvelope<T>;
      if (parsed && typeof parsed.expiresAt === 'number' && parsed.expiresAt > now) {
        this.memory.set(normalized, parsed);
        return parsed.value;
      }
      storage.removeItem(this.storageKey(normalized));
    } catch {
      return undefined;
    }

    return undefined;
  }

  set(key: string, value: T): void {
    const normalized = normalizeCacheKey(key);
    const envelope: CacheEnvelope<T> = {
      value,
      expiresAt: this.now() + this.ttlMs,
    };
    this.memory.set(normalized, envelope);

    const storage = this.getStorage();
    if (!storage) return;
    try {
      storage.setItem(this.storageKey(normalized), JSON.stringify(envelope));
    } catch {
      // Ignore quota / privacy mode storage errors
    }
  }

  async getOrLoad(key: string, loader: () => Promise<T>, shouldCache: (val: T) => boolean = () => true): Promise<T> {
    const normalized = normalizeCacheKey(key);
    const cached = this.get(normalized);
    if (cached !== undefined) return cached;

    const pending = this.inFlight.get(normalized);
    if (pending) return pending;

    const promise = loader()
      .then((value) => {
        if (shouldCache(value)) {
          this.set(normalized, value);
        }
        return value;
      })
      .finally(() => {
        this.inFlight.delete(normalized);
      });

    this.inFlight.set(normalized, promise);
    return promise;
  }
}

/**
 * Deterministic ordering helper so gallery/list cards keep fixed positions across remounts.
 */
export function stableOrderItems<T extends { image?: unknown; title?: unknown }>(items: T[]): T[] {
  return [...items];
}
