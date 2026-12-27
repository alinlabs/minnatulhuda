export const CANONICAL_ORIGIN = 'https://www.minnatulhuda.com';
export const DEFAULT_OG_IMAGE = `${CANONICAL_ORIGIN}/gambar/og-logo.png`;
export const ADMIN_OG_IMAGE = `${CANONICAL_ORIGIN}/gambar/adminpanel.png`;

export interface RouteMeta {
  title: string;
  description: string;
  canonicalPath: string;
  ogImage: string;
  ogImageAlt: string;
  robots: string;
  manifest: string;
  favicon: string;
}

const DEFAULT_DESCRIPTION =
  'Pondok Pesantren Terpadu Minnatul Huda Purwakarta: pendidikan diniyah, tahfidz, MI, MTs, SMP, MA, SMK, dan agribisnis modern. Daftar PPDB online.';

const UNIT_NAMES: Record<string, string> = {
  mi: 'Madrasah Ibtidaiyah (MI)',
  mts: 'MTs',
  smp: 'SMP BP',
  ma: 'Madrasah Aliyah (MA)',
  smk: 'SMK IT & Agribisnis',
};

export function getRouteMeta(pathname: string): RouteMeta {
  const cleanPath =
    pathname && pathname.length > 1 && pathname.endsWith('/')
      ? pathname.slice(0, -1)
      : pathname || '/';

  if (
    cleanPath.startsWith('/admin') ||
    cleanPath.startsWith('/login') ||
    cleanPath.startsWith('/daftar')
  ) {
    return {
      title: 'Panel Admin | Pondok Pesantren Minnatul Huda',
      description:
        'Portal administrasi dan akademik resmi Pondok Pesantren Minnatul Huda Purwakarta.',
      canonicalPath: cleanPath,
      ogImage: ADMIN_OG_IMAGE,
      ogImageAlt: 'Panel Admin Pondok Pesantren Minnatul Huda',
      robots: 'noindex, nofollow',
      manifest: '/admin-manifest.json',
      favicon: '/gambar/adminpanel.ico',
    };
  }

  if (cleanPath.startsWith('/pendaftaran')) {
    return {
      title: 'Pendaftaran PPDB | Pondok Pesantren Minnatul Huda',
      description:
        'Formulir pendaftaran santri baru (PPDB) online Pondok Pesantren Terpadu Minnatul Huda Purwakarta untuk jenjang MI, MTs, SMP, MA, dan SMK.',
      canonicalPath: '/pendaftaran',
      ogImage: DEFAULT_OG_IMAGE,
      ogImageAlt: 'Logo Resmi Pondok Pesantren Minnatul Huda',
      robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
      manifest: '/manifest.json',
      favicon: '/favicon.ico',
    };
  }

  if (cleanPath.startsWith('/prestasi')) {
    return {
      title: 'Prestasi & Berita | Pondok Pesantren Minnatul Huda',
      description:
        'Kabar terbaru, kegiatan santri, dan deretan prestasi Pondok Pesantren Terpadu Minnatul Huda Purwakarta di tingkat daerah hingga nasional.',
      canonicalPath: '/prestasi',
      ogImage: DEFAULT_OG_IMAGE,
      ogImageAlt: 'Logo Resmi Pondok Pesantren Minnatul Huda',
      robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
      manifest: '/manifest.json',
      favicon: '/favicon.ico',
    };
  }

  if (cleanPath.startsWith('/unit')) {
    const slug = cleanPath.split('/')[2] || '';
    const unitLabel = UNIT_NAMES[slug];

    return {
      title: unitLabel
        ? `${unitLabel} | Pondok Pesantren Minnatul Huda`
        : 'Unit Pendidikan | Pondok Pesantren Minnatul Huda',
      description: unitLabel
        ? `Informasi profil, visi misi, dan program unggulan ${unitLabel} di Pondok Pesantren Terpadu Minnatul Huda Purwakarta.`
        : 'Daftar unit pendidikan formal dan diniyah di Pondok Pesantren Terpadu Minnatul Huda Purwakarta: MI, MTs, SMP BP, MA, dan SMK.',
      canonicalPath: unitLabel ? `/unit/${slug}` : '/unit',
      ogImage: DEFAULT_OG_IMAGE,
      ogImageAlt: 'Logo Resmi Pondok Pesantren Minnatul Huda',
      robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
      manifest: '/manifest.json',
      favicon: '/favicon.ico',
    };
  }

  return {
    title: 'Pondok Pesantren Minnatul Huda | Pendidikan Islam Modern',
    description: DEFAULT_DESCRIPTION,
    canonicalPath: '/',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: 'Logo Resmi Pondok Pesantren Minnatul Huda',
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    manifest: '/manifest.json',
    favicon: '/favicon.ico',
  };
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function injectRouteMeta(html: string, pathname: string): string {
  const meta = getRouteMeta(pathname);
  const canonicalUrl = `${CANONICAL_ORIGIN}${meta.canonicalPath}`;
  const title = escapeHtmlAttr(meta.title);
  const description = escapeHtmlAttr(meta.description);
  const ogImage = escapeHtmlAttr(meta.ogImage);
  const ogImageAlt = escapeHtmlAttr(meta.ogImageAlt);
  const robots = escapeHtmlAttr(meta.robots);
  const canonical = escapeHtmlAttr(canonicalUrl);

  return html
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`)
    .replace(/<link rel="canonical" href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${canonical}" />`)
    .replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/?>/, `<meta name="description" content="${description}" />`)
    .replace(/<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/, `<meta name="robots" content="${robots}" />`)
    .replace(/<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${canonical}" />`)
    .replace(/<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${title}" />`)
    .replace(/<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${description}" />`)
    .replace(/<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/, `<meta property="og:image" content="${ogImage}" />`)
    .replace(/<meta\s+property="og:image:secure_url"\s+content="[^"]*"\s*\/?>/, `<meta property="og:image:secure_url" content="${ogImage}" />`)
    .replace(/<meta\s+property="og:image:alt"\s+content="[^"]*"\s*\/?>/, `<meta property="og:image:alt" content="${ogImageAlt}" />`)
    .replace(/<meta\s+name="twitter:url"\s+content="[^"]*"\s*\/?>/, `<meta name="twitter:url" content="${canonical}" />`)
    .replace(/<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/, `<meta name="twitter:title" content="${title}" />`)
    .replace(/<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/, `<meta name="twitter:description" content="${description}" />`)
    .replace(/<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/, `<meta name="twitter:image" content="${ogImage}" />`)
    .replace(/<meta\s+name="twitter:image:alt"\s+content="[^"]*"\s*\/?>/, `<meta name="twitter:image:alt" content="${ogImageAlt}" />`)
    .replace(/<meta\s+itemprop="name"\s+content="[^"]*"\s*\/?>/, `<meta itemprop="name" content="${title}" />`)
    .replace(/<meta\s+itemprop="description"\s+content="[^"]*"\s*\/?>/, `<meta itemprop="description" content="${description}" />`)
    .replace(/<meta\s+itemprop="image"\s+content="[^"]*"\s*\/?>/, `<meta itemprop="image" content="${ogImage}" />`);
}
