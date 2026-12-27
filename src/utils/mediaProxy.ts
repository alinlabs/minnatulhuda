import { Readable } from 'node:stream';
import type { Request, Response } from 'express';

export interface MediaAssetEntry {
  kind: 'gdrive' | 'remote';
  driveFileId?: string;
  url?: string;
  contentType: string;
}

/**
 * Internal server-only media registry so client bundles never expose raw
 * Google Drive file IDs or third-party video URLs.
 */
const MEDIA_REGISTRY: Record<string, MediaAssetEntry> = {
  profile: {
    kind: 'gdrive',
    driveFileId: '1OwUpgBu95Pt0bRPlmlLEUnBV21uHKDyg',
    contentType: 'video/mp4',
  },
  'gallery-1': {
    kind: 'remote',
    url: 'https://cdn.pixabay.com/video/2024/03/17/204467-924780664_large.mp4',
    contentType: 'video/mp4',
  },
  'gallery-2': {
    kind: 'remote',
    url: 'https://cdn.pixabay.com/video/2024/03/15/204243-923909579_large.mp4',
    contentType: 'video/mp4',
  },
  'unit-hero': {
    kind: 'remote',
    url: 'https://videos.pexels.com/video-files/5788681/5788681-hd_1920_1080_25fps.mp4',
    contentType: 'video/mp4',
  },
};

const ALLOWED_CORS_ORIGIN_PATTERNS = [
  /^https?:\/\/(www\.)?minnatulhuda\.com$/i,
  /^https?:\/\/localhost(?::\d+)?$/i,
  /^https?:\/\/127\.0\.0\.1(?::\d+)?$/i,
  /^https:\/\/[a-z0-9.-]+\.run\.app$/i,
];

const UPSTREAM_USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

interface ResolvedUrlCacheEntry {
  url: string;
  cookie?: string;
  expiresAt: number;
}

const resolvedDriveUrlCache = new Map<string, ResolvedUrlCacheEntry>();
const RESOLVED_URL_TTL_MS = 15 * 60 * 1000;

export function resolveMediaAsset(key: string): MediaAssetEntry | null {
  const cleanKey = (key || '').trim().toLowerCase();
  if (!cleanKey || !Object.prototype.hasOwnProperty.call(MEDIA_REGISTRY, cleanKey)) {
    return null;
  }
  return MEDIA_REGISTRY[cleanKey];
}

export function isOriginAllowed(origin?: string): boolean {
  if (!origin) return true;
  return ALLOWED_CORS_ORIGIN_PATTERNS.some((pattern) => pattern.test(origin.trim()));
}

export function buildMediaCorsHeaders(origin?: string): Record<string, string> {
  const allowOrigin = origin && isOriginAllowed(origin) ? origin.trim() : '*';
  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
    'Access-Control-Allow-Headers': 'Range, Origin, Accept, Content-Type, If-Range',
    'Access-Control-Expose-Headers': 'Content-Length, Content-Range, Accept-Ranges, Content-Type',
    'Access-Control-Max-Age': '86400',
    'Cross-Origin-Resource-Policy': 'cross-origin',
    Vary: 'Origin',
  };
}

export function parseRangeHeader(
  rangeHeader: string | undefined,
  totalSize: number
): { start: number; end: number } | null {
  if (!rangeHeader || totalSize <= 0) return null;
  const match = /^bytes=(\d*)-(\d*)$/i.exec(rangeHeader.trim());
  if (!match) return null;

  const [, rawStart, rawEnd] = match;
  if (rawStart === '' && rawEnd === '') return null;

  if (rawStart === '') {
    const suffixLength = Number(rawEnd);
    if (!Number.isFinite(suffixLength) || suffixLength <= 0) return null;
    const start = Math.max(0, totalSize - suffixLength);
    return { start, end: totalSize - 1 };
  }

  const start = Number(rawStart);
  const end = rawEnd === '' ? totalSize - 1 : Math.min(Number(rawEnd), totalSize - 1);
  if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || start > end || start >= totalSize) {
    return null;
  }
  return { start, end };
}

/**
 * Extracts direct download URL with `confirm` and `uuid` tokens from Google Drive's
 * virus-scan interstitial HTML page for large video files (>100 MB).
 */
