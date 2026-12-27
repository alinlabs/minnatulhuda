export function getPageScrollTop(): number {
  if (typeof window === 'undefined') return 0;
  if (document.body.style.position === 'fixed') {
    const top = Math.abs(parseInt(document.body.style.top || '0', 10));
    return Number.isNaN(top) ? 0 : top;
  }
  return window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0;
}

export function scrollPageToTop(behavior: ScrollBehavior = 'auto'): void {
  if (typeof window === 'undefined') return;
  window.scrollTo({ top: 0, behavior });
}
