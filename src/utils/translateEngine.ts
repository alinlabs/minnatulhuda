export const BATCH_SEPARATOR = '\n[[[MH_SEG_9182]]]\n';

const INVALID_PATTERNS: RegExp[] = [
  /mymemory\s+warning/i,
  /you\s+used\s+all\s+available\s+free\s+translations/i,
  /query\s+length\s+limit/i,
  /please\s+select\s+two\s+distinct\s+languages/i,
  /no\s+query\s+specified/i,
  /invalid\s+target\s+language/i,
  /<!doctype\s+html/i,
  /<html[\s>]/i,
  /cloudflare/i,
  /too\s+many\s+requests/i,
];

export function restorePlaceholders(translated: string, original: string): string {
  let out = translated.trim();
  if (original.includes('{year}')) {
    out = out.replace(/\{\s*(year|عام|سنة|tahun)\s*\}/gi, '{year}');
  }
  return out;
}

export function isInvalidTranslation(translated: unknown, _sourceText?: string): boolean {
  if (typeof translated !== 'string') return true;
  const trimmed = translated.trim();
  if (!trimmed) return true;
  for (const pattern of INVALID_PATTERNS) {
    if (pattern.test(trimmed)) return true;
  }
  return false;
}

export interface CacheEntry {
  value: string;
  expiresAt: number;
}

export class TtlLruCache {
  private readonly maxEntries: number;
  private readonly ttlMs: number;
  private readonly map = new Map<string, CacheEntry>();

  constructor(options?: { maxEntries?: number; ttlMs?: number }) {
    this.maxEntries = Math.max(1, options?.maxEntries ?? 2000);
    this.ttlMs = Math.max(1000, options?.ttlMs ?? 7 * 24 * 60 * 60 * 1000);
  }

  get(key: string, now = Date.now()): string | null {
    const entry = this.map.get(key);
    if (!entry) return null;
    if (entry.expiresAt <= now) {
      this.map.delete(key);
      return null;
    }
    // Refresh recency
    this.map.delete(key);
    this.map.set(key, entry);
    return entry.value;
  }

  set(key: string, value: string, now = Date.now()): void {
    if (!key || !value) return;
    if (this.map.has(key)) {
      this.map.delete(key);
    }
    this.map.set(key, { value, expiresAt: now + this.ttlMs });
    while (this.map.size > this.maxEntries) {
      const oldestKey = this.map.keys().next().value;
      if (oldestKey === undefined) break;
      this.map.delete(oldestKey);
    }
  }

  serialize(now = Date.now()): Record<string, CacheEntry> {
    const out: Record<string, CacheEntry> = {};
    for (const [k, entry] of this.map.entries()) {
      if (entry.expiresAt > now) {
        out[k] = entry;
      }
    }
    return out;
  }

  hydrate(raw: unknown, now = Date.now()): void {
    if (!raw || typeof raw !== 'object') return;
    for (const [k, entry] of Object.entries(raw as Record<string, unknown>)) {
      if (
        entry &&
        typeof entry === 'object' &&
        typeof (entry as CacheEntry).value === 'string' &&
        typeof (entry as CacheEntry).expiresAt === 'number' &&
        (entry as CacheEntry).expiresAt > now &&
        !isInvalidTranslation((entry as CacheEntry).value)
      ) {
        this.map.set(k, {
          value: (entry as CacheEntry).value,
          expiresAt: (entry as CacheEntry).expiresAt,
        });
      }
    }
  }

  size(): number {
    return this.map.size;
  }
}

export class SlidingWindowRateLimiter {
  private readonly maxRequestsPerMinute: number;
  private readonly maxCharsPerDay: number;
  private timestamps: number[] = [];
  private dailyChars = 0;
  private dayBucket = '';

  constructor(options?: { maxRequestsPerMinute?: number; maxCharsPerDay?: number }) {
    this.maxRequestsPerMinute = Math.max(1, options?.maxRequestsPerMinute ?? 25);
    this.maxCharsPerDay = Math.max(100, options?.maxCharsPerDay ?? 120_000);
  }

  private syncDay(now: number): void {
    const bucket = new Date(now).toISOString().slice(0, 10);
    if (bucket !== this.dayBucket) {
      this.dayBucket = bucket;
      this.dailyChars = 0;
    }
  }

  canConsume(charCount: number, now = Date.now()): boolean {
    this.syncDay(now);
    const windowStart = now - 60_000;
    this.timestamps = this.timestamps.filter((ts) => ts > windowStart);
    if (this.timestamps.length >= this.maxRequestsPerMinute) return false;
    if (this.dailyChars + charCount > this.maxCharsPerDay) return false;
    return true;
  }

  record(charCount: number, now = Date.now()): boolean {
    if (!this.canConsume(charCount, now)) return false;
    this.timestamps.push(now);
    this.dailyChars += Math.max(0, charCount);
    return true;
  }

  getStats(now = Date.now()) {
    this.syncDay(now);
    const windowStart = now - 60_000;
    this.timestamps = this.timestamps.filter((ts) => ts > windowStart);
    return {
      requestsLastMinute: this.timestamps.length,
      maxRequestsPerMinute: this.maxRequestsPerMinute,
      dailyChars: this.dailyChars,
      maxCharsPerDay: this.maxCharsPerDay,
    };
  }
}

export class ProviderCircuitBreaker {
  private readonly cooldowns = new Map<string, number>();

  isOpen(provider: string, now = Date.now()): boolean {
    const openUntil = this.cooldowns.get(provider);
    if (!openUntil) return false;
    if (now >= openUntil) {
      this.cooldowns.delete(provider);
      return false;
    }
    return true;
  }

  trip(provider: string, cooldownMs: number, now = Date.now()): void {
    this.cooldowns.set(provider, now + Math.max(1000, cooldownMs));
  }

  reset(provider: string): void {
    this.cooldowns.delete(provider);
  }
}

export function chunkTextsForBatch(
  texts: string[],
  options?: { maxItems?: number; maxChars?: number }
): string[][] {
  const maxItems = Math.max(1, options?.maxItems ?? 25);
  const maxChars = Math.max(100, options?.maxChars ?? 1600);

  const unique: string[] = [];
  const seen = new Set<string>();
  for (const t of texts) {
    if (typeof t !== 'string') continue;
    const trimmed = t.trim();
    if (!trimmed || seen.has(trimmed)) continue;
    seen.add(trimmed);
    unique.push(trimmed);
  }

  const batches: string[][] = [];
  let current: string[] = [];
  let currentChars = 0;

  for (const item of unique) {
    const cost = item.length + BATCH_SEPARATOR.length;
    if (
      current.length > 0 &&
      (current.length >= maxItems || currentChars + cost > maxChars)
    ) {
      batches.push(current);
      current = [];
      currentChars = 0;
    }
    current.push(item);
    currentChars += cost;
  }

  if (current.length > 0) {
    batches.push(current);
  }

  return batches;
}

export function splitBatchTranslation(combined: string, expectedCount: number): string[] | null {
  if (typeof combined !== 'string' || expectedCount <= 0) return null;
  if (expectedCount === 1) {
    return isInvalidTranslation(combined) ? null : [combined.trim()];
  }
  const parts = combined.split(/\s*\[\[\[MH_SEG_9182\]\]\]\s*/g);
  if (parts.length !== expectedCount) return null;
  for (const part of parts) {
    if (isInvalidTranslation(part)) return null;
  }
  return parts.map((p) => p.trim());
}
