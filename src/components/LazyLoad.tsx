import React, { useEffect, useRef, useState } from 'react';
import {
  isImageCached,
  markImageCached,
  unmarkImageCached,
  isVideoCached,
  markVideoCached,
  unmarkVideoCached,
} from '../utils/mediaCache';
import { preventMediaEvent } from '../utils/mediaProtection';

const WEB_LOGO_SRC = '/gambar/logo.png';

/**
 * Observes when an element approaches the viewport (once).
 * Uses a generous default rootMargin so media begins fetching well before becoming visible,
 * and never resets to false when scrolling away or back up.
 */
export function useInViewOnce<T extends HTMLElement>(
  ref: React.RefObject<T | null>,
  options: { rootMargin?: string; delayMs?: number; disabled?: boolean } = {}
) {
  const { rootMargin = '600px 0px', disabled = false } = options;
  const [inView, setInView] = useState(disabled);

  useEffect(() => {
    if (disabled || inView) return;

    const node = ref.current;
    if (!node) return;

    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setInView(true);
            observer.disconnect();
            break;
          }
        }
      },
      { rootMargin, threshold: 0.01 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [ref, rootMargin, disabled, inView]);

  return { inView: disabled || inView, ready: disabled || inView };
}

interface LogoPulseLoaderProps {
  grayscale?: boolean;
  sizeClass?: string;
  className?: string;
}

/**
 * Displays the site logo pulsing smoothly in opacity only (no scale/size change).
 * Reserved for genuine async media/iframe fallbacks — never used to hide static card shells.
 */
export function LogoPulseLoader({
  grayscale = false,
  sizeClass = 'w-10 h-10 md:w-12 md:h-12',
  className = '',
}: LogoPulseLoaderProps) {
  return (
    <div
      className={`flex items-center justify-center select-none pointer-events-none ${className}`}
      aria-hidden="true"
    >
      <img
        src={WEB_LOGO_SRC}
        alt=""
        draggable={false}
        className={`${sizeClass} object-contain animate-logo-pulse ${
          grayscale ? 'grayscale contrast-75' : ''
        }`}
      />
    </div>
  );
}

interface LazyImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  wrapperClassName?: string;
  logoSizeClass?: string;
  rootMargin?: string;
  delayMs?: number;
  eager?: boolean;
}

/**
 * Fixed-slot image loader that caches loaded URLs permanently in memory.
 * Only the image source waits to decode — the card/container shell stays fixed.
 * Once cached (or already decoded by the browser), renders immediately with zero placeholder flash
 * and zero opacity transition on subsequent scrolls or route returns.
 */
export function LazyImage({
  src,
  alt = '',
  className = 'w-full h-full object-cover',
  wrapperClassName = 'relative w-full h-full overflow-hidden',
  logoSizeClass = 'w-10 h-10 md:w-12 md:h-12',
  eager = false,
  onLoad,
  onError,
  ...rest
}: LazyImageProps) {
  const cachedNow = isImageCached(src);
  const imgRef = useRef<HTMLImageElement>(null);

  const [loadedSrc, setLoadedSrc] = useState<string | null>(() => (cachedNow && src ? src : null));
  const [errorSrc, setErrorSrc] = useState<string | null>(null);

  const isLoaded = Boolean(src && (cachedNow || loadedSrc === src));
  const hasError = Boolean(src && errorSrc === src && !cachedNow);

  useEffect(() => {
    const img = imgRef.current;
    if (!img || !src) return;
    if (img.complete) {
      if (img.naturalWidth > 0) {
        markImageCached(src);
        setLoadedSrc(src);
        setErrorSrc(null);
      } else {
        unmarkImageCached(src);
        setErrorSrc(src);
      }
    }
  }, [src]);

  const showPlaceholder = !src || (!isLoaded && !cachedNow) || hasError;

  return (
    <div
      className={wrapperClassName}
      data-loaded={isLoaded ? 'true' : 'false'}
      data-protected-media="true"
      onContextMenu={preventMediaEvent}
      onDragStart={preventMediaEvent}
    >
      {showPlaceholder && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-100/80 dark:bg-slate-800/80 z-10 pointer-events-none">
          {hasError ? (
            <LogoPulseLoader sizeClass={logoSizeClass} grayscale />
          ) : (
            <div className="w-full h-full bg-slate-200/45 dark:bg-slate-700/35" aria-hidden="true" />
          )}
        </div>
      )}
      {src && !hasError && (
        <>
          <img
            ref={imgRef}
            src={src}
            alt={alt}
            loading="eager"
            decoding="async"
            draggable={false}
            onContextMenu={preventMediaEvent}
            onDragStart={preventMediaEvent}
            onLoad={(e) => {
              markImageCached(src);
              setErrorSrc(null);
              setLoadedSrc(src);
              onLoad?.(e);
            }}
            onError={(e) => {
              unmarkImageCached(src);
              setErrorSrc(src);
              onError?.(e);
            }}
            className={`${className} pointer-events-none select-none ${
              cachedNow
                ? 'opacity-100'
                : `transition-opacity duration-150 ${isLoaded ? 'opacity-100' : 'opacity-0'}`
            }`}
            {...rest}
          />
          <div
            aria-hidden="true"
            onContextMenu={preventMediaEvent}
            onDragStart={preventMediaEvent}
            className="absolute inset-0 z-[5] select-none"
          />
        </>
      )}
    </div>
  );
}

