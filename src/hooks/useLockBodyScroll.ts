import { useEffect } from 'react';

let activeLockCount = 0;
let savedScrollY = 0;
let prevStyles: {
  htmlOverflow: string;
  bodyOverflow: string;
  bodyPosition: string;
  bodyTop: string;
  bodyLeft: string;
  bodyRight: string;
  bodyWidth: string;
  bodyPaddingRight: string;
} | null = null;

/**
 * Locks the document viewport while any modal, splash, or sidebar is open
 * so the underlying page remains stationary and scrolling occurs only inside overlays.
 */
export function useLockBodyScroll(locked: boolean) {
  useEffect(() => {
    if (!locked || typeof window === 'undefined') return;

    if (activeLockCount === 0) {
      const html = document.documentElement;
      const body = document.body;
      savedScrollY = window.scrollY;
      const scrollbarWidth = window.innerWidth - html.clientWidth;

      prevStyles = {
        htmlOverflow: html.style.overflow,
        bodyOverflow: body.style.overflow,
        bodyPosition: body.style.position,
        bodyTop: body.style.top,
        bodyLeft: body.style.left,
        bodyRight: body.style.right,
        bodyWidth: body.style.width,
        bodyPaddingRight: body.style.paddingRight,
      };

      html.style.overflow = 'hidden';
      body.style.overflow = 'hidden';
      body.style.position = 'fixed';
      body.style.top = `-${savedScrollY}px`;
      body.style.left = '0';
      body.style.right = '0';
      body.style.width = '100%';
      if (scrollbarWidth > 0) {
        body.style.paddingRight = `${scrollbarWidth}px`;
      }
    }

    activeLockCount += 1;

    return () => {
      activeLockCount = Math.max(0, activeLockCount - 1);
      if (activeLockCount === 0 && prevStyles) {
        const html = document.documentElement;
        const body = document.body;

        html.style.overflow = prevStyles.htmlOverflow;
        body.style.overflow = prevStyles.bodyOverflow;
        body.style.position = prevStyles.bodyPosition;
        body.style.top = prevStyles.bodyTop;
        body.style.left = prevStyles.bodyLeft;
        body.style.right = prevStyles.bodyRight;
        body.style.width = prevStyles.bodyWidth;
        body.style.paddingRight = prevStyles.bodyPaddingRight;

        prevStyles = null;
        window.scrollTo(0, savedScrollY);
      }
    };
  }, [locked]);
}
