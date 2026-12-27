import { GoogleGenAI, Type } from '@google/genai';
import {
  BATCH_SEPARATOR,
  ProviderCircuitBreaker,
  SlidingWindowRateLimiter,
  TtlLruCache,
  chunkTextsForBatch,
  isInvalidTranslation,
  restorePlaceholders,
  splitBatchTranslation,
} from './translateEngine';

export type TranslateTargetLang = 'en' | 'ar';

const CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const serverCache = new TtlLruCache({ maxEntries: 2500, ttlMs: CACHE_TTL_MS });

// Upstream quota guards so free endpoints never saturate or trigger permanent IP bans
const globalUpstreamLimiter = new SlidingWindowRateLimiter({
  maxRequestsPerMinute: 20,
  maxCharsPerDay: 100_000,
});
const myMemoryLimiter = new SlidingWindowRateLimiter({
  maxRequestsPerMinute: 10,
  maxCharsPerDay: 4_500,
});
const circuitBreaker = new ProviderCircuitBreaker();

const LINGVA_MIRRORS = [
  'https://lingva.ml',
  'https://lingva.garudalinux.org',
  'https://translate.plausibility.cloud',
];

async function fetchWithTimeout(url: string, init?: RequestInit, timeoutMs = 6000): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function translateBatchViaGemini(
  items: string[],
  targetLang: TranslateTargetLang
): Promise<string[] | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || circuitBreaker.isOpen('gemini')) return null;

  const charCount = items.reduce((sum, s) => sum + s.length, 0);
  if (!globalUpstreamLimiter.record(charCount)) return null;

  try {
    const ai = new GoogleGenAI({ apiKey });
    const langName = targetLang === 'ar' ? 'Arabic (Modern Standard Arabic suitable for Islamic boarding school / Pesantren)' : 'English (natural, clear, educational tone)';
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        `Translate every Indonesian string in the JSON array below into ${langName}. Keep proper nouns (Minnatul Huda, Purwakarta, MI, MTs, SMP BP, SMK, MA, NISN, NIP, PPDB) intact and keep template tokens like {year} untouched. Return strictly a JSON array of translated strings in the exact same order and length (${items.length}).`,
        JSON.stringify(items),
      ].join('\n\n'),
      config: {
        temperature: 0.1,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
      },
    });

    const raw = response.text || '';
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length !== items.length) return null;

    const cleaned = parsed.map((val, idx) => {
      if (typeof val !== 'string' || isInvalidTranslation(val, items[idx])) {
        return null;
      }
      return restorePlaceholders(val, items[idx]);
    });

    if (cleaned.some((c) => c === null)) return null;
    return cleaned as string[];
  } catch (err: any) {
    const msg = String(err?.message || '');
    if (msg.includes('429') || msg.toLowerCase().includes('quota')) {
      circuitBreaker.trip('gemini', 5 * 60_000);
    } else {
      circuitBreaker.trip('gemini', 60_000);
    }
    return null;
  }
}