interface LazyVideoProps extends React.VideoHTMLAttributes<HTMLVideoElement> {
  wrapperClassName?: string;
  logoSizeClass?: string;
  rootMargin?: string;
  delayMs?: number;
  active?: boolean;
}

/**
 * Viewport-gated video component that keeps its `src` permanently attached once loaded
 * (only pausing/playing on visibility changes) so scrolling back never reloads or flashes.
 */
export function LazyVideo({
  src,
  className = 'w-full h-full object-cover',
  wrapperClassName = 'relative w-full h-full overflow-hidden',
  logoSizeClass = 'w-12 h-12 md:w-14 md:h-14',
  rootMargin = '500px 0px',
  active = true,
  autoPlay = true,
  muted = true,
  playsInline = true,
  preload = 'metadata',
  onLoadedData,
  onCanPlay,
  onError,
  ...rest
}: LazyVideoProps) {
  const cachedNow = isVideoCached(src);
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { ready } = useInViewOnce(containerRef, {
    rootMargin,
    disabled: cachedNow,
  });

  const [hasAttached, setHasAttached] = useState(cachedNow);
  const [readySrc, setReadySrc] = useState<string | null>(() => (cachedNow && src ? src : null));
  const [errorSrc, setErrorSrc] = useState<string | null>(null);

  useEffect(() => {
    if ((ready || cachedNow) && !hasAttached) {
      setHasAttached(true);
    }
  }, [ready, cachedNow, hasAttached]);

  const hasError = Boolean(src && errorSrc === src && !cachedNow);
  const videoReady = Boolean(src && (cachedNow || readySrc === src));
  const shouldAttachSrc = Boolean((hasAttached || ready || cachedNow) && src && !hasError);

  useEffect(() => {
    const el = videoRef.current;
    if (!el || !shouldAttachSrc || typeof IntersectionObserver === 'undefined') return;

    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && active) {
            if (autoPlay && el.paused) {
              el.play().catch(() => {});
            }
          } else if (!el.paused) {
            el.pause();
          }
        }
      },
      { threshold: 0.05 }
    );

    visibilityObserver.observe(el);
    return () => visibilityObserver.disconnect();
  }, [shouldAttachSrc, active, autoPlay]);

  useEffect(() => {
    const el = videoRef.current;
    if (!el || !shouldAttachSrc) return;
    if (!active && !el.paused) {
      el.pause();
    } else if (active && autoPlay && el.paused && videoReady) {
      el.play().catch(() => {});
    }
  }, [active, autoPlay, shouldAttachSrc, videoReady]);

  return (
    <div
      ref={containerRef}
      className={wrapperClassName}
      data-loaded={videoReady ? 'true' : 'false'}
      data-protected-media="true"
      onContextMenu={preventMediaEvent}
      onDragStart={preventMediaEvent}
    >
      {(!videoReady || hasError || !src) && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-900/80 z-10">
          {hasError ? (
            <LogoPulseLoader sizeClass={logoSizeClass} grayscale />
          ) : (
            <div className="w-full h-full bg-slate-800/60" aria-hidden="true" />
          )}
        </div>
      )}
      {!hasError && (
        <>
          <video
            ref={videoRef}
            src={shouldAttachSrc ? src : undefined}
            autoPlay={autoPlay && shouldAttachSrc && active}
            muted={muted}
            playsInline={playsInline}
            preload={shouldAttachSrc ? preload : 'none'}
            controls={false}
            controlsList="nodownload noplaybackrate"
            disablePictureInPicture
            disableRemotePlayback
            draggable={false}
            onContextMenu={preventMediaEvent}
            onDragStart={preventMediaEvent}
            onLoadedData={(e) => {
              if (src) {
                markVideoCached(src);
                setReadySrc(src);
                setErrorSrc(null);
              }
              onLoadedData?.(e);
            }}
            onCanPlay={(e) => {
              if (src) {
                markVideoCached(src);
                setReadySrc(src);
                setErrorSrc(null);
              }
              onCanPlay?.(e);
            }}
            onError={(e) => {
              if (src) {
                unmarkVideoCached(src);
                setErrorSrc(src);
              }
              onError?.(e);
            }}
            className={`${className} pointer-events-none select-none ${
              cachedNow
                ? 'opacity-100'
                : `transition-opacity duration-200 ${videoReady ? 'opacity-100' : 'opacity-0'}`
            }`}
            {...rest}
          />
          <div
            aria-hidden="true"
            onContextMenu={preventMediaEvent}
            onDragStart={preventMediaEvent}
            className="absolute inset-0 z-[5] select-none"
          />
        </>
      )}
    </div>
  );
}

interface LazyElementProps {
  children: React.ReactNode;
  className?: string;
  placeholderClassName?: string;
  minHeightClass?: string;
  logoSizeClass?: string;
  rootMargin?: string;
  delayMs?: number;
}

/**
 * Pass-through fixed wrapper kept for API compatibility.
 * Static UI cards and bundled text render immediately in their fixed position
 * without hiding behind placeholders or re-triggering on scroll.
 */
export function LazyElement({ children, className = '' }: LazyElementProps) {
  return <div className={className}>{children}</div>;
}
