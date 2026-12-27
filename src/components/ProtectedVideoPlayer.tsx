import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Maximize2, Minimize2, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { LazyImage, LogoPulseLoader } from './LazyLoad';
import { Language, translations } from '../utils/translations';
import { preventMediaEvent } from '../utils/mediaProtection';

interface ProtectedVideoPlayerProps {
  src: string;
  poster?: string;
  posterAlt?: string;
  language: Language;
  className?: string;
  onPlayStateChange?: (playing: boolean) => void;
  externalPlaying?: boolean;
  onExternalPlayStateChange?: (playing: boolean) => void;
}

function formatVideoTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const total = Math.floor(seconds);
  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return hrs > 0 ? `${hrs}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
}

/**
 * Custom CDN-style protected video player that streams from our backend range proxy
 * without external Google Drive frames, top-right pop-out buttons, or right-click menus.
 * Keeps `aspect-video w-full` + `object-contain` so frames never crop on mobile or desktop.
 */
export const ProtectedVideoPlayer: React.FC<ProtectedVideoPlayerProps> = ({
  src,
  poster = '/gambar/thumbnail_videoprofil.webp',
  posterAlt = 'Video Profil',
  language,
  className = '',
  externalPlaying,
  onExternalPlayStateChange,
}) => {
  const t = translations[language];
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hideControlsTimerRef = useRef<number | null>(null);

  const [internalStarted, setInternalStarted] = useState(false);
  const hasStarted = externalPlaying !== undefined ? externalPlaying : internalStarted;
  const setHasStarted = useCallback(
    (next: boolean) => {
      if (onExternalPlayStateChange) {
        onExternalPlayStateChange(next);
      } else {
        setInternalStarted(next);
      }
    },
    [onExternalPlayStateChange]
  );

  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [bufferedPercent, setBufferedPercent] = useState(0);
  const [retryNonce, setRetryNonce] = useState(0);

  const labels = {
    play: language === 'en' ? 'Play video' : language === 'ar' ? 'تشغيل الفيديو' : 'Putar video',
    pause: language === 'en' ? 'Pause video' : language === 'ar' ? 'إيقاف مؤقت' : 'Jeda video',
    mute: language === 'en' ? 'Mute' : language === 'ar' ? 'كتم الصوت' : 'Bisukan suara',
    unmute: language === 'en' ? 'Unmute' : language === 'ar' ? 'إلغاء الكتم' : 'Aktifkan suara',
    fullscreen: language === 'en' ? 'Fullscreen' : language === 'ar' ? 'ملء الشاشة' : 'Layar penuh',
    exitFullscreen:
      language === 'en' ? 'Exit fullscreen' : language === 'ar' ? 'إنهاء ملء الشاشة' : 'Keluar layar penuh',
    errorText:
      language === 'en'
        ? 'Unable to load video stream.'
        : language === 'ar'
          ? 'تعذر تحميل الفيديو حالياً.'
          : 'Gagal memuat video.',
    retry: language === 'en' ? 'Retry' : language === 'ar' ? 'إعادة المحاولة' : 'Coba lagi',
    posterLabel: posterAlt || t.common.video_profile || 'Video Profil',
  };

  const scheduleHideControls = useCallback(() => {
    if (hideControlsTimerRef.current !== null) {
      window.clearTimeout(hideControlsTimerRef.current);
    }
    setControlsVisible(true);
    hideControlsTimerRef.current = window.setTimeout(() => {
      const vid = videoRef.current;
      if (vid && !vid.paused) {
        setControlsVisible(false);
      }
    }, 2800);
  }, []);

  useEffect(() => {
    return () => {
      if (hideControlsTimerRef.current !== null) {
        window.clearTimeout(hideControlsTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const handleFsChange = () => {
      const doc = document as Document & { webkitFullscreenElement?: Element | null };
      const activeEl = document.fullscreenElement || doc.webkitFullscreenElement || null;
      setIsFullscreen(Boolean(activeEl && containerRef.current && activeEl === containerRef.current));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    document.addEventListener('webkitfullscreenchange', handleFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFsChange);
      document.removeEventListener('webkitfullscreenchange', handleFsChange);
    };
  }, []);

  useEffect(() => {
    if (!hasStarted) {
      setIsPlaying(false);
      setIsBuffering(true);
      setHasError(false);
      setCurrentTime(0);
      setBufferedPercent(0);
    }
  }, [hasStarted, src]);

  const startPlayback = useCallback(() => {
    setHasError(false);
    setIsBuffering(true);
    setHasStarted(true);
    setControlsVisible(true);
    window.requestAnimationFrame(() => {
      const vid = videoRef.current;
      if (vid) {
        vid.play().catch(() => {
          // If autoplay with audio is blocked by browser policy, fall back to muted play
          vid.muted = true;
          setIsMuted(true);
          vid.play().catch(() => {});
        });
      }
    });
  }, [setHasStarted]);

  const togglePlayPause = useCallback(() => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused || vid.ended) {
      vid.play().catch(() => {});
    } else {
      vid.pause();
    }
    scheduleHideControls();
  }, [scheduleHideControls]);

  const toggleMute = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      const vid = videoRef.current;
      if (!vid) return;
      const nextMuted = !vid.muted;
      vid.muted = nextMuted;
      setIsMuted(nextMuted);
      scheduleHideControls();
    },
    [scheduleHideControls]
  );

  const toggleFullscreen = useCallback(
    async (e?: React.MouseEvent) => {
      e?.stopPropagation();
      const container = containerRef.current as
        | (HTMLDivElement & { webkitRequestFullscreen?: () => Promise<void> | void })
        | null;
      const doc = document as Document & {
        webkitExitFullscreen?: () => Promise<void> | void;
        webkitFullscreenElement?: Element | null;
      };
      if (!container) return;

      try {
        if (document.fullscreenElement || doc.webkitFullscreenElement) {
          if (document.exitFullscreen) await document.exitFullscreen();
          else if (doc.webkitExitFullscreen) await doc.webkitExitFullscreen();
        } else if (container.requestFullscreen) {
          await container.requestFullscreen();
        } else if (container.webkitRequestFullscreen) {
          await container.webkitRequestFullscreen();
        }
      } catch {
        // Ignore browser fullscreen denial cleanly
      }
      scheduleHideControls();
    },
    [scheduleHideControls]
  );

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const vid = videoRef.current;
    if (!vid || !Number.isFinite(vid.duration) || vid.duration <= 0) return;
    const nextTime = Number(e.target.value);
    vid.currentTime = nextTime;
    setCurrentTime(nextTime);
    scheduleHideControls();
  };

  const updateBuffered = () => {
    const vid = videoRef.current;
    if (!vid || !vid.duration || vid.buffered.length === 0) return;
    try {
      const end = vid.buffered.end(vid.buffered.length - 1);
      setBufferedPercent(Math.min(100, Math.max(0, (end / vid.duration) * 100)));
    } catch {
      // Ignore empty buffer range errors
    }
  };

  const playedPercent = duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;

  return (
    <div
      ref={containerRef}
      data-protected-media="true"
      onContextMenu={preventMediaEvent}
      onDragStart={preventMediaEvent}
      onMouseMove={() => hasStarted && scheduleHideControls()}
      onTouchStart={() => hasStarted && scheduleHideControls()}
      className={`relative w-full aspect-video overflow-hidden bg-black select-none ${
        isFullscreen ? 'rounded-none h-full' : 'rounded-[1.5rem] md:rounded-[2rem] shadow-2xl'
      } ${className}`}
    >
      {hasStarted ? (
        <>
          <video
            key={`${src}-${retryNonce}`}
            ref={videoRef}
            src={src}
            poster={poster}
            autoPlay
            playsInline
            preload="metadata"
            controls={false}
            controlsList="nodownload noplaybackrate"
            disablePictureInPicture
            disableRemotePlayback
            draggable={false}
            onContextMenu={preventMediaEvent}
            onDragStart={preventMediaEvent}
            onLoadStart={() => {
              setIsBuffering(true);
              setHasError(false);
            }}
            onLoadedMetadata={(e) => {
              const vid = e.currentTarget;
              setDuration(Number.isFinite(vid.duration) ? vid.duration : 0);
              setIsMuted(vid.muted);
              setIsBuffering(false);
              updateBuffered();
            }}
            onCanPlay={() => setIsBuffering(false)}
            onWaiting={() => setIsBuffering(true)}
            onPlaying={() => {
              setIsPlaying(true);
              setIsBuffering(false);
              scheduleHideControls();
            }}
            onPause={() => {
              setIsPlaying(false);
              setControlsVisible(true);
            }}
            onEnded={() => {
              setIsPlaying(false);
              setControlsVisible(true);
            }}
            onProgress={updateBuffered}
            onTimeUpdate={(e) => {
              setCurrentTime(e.currentTarget.currentTime);
              updateBuffered();
            }}
            onError={() => {
              setIsBuffering(false);
              setIsPlaying(false);
              setHasError(true);
            }}
            className="w-full h-full object-contain bg-black pointer-events-none select-none"
          />

          {/* Protective click/touch shield so direct right-click or long-press never targets <video> */}
          <div
            role="button"
            tabIndex={0}
            aria-label={isPlaying ? labels.pause : labels.play}
            onClick={togglePlayPause}
            onDoubleClick={() => void toggleFullscreen()}
            onKeyDown={(e) => {
              if (e.key === ' ' || e.key === 'Enter') {
                e.preventDefault();
                togglePlayPause();
              }
            }}
            onContextMenu={preventMediaEvent}
            onDragStart={preventMediaEvent}
            className="absolute inset-0 z-10 cursor-pointer flex items-center justify-center focus:outline-none"
          >
            {!isPlaying && !isBuffering && !hasError && (
              <div className="w-14 h-14 md:w-16 md:h-16 bg-black/45 backdrop-blur-md rounded-full flex items-center justify-center text-white border border-white/30 shadow-xl transition-transform duration-200 hover:scale-105">
                <Play className="w-6 h-6 md:w-7 md:h-7 ml-0.5" fill="currentColor" />
              </div>
            )}
          </div>

          {/* Buffering overlay */}
          {isBuffering && !hasError && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/40 z-20 pointer-events-none">
              <LogoPulseLoader sizeClass="w-12 h-12 md:w-14 md:h-14" />
            </div>
          )}

          {/* Error fallback overlay */}
          {hasError && (
            <div
              onContextMenu={preventMediaEvent}
              className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-3 bg-slate-950/90 px-4 text-center text-white"
            >
              <p className="text-sm font-medium text-slate-200">{labels.errorText}</p>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setHasError(false);
                  setIsBuffering(true);
                  setRetryNonce((n) => n + 1);
                }}
                className="inline-flex items-center gap-2 rounded-full bg-emerald-600 hover:bg-emerald-500 px-4 py-2 text-xs font-bold text-white transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {labels.retry}
              </button>
            </div>
          )}

          {/* Sleek CDN-grade custom bottom control bar (strictly LTR timeline) */}
          {!hasError && (
            <div
              dir="ltr"
              onClick={(e) => e.stopPropagation()}
              onContextMenu={preventMediaEvent}
              className={`absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-3 pb-2.5 pt-8 sm:px-4 sm:pb-3 transition-opacity duration-200 ${
                controlsVisible || !isPlaying ? 'opacity-100' : 'opacity-0 pointer-events-none'
              }`}
            >
              <div className="relative h-4 flex items-center mb-1.5 group/seek">
                <div className="w-full h-1 sm:h-1.5 bg-white/25 rounded-full overflow-hidden relative">
                  <div
                    className="absolute inset-y-0 left-0 bg-white/40 rounded-full transition-[width] duration-150"
                    style={{ width: `${bufferedPercent}%` }}
                  />
                  <div
                    className="absolute inset-y-0 left-0 bg-emerald-500 rounded-full"
                    style={{ width: `${playedPercent}%` }}
                  />
                </div>
                <input
                  type="range"
                  min={0}
                  max={duration > 0 ? duration : 100}
                  step={0.1}
                  value={Math.min(currentTime, duration || 100)}
                  onChange={handleSeek}
                  aria-label="Seek video timeline"
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between gap-2 text-white">
                <div className="flex items-center gap-2 sm:gap-3">
                  <button
                    type="button"
                    onClick={togglePlayPause}
                    aria-label={isPlaying ? labels.pause : labels.play}
                    className="p-1.5 rounded-lg hover:bg-white/15 transition-colors cursor-pointer"
                  >
                    {isPlaying ? (
                      <Pause className="w-4 h-4 sm:w-5 sm:h-5" fill="currentColor" />
                    ) : (
                      <Play className="w-4 h-4 sm:w-5 sm:h-5" fill="currentColor" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={toggleMute}
                    aria-label={isMuted ? labels.unmute : labels.mute}
                    className="p-1.5 rounded-lg hover:bg-white/15 transition-colors cursor-pointer"
                  >
                    {isMuted ? <VolumeX className="w-4 h-4 sm:w-5 sm:h-5" /> : <Volume2 className="w-4 h-4 sm:w-5 sm:h-5" />}
                  </button>

                  <span className="text-[11px] sm:text-xs font-medium tabular-nums text-white/90 select-none">
                    {formatVideoTime(currentTime)} / {formatVideoTime(duration)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={(e) => void toggleFullscreen(e)}
                  aria-label={isFullscreen ? labels.exitFullscreen : labels.fullscreen}
                  className="p-1.5 rounded-lg hover:bg-white/15 transition-colors cursor-pointer"
                >
                  {isFullscreen ? (
                    <Minimize2 className="w-4 h-4 sm:w-5 sm:h-5" />
                  ) : (
                    <Maximize2 className="w-4 h-4 sm:w-5 sm:h-5" />
                  )}
                </button>
              </div>
            </div>
          )}
        </>
      ) : (
        <button
          type="button"
          onClick={startPlayback}
          onContextMenu={preventMediaEvent}
          onDragStart={preventMediaEvent}
          aria-label={`${labels.play}: ${labels.posterLabel}`}
          className="w-full h-full relative cursor-pointer group block text-left focus:outline-none"
        >
          <LazyImage
            src={poster}
            alt={labels.posterLabel}
            wrapperClassName="relative w-full h-full overflow-hidden"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
          />
          <div className="absolute inset-0 bg-black/35 group-hover:bg-black/20 transition-colors flex items-center justify-center z-20">
            <div className="w-16 h-16 md:w-20 md:h-20 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white border border-white/40 group-hover:scale-110 transition-transform shadow-xl">
              <Play className="w-8 h-8 md:w-10 md:h-10 ml-1 md:ml-1.5" fill="currentColor" />
            </div>
          </div>
        </button>
      )}
    </div>
  );
};