async function translateBatchViaGoogleGtx(
  items: string[],
  targetLang: TranslateTargetLang
): Promise<string[] | null> {
  if (circuitBreaker.isOpen('google_gtx')) return null;

  const combined = items.join(BATCH_SEPARATOR);
  if (!globalUpstreamLimiter.record(combined.length)) return null;

  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=id&tl=${encodeURIComponent(
      targetLang
    )}&dt=t&q=${encodeURIComponent(combined)}`;

    const res = await fetchWithTimeout(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; MinnatulHudaTranslator/1.0)',
        Accept: 'application/json,text/plain,*/*',
      },
    });

    if (res.status === 429 || res.status === 403) {
      circuitBreaker.trip('google_gtx', 5 * 60_000);
      return null;
    }
    if (!res.ok) {
      circuitBreaker.trip('google_gtx', 60_000);
      return null;
    }

    const data: any = await res.json();
    if (!Array.isArray(data) || !Array.isArray(data[0])) return null;

    const merged = data[0].map((seg: any) => (Array.isArray(seg) ? seg[0] || '' : '')).join('');
    const split = splitBatchTranslation(merged, items.length);
    if (!split) return null;

    return split.map((txt, idx) => restorePlaceholders(txt, items[idx]));
  } catch {
    circuitBreaker.trip('google_gtx', 60_000);
    return null;
  }
}

async function translateSingleViaLingva(
  text: string,
  targetLang: TranslateTargetLang
): Promise<string | null> {
  for (const host of LINGVA_MIRRORS) {
    const key = `lingva:${host}`;
    if (circuitBreaker.isOpen(key)) continue;
    if (!globalUpstreamLimiter.record(text.length)) return null;

    try {
      const url = `${host}/api/v1/id/${encodeURIComponent(targetLang)}/${encodeURIComponent(text)}`;
      const res = await fetchWithTimeout(url, {
        headers: { Accept: 'application/json' },
      }, 4500);

      if (res.status === 429 || res.status === 403) {
        circuitBreaker.trip(key, 10 * 60_000);
        continue;
      }
      if (!res.ok) {
        circuitBreaker.trip(key, 2 * 60_000);
        continue;
      }

      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        circuitBreaker.trip(key, 10 * 60_000);
        continue;
      }

      const data: any = await res.json();
      const translated = data?.translation;
      if (!isInvalidTranslation(translated, text)) {
        return restorePlaceholders(String(translated), text);
      }
    } catch {
      circuitBreaker.trip(key, 2 * 60_000);
    }
  }
  return null;
}

async function translateSingleViaMyMemory(
  text: string,
  targetLang: TranslateTargetLang
): Promise<string | null> {
  if (text.length > 400) return null;
  if (circuitBreaker.isOpen('mymemory')) return null;
  if (!myMemoryLimiter.record(text.length) || !globalUpstreamLimiter.record(text.length)) {
    return null;
  }

  try {
    const email = process.env.MYMEMORY_CONTACT_EMAIL || 'yayasanminnatulhuda@gmail.com';
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
      text
    )}&langpair=id|${encodeURIComponent(targetLang)}&de=${encodeURIComponent(email)}`;
    const res = await fetchWithTimeout(url, undefined, 5000);

    if (res.status === 429) {
      circuitBreaker.trip('mymemory', 15 * 60_000);
      return null;
    }
    if (!res.ok) {
      circuitBreaker.trip('mymemory', 2 * 60_000);
      return null;
    }

    const data: any = await res.json();
    const translated = data?.responseData?.translatedText;
    if (isInvalidTranslation(translated, text)) {
      if (String(translated || '').toUpperCase().includes('MYMEMORY WARNING')) {
        circuitBreaker.trip('mymemory', 60 * 60_000);
      }
      return null;
    }

    return restorePlaceholders(String(translated), text);
  } catch {
    circuitBreaker.trip('mymemory', 2 * 60_000);
    return null;
  }
}

export async function translateTextsServer(
  texts: string[],
  targetLang: TranslateTargetLang
): Promise<{
  translations: Record<string, string>;
  stats: { requested: number; cacheHits: number; translated: number; skippedOrFallback: number };
}> {
  const result: Record<string, string> = {};
  const missing: string[] = [];
  let cacheHits = 0;

  for (const raw of texts) {
    if (typeof raw !== 'string') continue;
    const text = raw.trim();
    if (!text) continue;
    const cacheKey = `${targetLang}|${text}`;
    const cached = serverCache.get(cacheKey);
    if (cached) {
      result[text] = cached;
      cacheHits += 1;
    } else if (!missing.includes(text)) {
      missing.push(text);
    }
  }

  let translatedCount = 0;

  if (missing.length > 0) {
    const batches = chunkTextsForBatch(missing, { maxItems: 25, maxChars: 1500 });

    for (const batch of batches) {
      // Tier 1: Gemini batch (highest quality + JSON structured)
      let batchResult = await translateBatchViaGemini(batch, targetLang);

      // Tier 2: Google Translate unofficial batch (1 request per ~25 strings)
      if (!batchResult) {
        batchResult = await translateBatchViaGoogleGtx(batch, targetLang);
      }

      if (batchResult) {
        batch.forEach((src, i) => {
          const val = batchResult![i];
          if (val && !isInvalidTranslation(val, src)) {
            serverCache.set(`${targetLang}|${src}`, val);
            result[src] = val;
            translatedCount += 1;
          }
        });
        continue;
      }

      // Tier 3: Bounded per-item fallback (Lingva -> MyMemory with strict validation & daily cap)
      for (const src of batch) {
        let single = await translateSingleViaLingva(src, targetLang);
        if (!single) {
          single = await translateSingleViaMyMemory(src, targetLang);
        }
        if (single && !isInvalidTranslation(single, src)) {
          serverCache.set(`${targetLang}|${src}`, single);
          result[src] = single;
          translatedCount += 1;
        }
      }
    }
  }

  const skippedOrFallback = missing.length - translatedCount;

  return {
    translations: result,
    stats: {
      requested: texts.length,
      cacheHits,
      translated: translatedCount,
      skippedOrFallback,
    },
  };
}
