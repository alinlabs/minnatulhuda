import { useEffect } from 'react';
import { CANONICAL_ORIGIN, getRouteMeta } from '../utils/seo';

export function useDocumentMeta(pathname: string) {
  useEffect(() => {
    const meta = getRouteMeta(pathname);
    const canonicalUrl = `${CANONICAL_ORIGIN}${meta.canonicalPath}`;

    document.title = meta.title;

    const getOrCreateLink = (rel: string) => {
      let link = document.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null;
      if (!link) {
        link = document.createElement('link');
        link.rel = rel;
        document.head.appendChild(link);
      }
      return link;
    };

    const getOrCreateMeta = (attr: 'name' | 'property' | 'itemprop', key: string) => {
      let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      return el;
    };

    getOrCreateLink('manifest').href = meta.manifest;
    getOrCreateLink('canonical').href = canonicalUrl;
    const iconLink = document.querySelector('link[rel="icon"][type="image/x-icon"]') as HTMLLinkElement | null;
    if (iconLink) iconLink.href = meta.favicon;

    getOrCreateMeta('name', 'description').content = meta.description;
    getOrCreateMeta('name', 'robots').content = meta.robots;

    getOrCreateMeta('property', 'og:url').content = canonicalUrl;
    getOrCreateMeta('property', 'og:title').content = meta.title;
    getOrCreateMeta('property', 'og:description').content = meta.description;
    getOrCreateMeta('property', 'og:image').content = meta.ogImage;
    getOrCreateMeta('property', 'og:image:secure_url').content = meta.ogImage;
    getOrCreateMeta('property', 'og:image:alt').content = meta.ogImageAlt;

    getOrCreateMeta('name', 'twitter:url').content = canonicalUrl;
    getOrCreateMeta('name', 'twitter:title').content = meta.title;
    getOrCreateMeta('name', 'twitter:description').content = meta.description;
    getOrCreateMeta('name', 'twitter:image').content = meta.ogImage;
    getOrCreateMeta('name', 'twitter:image:alt').content = meta.ogImageAlt;

    getOrCreateMeta('itemprop', 'name').content = meta.title;
    getOrCreateMeta('itemprop', 'description').content = meta.description;
    getOrCreateMeta('itemprop', 'image').content = meta.ogImage;
  }, [pathname]);
}
