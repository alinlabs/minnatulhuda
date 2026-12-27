import test from 'node:test';
import assert from 'node:assert/strict';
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

test('isInvalidTranslation rejects MyMemory quota warnings and HTML responses', () => {
  assert.equal(
    isInvalidTranslation(
      'MYMEMORY WARNING: YOU USED ALL AVAILABLE FREE TRANSLATIONS FOR TODAY.'
    ),
    true
  );
  assert.equal(isInvalidTranslation('<!DOCTYPE html><html>Just a moment</html>'), true);
  assert.equal(isInvalidTranslation('   '), true);
  assert.equal(isInvalidTranslation('Islamic Boarding School Minnatul Huda'), false);
  assert.equal(isInvalidTranslation('معهد منة الهدى الإسلامي'), false);
});

test('restorePlaceholders repairs mutated {year} tokens', () => {
  assert.equal(
    restorePlaceholders('© { year } Minnatul Huda', '© {year} Minnatul Huda'),
    '© {year} Minnatul Huda'
  );
  assert.equal(
    restorePlaceholders('© {عام} Minnatul Huda', '© {year} Minnatul Huda'),
    '© {year} Minnatul Huda'
  );
});

test('TtlLruCache respects maxEntries LRU eviction and expiration', () => {
  const cache = new TtlLruCache({ maxEntries: 2, ttlMs: 5000 });
  cache.set('a', 'Alpha', 1000);
  cache.set('b', 'Beta', 1000);
  assert.equal(cache.get('a', 1500), 'Alpha'); // 'a' refreshed, 'b' is oldest
  cache.set('c', 'Gamma', 1500);
  assert.equal(cache.get('b', 1600), null);
  assert.equal(cache.get('a', 1600), 'Alpha');
  assert.equal(cache.get('c', 7000), null); // expired
});

test('SlidingWindowRateLimiter enforces per-minute and daily character caps', () => {
  const limiter = new SlidingWindowRateLimiter({
    maxRequestsPerMinute: 2,
    maxCharsPerDay: 150,
  });

  const t0 = Date.UTC(2026, 0, 1, 10, 0, 0);
  assert.equal(limiter.record(80, t0), true);
  assert.equal(limiter.record(50, t0 + 1000), true);
  // Exceeds 2 requests per minute
  assert.equal(limiter.record(10, t0 + 2000), false);
  // After 61s window expires, 30 chars would exceed 150 daily cap (130 + 30 = 160)
  assert.equal(limiter.record(30, t0 + 61_000), false);
  // Within remaining daily cap (130 + 20 = 150)
  assert.equal(limiter.record(20, t0 + 61_000), true);
  // Next day resets daily cap
  const nextDay = Date.UTC(2026, 0, 2, 0, 1, 0);
  assert.equal(limiter.record(100, nextDay), true);
});

test('ProviderCircuitBreaker trips for cooldown duration and re-closes automatically', () => {
  const cb = new ProviderCircuitBreaker();
  const now = 10_000;
  assert.equal(cb.isOpen('google_gtx', now), false);
  cb.trip('google_gtx', 30_000, now);
  assert.equal(cb.isOpen('google_gtx', now + 5000), true);
  assert.equal(cb.isOpen('google_gtx', now + 31_000), false);
});

test('chunkTextsForBatch deduplicates and bounds batch sizes', () => {
  const batches = chunkTextsForBatch(['Halo', 'Halo', 'Dunia', 'Pesantren Modern'], {
    maxItems: 2,
    maxChars: 200,
  });
  assert.equal(batches.length, 2);
  assert.deepEqual(batches[0], ['Halo', 'Dunia']);
  assert.deepEqual(batches[1], ['Pesantren Modern']);
});

test('splitBatchTranslation splits exact count and rejects mismatched or invalid segments', () => {
  const joined = ['Hello', 'Islamic School'].join(BATCH_SEPARATOR);
  assert.deepEqual(splitBatchTranslation(joined, 2), ['Hello', 'Islamic School']);
  assert.equal(splitBatchTranslation(joined, 3), null);
  assert.equal(
    splitBatchTranslation(['Hello', 'MYMEMORY WARNING: limit'].join(BATCH_SEPARATOR), 2),
    null
  );
});
