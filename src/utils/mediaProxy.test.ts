import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildMediaCorsHeaders,
  extractDriveConfirmUrl,
  isOriginAllowed,
  parseRangeHeader,
  resolveMediaAsset,
} from './mediaProxy';

test('resolveMediaAsset returns registered assets and rejects unknown keys', () => {
  const profile = resolveMediaAsset('profile');
  assert.ok(profile);
  assert.equal(profile?.kind, 'gdrive');
  assert.equal(profile?.contentType, 'video/mp4');

  assert.ok(resolveMediaAsset('gallery-1'));
  assert.ok(resolveMediaAsset('gallery-2'));
  assert.equal(resolveMediaAsset('unknown-secret'), null);
  assert.equal(resolveMediaAsset('../etc/passwd'), null);
});

test('isOriginAllowed and buildMediaCorsHeaders handle canonical, dev, and arbitrary origins cleanly', () => {
  assert.equal(isOriginAllowed('https://www.minnatulhuda.com'), true);
  assert.equal(isOriginAllowed('https://minnatulhuda.com'), true);
  assert.equal(isOriginAllowed('http://localhost:3000'), true);
  assert.equal(isOriginAllowed('https://ais-dev-demo.asia-southeast1.run.app'), true);
  assert.equal(isOriginAllowed('https://evil.example.org'), false);

  const prodCors = buildMediaCorsHeaders('https://www.minnatulhuda.com');
  assert.equal(prodCors['Access-Control-Allow-Origin'], 'https://www.minnatulhuda.com');
  assert.match(prodCors['Access-Control-Expose-Headers'], /Content-Range/);
  assert.match(prodCors['Access-Control-Allow-Headers'], /Range/);
  assert.equal(prodCors['Cross-Origin-Resource-Policy'], 'cross-origin');

  const fallbackCors = buildMediaCorsHeaders('https://evil.example.org');
  assert.equal(fallbackCors['Access-Control-Allow-Origin'], '*');
});

test('parseRangeHeader handles explicit ranges, open-ended ranges, suffix ranges, and invalid headers', () => {
  assert.deepEqual(parseRangeHeader('bytes=0-1023', 5000), { start: 0, end: 1023 });
  assert.deepEqual(parseRangeHeader('bytes=1000-', 5000), { start: 1000, end: 4999 });
  assert.deepEqual(parseRangeHeader('bytes=4000-99999', 5000), { start: 4000, end: 4999 });
  assert.deepEqual(parseRangeHeader('bytes=-500', 5000), { start: 4500, end: 4999 });
  assert.equal(parseRangeHeader('bytes=6000-7000', 5000), null);
  assert.equal(parseRangeHeader('bytes=-', 5000), null);
  assert.equal(parseRangeHeader(undefined, 5000), null);
});

test('extractDriveConfirmUrl extracts hidden tokens from Drive virus scan interstitial HTML', () => {
  const html = `
    <html><body>
      <form id="download-form" action="https://drive.usercontent.google.com/download" method="get">
        <input type="hidden" name="id" value="1OwUpgBu95Pt0bRPlmlLEUnBV21uHKDyg">
        <input type="hidden" name="export" value="download">
        <input type="hidden" name="confirm" value="t">
        <input type="hidden" name="uuid" value="2f97c88c-2fa8-49ee-9f4d-c8cd703c4863">
      </form>
    </body></html>
  `;
  const resolved = extractDriveConfirmUrl(html, '1OwUpgBu95Pt0bRPlmlLEUnBV21uHKDyg');
  assert.match(resolved, /^https:\/\/drive\.usercontent\.google\.com\/download\?/);
  assert.match(resolved, /confirm=t/);
  assert.match(resolved, /uuid=2f97c88c-2fa8-49ee-9f4d-c8cd703c4863/);
});
