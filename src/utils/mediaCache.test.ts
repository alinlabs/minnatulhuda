import test from 'node:test';
import assert from 'node:assert/strict';
import {
  TtlCache,
  isImageCached,
  markImageCached,
  unmarkImageCached,
  isVideoCached,
  markVideoCached,
  unmarkVideoCached,
  normalizeCacheKey,
  stableOrderItems,
  type StorageLike,
} from './mediaCache';

function createMemoryStorage(): StorageLike {
  const store = new Map<string, string>();
  return {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => {
      store.set(key, value);
    },
    removeItem: (key) => {
      store.delete(key);
    },
  };
}

test('normalizeCacheKey trims surrounding whitespace', () => {
  assert.equal(normalizeCacheKey('  /gambar/logo.png  '), '/gambar/logo.png');
});

test('image and video cache helpers track cached state accurately', () => {
  const imgUrl = '/gambar/test-banner.webp';
  const vidUrl = 'https://example.com/test.mp4';

  unmarkImageCached(imgUrl);
  assert.equal(isImageCached(imgUrl), false);
  markImageCached(` ${imgUrl} `);
  assert.equal(isImageCached(imgUrl), true);
  unmarkImageCached(imgUrl);
  assert.equal(isImageCached(imgUrl), false);

  unmarkVideoCached(vidUrl);
  assert.equal(isVideoCached(vidUrl), false);
  markVideoCached(vidUrl);
  assert.equal(isVideoCached(vidUrl), true);
  unmarkVideoCached(vidUrl);
  assert.equal(isVideoCached(vidUrl), false);
});

test('TtlCache persists to storage and respects TTL expiration', () => {
  let clock = 1000;
  const storage = createMemoryStorage();
  const cache = new TtlCache<string[]>({
    storagePrefix: 'mh-test',
    ttlMs: 5000,
    storage,
    now: () => clock,
  });

  cache.set('provinces', ['Jawa Barat', 'DKI Jakarta']);
  assert.deepEqual(cache.get('provinces'), ['Jawa Barat', 'DKI Jakarta']);

  // New cache instance should read hydrated value from storage
  const secondCache = new TtlCache<string[]>({
    storagePrefix: 'mh-test',
    ttlMs: 5000,
    storage,
    now: () => clock,
  });
  assert.deepEqual(secondCache.get('provinces'), ['Jawa Barat', 'DKI Jakarta']);

  // Expire TTL
  clock += 5001;
  assert.equal(secondCache.get('provinces'), undefined);
});

test('TtlCache deduplicates concurrent in-flight loads and skips caching empty failures', async () => {
  const cache = new TtlCache<number[]>({
    storagePrefix: 'mh-dedupe',
    ttlMs: 10000,
    storage: createMemoryStorage(),
  });

  let callCount = 0;
  const loader = async () => {
    callCount += 1;
    await new Promise((r) => setTimeout(r, 15));
    return [1, 2, 3];
  };

  const [a, b] = await Promise.all([
    cache.getOrLoad('key', loader, (arr) => arr.length > 0),
    cache.getOrLoad('key', loader, (arr) => arr.length > 0),
  ]);

  assert.equal(callCount, 1);
  assert.deepEqual(a, [1, 2, 3]);
  assert.deepEqual(b, [1, 2, 3]);

  // Empty results should not poison cache when shouldCache returns false
  let emptyCalls = 0;
  const emptyLoader = async () => {
    emptyCalls += 1;
    return [];
  };
  await cache.getOrLoad('empty', emptyLoader, (arr) => arr.length > 0);
  await cache.getOrLoad('empty', emptyLoader, (arr) => arr.length > 0);
  assert.equal(emptyCalls, 2);
});

test('stableOrderItems preserves deterministic order across calls', () => {
  const source = [
    { image: '/a.webp', title: 'A' },
    { image: '/b.webp', title: 'B' },
    { image: '/c.webp', title: 'C' },
  ];
  assert.deepEqual(stableOrderItems(source), source);
  assert.deepEqual(stableOrderItems(source), stableOrderItems(source));
  assert.notEqual(stableOrderItems(source), source);
});
