export interface KeyboardLikeEvent {
  key: string;
  ctrlKey?: boolean;
  metaKey?: boolean;
  shiftKey?: boolean;
  altKey?: boolean;
}

/**
 * Checks whether a key combination attempts to view page source, save the page,
 * or open browser developer inspection shortcuts while keeping normal typing/copying
 * inside text inputs working smoothly.
 */
export function isProtectedShortcut(e: KeyboardLikeEvent, isFormInput = false): boolean {
  const key = (e.key || '').toLowerCase();
  const hasModifier = Boolean(e.ctrlKey || e.metaKey);

  if (key === 'f12') return true;
  if (hasModifier && e.shiftKey && (key === 'i' || key === 'j' || key === 'c')) return true;
  if (e.metaKey && e.altKey && (key === 'i' || key === 'j' || key === 'c' || key === 'u')) return true;
  if (hasModifier && key === 'u') return true;
  if (hasModifier && key === 's') return true;

  if (!isFormInput && hasModifier && key === 'p') return true;

  return false;
}

export function isEditableElement(target: EventTarget | null): boolean {
  if (!target || typeof HTMLElement === 'undefined' || !(target instanceof HTMLElement)) {
    return false;
  }
  const tag = target.tagName.toUpperCase();
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

export function isDraggableMediaElement(target: EventTarget | null): boolean {
  if (!target || typeof HTMLElement === 'undefined' || !(target instanceof HTMLElement)) {
    return false;
  }
  const tag = target.tagName.toUpperCase();
  if (tag === 'IMG' || tag === 'VIDEO' || tag === 'PICTURE' || tag === 'SOURCE') {
    return true;
  }
  return Boolean(target.closest('img, video, picture, [data-protected-media]'));
}

export function preventMediaEvent(e: { preventDefault: () => void; stopPropagation?: () => void }): void {
  e.preventDefault();
}

/**
 * Installs global capture-phase protections so right-clicking, dragging, long-pressing,
 * or triggering inspect/save shortcuts cannot expose image/video source URLs.
 */
export function installGlobalMediaProtection(): () => void {
  if (typeof document === 'undefined') return () => {};

  const handleContextMenu = (e: MouseEvent) => {
    e.preventDefault();
  };

  const handleDragStart = (e: DragEvent) => {
    if (isDraggableMediaElement(e.target)) {
      e.preventDefault();
    }
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (isProtectedShortcut(e, isEditableElement(e.target))) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  document.addEventListener('contextmenu', handleContextMenu, { capture: true });
  document.addEventListener('dragstart', handleDragStart, { capture: true });
  document.addEventListener('keydown', handleKeyDown, { capture: true });

  return () => {
    document.removeEventListener('contextmenu', handleContextMenu, { capture: true });
    document.removeEventListener('dragstart', handleDragStart, { capture: true });
    document.removeEventListener('keydown', handleKeyDown, { capture: true });
  };
}
