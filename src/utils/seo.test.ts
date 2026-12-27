import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { CANONICAL_ORIGIN, DEFAULT_OG_IMAGE, getRouteMeta, injectRouteMeta } from './seo.ts';

test('getRouteMeta returns canonical www.minnatulhuda.com and square og-logo for root', () => {
  const meta = getRouteMeta('/');
  assert.equal(`${CANONICAL_ORIGIN}${meta.canonicalPath}`, 'https://www.minnatulhuda.com/');
  assert.equal(meta.ogImage, 'https://www.minnatulhuda.com/gambar/og-logo.png');
  assert.match(meta.robots, /index, follow/);
  assert.equal(meta.favicon, '/favicon.ico');
});

test('getRouteMeta returns specific metadata for pendaftaran and unit routes', () => {
  const reg = getRouteMeta('/pendaftaran/');
  assert.equal(reg.canonicalPath, '/pendaftaran');
  assert.match(reg.title, /Pendaftaran PPDB/);
  assert.equal(reg.ogImage, DEFAULT_OG_IMAGE);

  const smk = getRouteMeta('/unit/smk');
  assert.equal(smk.canonicalPath, '/unit/smk');
  assert.match(smk.title, /SMK IT & Agribisnis/);

  const unknownUnit = getRouteMeta('/unit/other');
  assert.equal(unknownUnit.canonicalPath, '/unit');
});

test('getRouteMeta sets noindex on admin/login/daftar routes', () => {
  for (const path of ['/admin', '/admin/siswa', '/login', '/daftar']) {
    const meta = getRouteMeta(path);
    assert.equal(meta.robots, 'noindex, nofollow');
    assert.equal(meta.favicon, '/gambar/adminpanel.ico');
  }
});

test('injectRouteMeta updates all SEO, OpenGraph, Twitter, and microdata tags in index.html', () => {
  const html = fs.readFileSync('index.html', 'utf-8');
  const injected = injectRouteMeta(html, '/unit/smk');

  assert.match(injected, /<title>SMK IT &amp; Agribisnis \| Pondok Pesantren Minnatul Huda<\/title>/);
  assert.match(injected, /<link rel="canonical" href="https:\/\/www\.minnatulhuda\.com\/unit\/smk" \/>/);
  assert.match(injected, /<meta property="og:url" content="https:\/\/www\.minnatulhuda\.com\/unit\/smk" \/>/);
  assert.match(injected, /<meta property="og:image" content="https:\/\/www\.minnatulhuda\.com\/gambar\/og-logo\.png" \/>/);
  assert.match(injected, /<meta property="og:image:secure_url" content="https:\/\/www\.minnatulhuda\.com\/gambar\/og-logo\.png" \/>/);
  assert.match(injected, /<meta name="twitter:image" content="https:\/\/www\.minnatulhuda\.com\/gambar\/og-logo\.png" \/>/);
  assert.match(injected, /<meta itemprop="image" content="https:\/\/www\.minnatulhuda\.com\/gambar\/og-logo\.png" \/>/);
});

test('injectRouteMeta applies noindex for /admin in server-side HTML', () => {
  const html = fs.readFileSync('index.html', 'utf-8');
  const injected = injectRouteMeta(html, '/admin');

  assert.match(injected, /<meta name="robots" content="noindex, nofollow" \/>/);
  assert.match(injected, /<meta property="og:image" content="https:\/\/www\.minnatulhuda\.com\/gambar\/adminpanel\.png" \/>/);
});
