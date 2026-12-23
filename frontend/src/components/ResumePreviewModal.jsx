import { useCallback, useEffect, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, MOTION_OK_QUERY } from '../animations/registerGsap.js';
import { safeUrl } from '../profile.js';
import { RESUME_PREVIEW_IMAGES, RESUME_PREVIEW_MANIFEST_URL } from '../resumeApi.js';
import { RESUME_PREVIEW_SIZES } from '../utils/imageSources.js';
import { acquireScrollLock, releaseScrollLock } from '../utils/scrollLock.js';
import ResponsiveImage from './ResponsiveImage.jsx';
import {
  CloseIcon,
  DownloadIcon,
  FileTextIcon,
  FullscreenExitIcon,
  FullscreenIcon,
  LoaderIcon,
  PlusIcon,
} from './Icons.jsx';

// Visitor preview renders page images (see scripts/generate-resume-preview.py)
// so the original PDF is never delivered to the browser. Downloading that PDF
// is owner-only and handled by `onOwnerDownload` (password prompt).
const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'img[tabindex]',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

const ZOOM_LEVELS = [1, 1.25, 1.5, 2, 3];
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

function focusableElements(container) {
  if (!container) return [];
  return [...container.querySelectorAll(FOCUSABLE_SELECTOR)].filter(
    (element) => !element.hasAttribute('disabled') && element.getClientRects().length > 0,
  );
}