export function extractDriveConfirmUrl(html: string, fallbackFileId: string): string {
  const actionMatch = /<form[^>]*id=["']download-form["'][^>]*action=["']([^"']+)["']/i.exec(html);
  const baseAction = actionMatch?.[1] || 'https://drive.usercontent.google.com/download';

  const params = new URLSearchParams();
  const inputRegex = /<input[^>]*type=["']hidden["'][^>]*>/gi;
  let tagMatch: RegExpExecArray | null;
  while ((tagMatch = inputRegex.exec(html)) !== null) {
    const tag = tagMatch[0];
    const nameMatch = /name=["']([^"']+)["']/i.exec(tag);
    const valueMatch = /value=["']([^"']*)["']/i.exec(tag);
    if (nameMatch?.[1]) {
      params.set(nameMatch[1], valueMatch?.[1] ?? '');
    }
  }

  if (!params.get('id')) params.set('id', fallbackFileId);
  if (!params.get('export')) params.set('export', 'download');
  if (!params.get('confirm')) params.set('confirm', 't');

  return `${baseAction}?${params.toString()}`;
}

async function fetchUpstreamMedia(
  asset: MediaAssetEntry,
  key: string,
  method: 'GET' | 'HEAD',
  rangeHeader: string | undefined,
  signal: AbortSignal
): Promise<globalThis.Response> {
  const baseHeaders: Record<string, string> = {
    'User-Agent': UPSTREAM_USER_AGENT,
    Accept: '*/*',
  };
  if (rangeHeader) {
    baseHeaders.Range = rangeHeader;
  }

  if (asset.kind === 'remote' && asset.url) {
    return fetch(asset.url, {
      method,
      headers: baseHeaders,
      redirect: 'follow',
      signal,
    });
  }

  const fileId = asset.driveFileId || '';
  const cached = resolvedDriveUrlCache.get(key);
  const directUrl =
    cached && cached.expiresAt > Date.now()
      ? cached.url
      : `https://drive.usercontent.google.com/download?id=${encodeURIComponent(fileId)}&export=download&confirm=t`;

  let upstreamRes = await fetch(directUrl, {
    method,
    headers: cached?.cookie ? { ...baseHeaders, Cookie: cached.cookie } : baseHeaders,
    redirect: 'follow',
    signal,
  });

  const contentType = (upstreamRes.headers.get('content-type') || '').toLowerCase();
  if (contentType.includes('text/html') && method === 'GET') {
    const html = await upstreamRes.text();
    const resolvedUrl = extractDriveConfirmUrl(html, fileId);
    const setCookie = upstreamRes.headers.get('set-cookie') || undefined;
    resolvedDriveUrlCache.set(key, {
      url: resolvedUrl,
      cookie: setCookie,
      expiresAt: Date.now() + RESOLVED_URL_TTL_MS,
    });

    upstreamRes = await fetch(resolvedUrl, {
      method,
      headers: setCookie ? { ...baseHeaders, Cookie: setCookie } : baseHeaders,
      redirect: 'follow',
      signal,
    });
  } else if (upstreamRes.ok) {
    resolvedDriveUrlCache.set(key, {
      url: upstreamRes.url || directUrl,
      expiresAt: Date.now() + RESOLVED_URL_TTL_MS,
    });
  }

  return upstreamRes;
}

export function applyMediaCorsHeaders(req: Request, res: Response): void {
  const origin = typeof req.headers.origin === 'string' ? req.headers.origin : undefined;
  const corsHeaders = buildMediaCorsHeaders(origin);
  for (const [header, value] of Object.entries(corsHeaders)) {
    res.setHeader(header, value);
  }
}

export async function handleMediaStream(req: Request, res: Response): Promise<void> {
  applyMediaCorsHeaders(req, res);

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  const key = String(req.params.key || '');
  const asset = resolveMediaAsset(key);
  if (!asset) {
    res.status(404).json({ error: 'Media asset not found' });
    return;
  }

  // Block opening stream directly in a standalone browser tab while allowing <video>/HEAD/XHR
  const fetchDest = String(req.headers['sec-fetch-dest'] || '').toLowerCase();
  if (req.method === 'GET' && fetchDest === 'document') {
    res.status(403).json({ error: 'Direct media download is disabled' });
    return;
  }

  const abortController = new AbortController();
  let streamClosed = false;
  const handleDisconnect = () => {
    streamClosed = true;
    abortController.abort();
  };
  req.on('close', handleDisconnect);
  res.on('close', handleDisconnect);

  try {
    const method: 'GET' | 'HEAD' = req.method === 'HEAD' ? 'HEAD' : 'GET';
    const rangeHeader = typeof req.headers.range === 'string' ? req.headers.range : undefined;

    const upstream = await fetchUpstreamMedia(asset, key, method, rangeHeader, abortController.signal);
    if (!upstream.ok && upstream.status !== 206) {
      resolvedDriveUrlCache.delete(key);
      if (!res.headersSent) {
        res.status(upstream.status === 416 ? 416 : 502).json({
          error: 'Upstream media unavailable',
        });
      }
      return;
    }

    const upstreamType = (upstream.headers.get('content-type') || '').toLowerCase();
    const resolvedContentType =
      upstreamType && !upstreamType.includes('application/octet-stream') && !upstreamType.includes('text/html')
        ? upstreamType
        : asset.contentType;

    res.status(upstream.status === 206 ? 206 : 200);
    res.setHeader('Content-Type', resolvedContentType);
    res.setHeader('Content-Disposition', 'inline');
    res.setHeader('Accept-Ranges', upstream.headers.get('accept-ranges') || 'bytes');
    res.setHeader('Cache-Control', 'public, max-age=3600, stale-while-revalidate=86400');
    res.setHeader('X-Content-Type-Options', 'nosniff');

    const contentLength = upstream.headers.get('content-length');
    if (contentLength) {
      res.setHeader('Content-Length', contentLength);
    }
    const contentRange = upstream.headers.get('content-range');
    if (contentRange) {
      res.setHeader('Content-Range', contentRange);
    }

    if (method === 'HEAD' || !upstream.body) {
      res.end();
      return;
    }

    const nodeStream = Readable.fromWeb(upstream.body as any);
    nodeStream.on('error', () => {
      if (!streamClosed && !res.writableEnded) {
        res.end();
      }
    });
    res.on('error', () => {
      nodeStream.destroy();
    });
    nodeStream.pipe(res);
  } catch (err: any) {
    if (streamClosed || err?.name === 'AbortError') return;
    if (!res.headersSent) {
      res.status(502).json({ error: err?.message || 'Failed to stream media' });
    } else if (!res.writableEnded) {
      res.end();
    }
  } finally {
    req.off('close', handleDisconnect);
    res.off('close', handleDisconnect);
  }
}
