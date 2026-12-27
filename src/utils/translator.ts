import {
  BATCH_SEPARATOR,
  ProviderCircuitBreaker,
  TtlLruCache,
  chunkTextsForBatch,
  isInvalidTranslation,
  restorePlaceholders,
  splitBatchTranslation,
} from './translateEngine';
import type { Language } from './translations';

const STORAGE_KEY = 'minnatul_translate_cache_v1';
const CLIENT_COOLDOWN_KEY = 'minnatul_translate_gtx_cooldown';
const CLIENT_TTL_MS = 30 * 24 * 60 * 60 * 1000;

const clientCache = new TtlLruCache({ maxEntries: 2500, ttlMs: CLIENT_TTL_MS });
const clientCircuit = new ProviderCircuitBreaker();
let hydrated = false;

function hydrateClientCache(): void {
  if (hydrated || typeof window === 'undefined') return;
  hydrated = true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      clientCache.hydrate(JSON.parse(raw));
    }
  } catch {
    // Ignore corrupt localStorage entries
  }
}

function persistClientCache(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(clientCache.serialize()));
  } catch {
    // Ignore quota overflow
  }
}

function isBrowserGtxInCooldown(): boolean {
  if (clientCircuit.isOpen('browser_gtx')) return true;
  if (typeof window === 'undefined') return false;
  try {
    const until = Number(window.localStorage.getItem(CLIENT_COOLDOWN_KEY) || '0');
    return until > Date.now();
  } catch {
    return false;
  }
}

function tripBrowserGtxCooldown(ms = 10 * 60_000): void {
  clientCircuit.trip('browser_gtx', ms);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(CLIENT_COOLDOWN_KEY, String(Date.now() + ms));
    } catch {
      // Ignore storage errors
    }
  }
}

export function getCachedTranslation(text: string, targetLang: Language): string | null {
  if (targetLang === 'id') return text;
  hydrateClientCache();
  return clientCache.get(`${targetLang}|${text.trim()}`);
}

const inflightPromises = new Map<string, Promise<Record<string, string>>>();

/**
 * Translates an array of Indonesian strings into `en` or `ar` using:
 * 1) Persistent browser localStorage LRU cache (0 network calls on repeat)
 * 2) Batched POST /api/translate (server-side cache, rate limiter, Gemini/GTX/Lingva/MyMemory)
 * 3) Optional browser-side Google Translate GTX batch fallback (strictly cooldown-protected on 429)
 */
export async function translateTexts(
  texts: string[],
  targetLang: Language
): Promise<Record<string, string>> {
  hydrateClientCache();
  const output: Record<string, string> = {};

  if (targetLang === 'id') {
    for (const raw of texts) {
      if (typeof raw === 'string' && raw.trim()) output[raw] = raw;
    }
    return output;
  }

  const missing: string[] = [];
  for (const raw of texts) {
    if (typeof raw !== 'string') continue;
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const cached = clientCache.get(`${targetLang}|${trimmed}`);
    if (cached) {
      output[trimmed] = cached;
    } else if (!missing.includes(trimmed)) {
      missing.push(trimmed);
    }
  }

  if (missing.length === 0) return output;

  const flightKey = `${targetLang}|${missing.join('|')}`;
  const existingFlight = inflightPromises.get(flightKey);
  if (existingFlight) {
    const res = await existingFlight;
    return { ...output, ...res };
  }

  const task = (async (): Promise<Record<string, string>> => {
    const resolved: Record<string, string> = {};
    const batches = chunkTextsForBatch(missing, { maxItems: 35, maxChars: 1800 });

    for (const batch of batches) {
      // 1) Server batch endpoint (/api/translate)
      try {
        const res = await fetch('/api/translate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ targetLang, texts: batch }),
        });

        if (res.ok) {
          const data: any = await res.json();
          const map = data?.translations || {};
          for (const src of batch) {
            const val = map[src];
            if (val && !isInvalidTranslation(val, src)) {
              const cleaned = restorePlaceholders(val, src);
              resolved[src] = cleaned;
              clientCache.set(`${targetLang}|${src}`, cleaned);
            }
          }
        }
      } catch {
        // Server endpoint unreachable; proceed to guarded fallback
      }

      // 2) Client-side Google GTX batch fallback ONLY for remaining unresolved strings if not in cooldown
      const stillMissing = batch.filter((src) => !resolved[src]);
      if (stillMissing.length > 0 && !isBrowserGtxInCooldown()) {
        try {
          const combined = stillMissing.join(BATCH_SEPARATOR);
          const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=id&tl=${encodeURIComponent(
            targetLang
          )}&dt=t&q=${encodeURIComponent(combined)}`;
          const res = await fetch(url);
          if (res.status === 429 || res.status === 403) {
            tripBrowserGtxCooldown(10 * 60_000);
          } else if (res.ok) {
            const data: any = await res.json();
            const merged = Array.isArray(data?.[0])
              ? data[0].map((seg: any) => (Array.isArray(seg) ? seg[0] || '' : '')).join('')
              : '';
            const split = splitBatchTranslation(merged, stillMissing.length);
            if (split) {
              stillMissing.forEach((src, i) => {
                const cleaned = restorePlaceholders(split[i], src);
                if (!isInvalidTranslation(cleaned, src)) {
                  resolved[src] = cleaned;
                  clientCache.set(`${targetLang}|${src}`, cleaned);
                }
              });
            }
          }
        } catch {
          tripBrowserGtxCooldown(2 * 60_000);
        }
      }
    }

    persistClientCache();
    return resolved;
  })();

  inflightPromises.set(flightKey, task);
  try {
    const resolved = await task;
    return { ...output, ...resolved };
  } finally {
    inflightPromises.delete(flightKey);
  }
}