export default function ResumePreviewModal({
  open = false,
  onClose,
  onOwnerDownload,
  previewImages = RESUME_PREVIEW_IMAGES,
  triggerRef = null,
}) {
  const [rendered, setRendered] = useState(open);
  const [closing, setClosing] = useState(false);
  const [pages, setPages] = useState(previewImages);
  const [loadedSrc, setLoadedSrc] = useState('');
  const [imageFailed, setImageFailed] = useState(false);
  const [zoomIndex, setZoomIndex] = useState(0);
  const [fullScreen, setFullScreen] = useState(false);
  const overlayRef = useRef(null);
  const dialogRef = useRef(null);
  const closeButtonRef = useRef(null);
  const previouslyFocusedRef = useRef(null);
  const previousScrollRef = useRef(null);

  const zoom = ZOOM_LEVELS[zoomIndex] || 1;

  const restoreFocusAndScroll = useCallback(() => {
    const trigger = triggerRef?.current?.isConnected ? triggerRef.current : null;
    const target = trigger || previouslyFocusedRef.current;
    if (target && typeof target.focus === 'function') target.focus({ preventScroll: true });
    previouslyFocusedRef.current = null;

    const scrollY = previousScrollRef.current;
    previousScrollRef.current = null;
    if (typeof scrollY === 'number') {
      try {
        window.scrollTo({ top: scrollY, behavior: 'instant' });
      } catch {
        window.scrollTo(0, scrollY);
      }
    }
  }, [triggerRef]);

  const finishClose = useCallback(() => {
    setRendered(false);
    setClosing(false);
    setZoomIndex(0);
    setLoadedSrc('');
    setImageFailed(false);
    setPages(RESUME_PREVIEW_IMAGES);
    if (document.fullscreenElement && typeof document.exitFullscreen === 'function') {
      document.exitFullscreen().catch(() => {});
    }
    restoreFocusAndScroll();
  }, [restoreFocusAndScroll]);

  useEffect(() => {
    if (open) {
      if (!rendered) {
        previouslyFocusedRef.current = document.activeElement;
        previousScrollRef.current = window.scrollY;
      }
      setRendered(true);
      setClosing(false);
      setZoomIndex(0);
      setLoadedSrc('');
      setImageFailed(false);
      setPages(previewImages);
      return;
    }

    if (rendered) setClosing(true);
    // `previewImages` is a stable default constant unless a parent overrides it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, rendered]);

  useEffect(() => {
    if (!rendered) return undefined;

    if (!previouslyFocusedRef.current) previouslyFocusedRef.current = document.activeElement;
    if (previousScrollRef.current === null) previousScrollRef.current = window.scrollY;
    acquireScrollLock();

    const onFullScreenChange = () => setFullScreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFullScreenChange);

    return () => {
      releaseScrollLock();
      document.removeEventListener('fullscreenchange', onFullScreenChange);
    };
  }, [rendered]);

  useEffect(() => () => restoreFocusAndScroll(), [restoreFocusAndScroll]);

  // Focus after the entrance animation: focusing while GSAP still has the
  // dialog at opacity 0 / visibility hidden silently fails in Chrome.
  useEffect(() => {
    if (!rendered || closing) return undefined;
    const delay = window.matchMedia(REDUCED_MOTION_QUERY).matches ? 0 : 150;
    const timer = window.setTimeout(() => closeButtonRef.current?.focus({ preventScroll: true }), delay);
    return () => window.clearTimeout(timer);
  }, [rendered, closing]);

  const requestClose = useCallback(() => {
    onClose?.();
  }, [onClose]);

  useEffect(() => {
    if (!rendered) return undefined;

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        if (document.fullscreenElement && typeof document.exitFullscreen === 'function') {
          document.exitFullscreen().catch(() => {});
        }
        requestClose();
        return;
      }

      if (event.key !== 'Tab') return;
      const focusables = focusableElements(dialogRef.current);
      if (!focusables.length) {
        event.preventDefault();
        dialogRef.current?.focus();
        return;
      }

      const first = focusables[0];
      const last = focusables.at(-1);
      const activeElement = document.activeElement;

      if (event.shiftKey && (activeElement === first || !dialogRef.current?.contains(activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (activeElement === last || !dialogRef.current?.contains(activeElement))) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [rendered, requestClose]);

  // Refresh the page list from the generated manifest (the fallback constant
  // covers the window before the fetch resolves or if it ever fails).
  useEffect(() => {
    if (!rendered) return undefined;
    const controller = new AbortController();
    let cancelled = false;

    (async () => {
      try {
        const response = await fetch(RESUME_PREVIEW_MANIFEST_URL, { signal: controller.signal });
        if (!response.ok) return;
        const data = await response.json();
        const manifestPages = (Array.isArray(data?.pages) ? data.pages : []).map(safeUrl).filter(Boolean);
        if (!cancelled && manifestPages.length) {
          // Loading state is derived from loadedSrc vs pages[0], so a refreshed
          // list like this never strands the spinner on an already-loaded image.
          setPages(manifestPages);
        }
      } catch {
        // Keep the built-in page list.
      }
    })();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [rendered]);

  useGSAP(() => {
    if (!rendered) return undefined;

    const overlay = overlayRef.current;
    const dialog = dialogRef.current;
    if (!overlay || !dialog) return undefined;

    const motionMedia = gsap.matchMedia();
    const focusCloseButton = () => closeButtonRef.current?.focus({ preventScroll: true });

    if (closing) {
      motionMedia.add(MOTION_OK_QUERY, () => {
        const timeline = gsap.timeline({ onComplete: finishClose });
        timeline
          .to(dialog, { autoAlpha: 0, y: 16, scale: 0.98, duration: 0.12, ease: 'power2.in' }, 0)
          .to(overlay, { autoAlpha: 0, duration: 0.12, ease: 'power2.inOut' }, 0);
        return () => timeline.kill();
      });
      motionMedia.add(REDUCED_MOTION_QUERY, () => { finishClose(); });
    } else {
      motionMedia.add(MOTION_OK_QUERY, () => {
        gsap.set(overlay, { autoAlpha: 0 });
        gsap.set(dialog, { autoAlpha: 0, y: 24, scale: 0.97 });

        const timeline = gsap.timeline();
        timeline
          .to(overlay, { autoAlpha: 1, duration: 0.15, ease: 'power2.out' }, 0)
          .to(dialog, { autoAlpha: 1, y: 0, scale: 1, duration: 0.15, ease: 'power3.out' }, 0);

        focusCloseButton();
        return () => timeline.kill();
      });
      motionMedia.add(REDUCED_MOTION_QUERY, () => {
        gsap.set(overlay, { autoAlpha: 1 });
        gsap.set(dialog, { autoAlpha: 1, y: 0, scale: 1 });
        focusCloseButton();
      });
    }

    return () => motionMedia.revert();
  }, { scope: overlayRef, dependencies: [rendered, closing], revertOnUpdate: true });

  async function toggleFullScreen() {
    try {
      if (document.fullscreenElement) {
        if (typeof document.exitFullscreen === 'function') await document.exitFullscreen();
      } else if (typeof dialogRef.current?.requestFullscreen === 'function') {
        await dialogRef.current.requestFullscreen();
      }
    } catch {
      // Full-screen can be blocked by browser or permissions policy; preview remains usable.
    }
  }

  if (!rendered) return null;

  const hasPages = pages.length > 0;
  const showLoading = hasPages && !imageFailed && loadedSrc !== pages[0];
  const dialogSizeClass = fullScreen
    ? 'h-full max-h-full w-full max-w-none'
    : 'h-[calc(100dvh-1rem)] max-h-[calc(100dvh-1rem)] w-full sm:h-[90dvh] sm:max-h-[90dvh] sm:max-w-[min(90vw,87.5rem)]';

  const secondaryActionClass =
    'inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-ink/15 bg-paper px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-ink transition hover:border-burnt hover:text-burnt-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-burnt sm:w-auto';
  const zoomButtonClass =
    'inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-ink/15 bg-paper px-4 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-ink transition hover:border-burnt hover:text-burnt-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-burnt disabled:cursor-not-allowed disabled:opacity-45';

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[120] flex items-center justify-center bg-charcoal/80 p-2 backdrop-blur-sm sm:p-6"
      onClick={(event) => { if (event.target === event.currentTarget) requestClose(); }}
      data-resume-modal-overlay
    >
      <div
        ref={dialogRef}
        id="resume-preview-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="resume-preview-title"
        tabIndex="-1"
        className={`relative flex ${dialogSizeClass} min-w-0 flex-col overflow-hidden rounded-md border border-hairline bg-paper text-ink shadow-[0_36px_90px_rgba(18,17,16,0.5)]`}
        onClick={(event) => event.stopPropagation()}
      >
        <header className="flex shrink-0 items-start justify-between gap-4 border-b border-hairline px-4 py-4 sm:px-6">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-burnt-deep">Resume</p>
            <h2 id="resume-preview-title" className="mt-1 font-display text-xl leading-snug font-semibold tracking-[-0.02em] sm:text-2xl">
              Resume Preview
            </h2>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={requestClose}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-hairline bg-paper-alt text-ink transition duration-150 hover:border-burnt hover:bg-burnt hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-burnt"
            aria-label="Close resume preview"
            data-resume-action
          >
            <CloseIcon size={18} />
          </button>
        </header>

        <div className="relative min-h-0 flex-1 overflow-hidden bg-paper-alt">
          {hasPages && !imageFailed ? (
            <>
              <div className="h-full overflow-auto px-3 py-4 sm:px-6 sm:py-6">
                <div className="flex min-w-0 flex-col gap-4 sm:gap-6">
                  {pages.map((src, index) => (
                    <ResponsiveImage
                      key={src}
                      src={src}
                      alt={`Resume page ${index + 1}`}
                      sizes={RESUME_PREVIEW_SIZES}
                      loading="eager"
                      decoding="async"
                      draggable="false"
                      onLoad={() => { if (index === 0) setLoadedSrc(src); }}
                      onError={() => setImageFailed(true)}
                      className="block h-auto max-w-none border border-hairline bg-white shadow-sm transition-[width] duration-150"
                      style={{ width: `${zoom * 100}%` }}
                    />
                  ))}
                </div>
              </div>
              {showLoading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-paper-alt/90 p-6 text-center text-ink-muted">
                  <LoaderIcon size={32} className="animate-spin text-burnt motion-reduce:animate-none" />
                  <p className="text-sm" role="status">Loading resume…</p>
                </div>
              )}
            </>
          ) : (
            <div className="flex h-full min-h-[45dvh] flex-col items-center justify-center gap-3 p-6 text-center text-ink-muted">
              <FileTextIcon size={32} />
              <p className="max-w-sm text-sm" role="alert">
                The resume preview images could not be loaded. Please try again later.
              </p>
            </div>
          )}
        </div>

        <footer className="shrink-0 border-t border-hairline bg-paper-alt/50 px-4 py-4 sm:px-6">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2" aria-label="Resume preview zoom controls">
              <span className="mr-1 text-xs font-medium text-ink-muted">
                {pages.length} {pages.length === 1 ? 'page' : 'pages'}
              </span>
              <button
                type="button"
                onClick={() => setZoomIndex((index) => Math.max(0, index - 1))}
                disabled={zoomIndex === 0}
                className={zoomButtonClass}
                aria-label="Zoom out resume preview"
                data-resume-action
              >
                <span aria-hidden="true" className="text-base leading-none">âˆ’</span>
                Zoom out
              </button>
              <span className="min-w-12 text-center text-xs font-medium text-ink-muted" aria-live="polite">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoomIndex((index) => Math.min(ZOOM_LEVELS.length - 1, index + 1))}
                disabled={zoomIndex === ZOOM_LEVELS.length - 1}
                className={zoomButtonClass}
                aria-label="Zoom in resume preview"
                data-resume-action
              >
                <PlusIcon size={14} />
                Zoom in
              </button>
              {zoomIndex > 0 && (
                <button
                  type="button"
                  onClick={() => setZoomIndex(0)}
                  className={zoomButtonClass}
                  data-resume-action
                >
                  Reset zoom
                </button>
              )}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
              <button
                type="button"
                onClick={toggleFullScreen}
                className={secondaryActionClass}
                aria-pressed={fullScreen}
                data-resume-action
              >
                {fullScreen ? <FullscreenExitIcon size={15} /> : <FullscreenIcon size={15} />}
                {fullScreen ? 'Exit full screen' : 'Full screen'}
              </button>

              <button
                type="button"
                onClick={() => onOwnerDownload?.()}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-burnt bg-burnt px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-white shadow-[0_10px_24px_rgba(184,51,19,0.3)] transition hover:border-burnt-deep hover:bg-burnt-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-burnt sm:w-auto"
                aria-label="Download resume (owner password required)"
                data-resume-action
              >
                <DownloadIcon size={15} />
                Download Resume
              </button>

              <button
                type="button"
                onClick={requestClose}
                className={secondaryActionClass}
                data-resume-action
              >
                Close
              </button>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
