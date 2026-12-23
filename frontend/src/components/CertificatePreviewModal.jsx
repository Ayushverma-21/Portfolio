import { useCallback, useEffect, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, MOTION_OK_QUERY } from '../animations/registerGsap.js';
import {
  certificateDownloadSource,
  certificateViewSource,
  fileNameFromUrl,
  isPdfUrl,
} from '../certificateUtils.js';
import { CloseIcon, DownloadIcon, FileTextIcon, PlusIcon } from './Icons.jsx';
import ResponsiveImage from './ResponsiveImage.jsx';
import { CERTIFICATE_PREVIEW_SIZES } from '../utils/imageSources.js';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'iframe',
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

export default function CertificatePreviewModal({ open = false, certificate = null, onClose }) {
  const [rendered, setRendered] = useState(open);
  const [closing, setClosing] = useState(false);
  const [renderedCertificate, setRenderedCertificate] = useState(certificate);
  const [imageFailed, setImageFailed] = useState(false);
  const [zoomIndex, setZoomIndex] = useState(0);
  const [fullScreen, setFullScreen] = useState(false);
  const overlayRef = useRef(null);
  const dialogRef = useRef(null);
  const closeButtonRef = useRef(null);
  const previouslyFocusedRef = useRef(null);

  const restoreFocus = useCallback(() => {
    const target = previouslyFocusedRef.current;
    if (target && typeof target.focus === 'function') target.focus({ preventScroll: true });
    previouslyFocusedRef.current = null;
  }, []);

  const finishClose = useCallback(() => {
    setRendered(false);
    setClosing(false);
    setZoomIndex(0);
    setImageFailed(false);
    if (document.fullscreenElement && typeof document.exitFullscreen === 'function') {
      document.exitFullscreen().catch(() => {});
    }
    restoreFocus();
  }, [restoreFocus]);

  useEffect(() => {
    if (open && certificate) {
      if (!rendered) previouslyFocusedRef.current = document.activeElement;
      setRenderedCertificate(certificate);
      setRendered(true);
      setClosing(false);
      setZoomIndex(0);
      setImageFailed(false);
      return;
    }

    if (!open && rendered) setClosing(true);
  }, [open, certificate, rendered]);

  useEffect(() => {
    if (!rendered) return undefined;

    if (!previouslyFocusedRef.current) previouslyFocusedRef.current = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onFullScreenChange = () => setFullScreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFullScreenChange);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('fullscreenchange', onFullScreenChange);
    };
  }, [rendered]);

  useEffect(() => () => restoreFocus(), [restoreFocus]);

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

  const source = certificateViewSource(renderedCertificate || {});
  const downloadSource = certificateDownloadSource(renderedCertificate || {}) || source;
  const downloadName = fileNameFromUrl(downloadSource, 'certificate');
  const pdfPreview = Boolean(source && isPdfUrl(source));
  const imagePreview = Boolean(source && !pdfPreview && !imageFailed);
  const zoom = ZOOM_LEVELS[zoomIndex] || 1;
  const title = renderedCertificate?.title || 'Certificate preview';
  const organization = renderedCertificate?.organization || renderedCertificate?.issuingOrganization || '';

  useEffect(() => {
    setImageFailed(false);
  }, [source]);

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

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[120] flex items-center justify-center bg-charcoal/80 p-3 backdrop-blur-sm sm:p-6"
      onClick={(event) => { if (event.target === event.currentTarget) requestClose(); }}
      data-certificate-modal-overlay
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="certificate-preview-title"
        tabIndex="-1"
        className="relative flex max-h-[calc(100dvh-1.5rem)] w-full max-w-5xl min-w-0 flex-col overflow-hidden rounded-sm border border-hairline bg-paper text-ink shadow-2xl sm:max-h-[calc(100dvh-3rem)]"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="flex shrink-0 items-start justify-between gap-4 border-b border-hairline p-4 sm:p-5">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted">Certificate preview</p>
            <h2 id="certificate-preview-title" className="mt-1 break-words font-display text-xl leading-snug font-semibold tracking-[-0.02em] sm:text-2xl">
              {title}
            </h2>
            {organization && <p className="mt-1 break-words text-sm text-ink-muted">{organization}</p>}
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={requestClose}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-sm border border-hairline bg-paper-alt text-ink transition duration-150 hover:border-burnt hover:text-burnt focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-burnt"
            aria-label="Close certificate preview"
            data-certificate-action
          >
            <CloseIcon size={18} />
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-auto p-4 sm:p-6">
          {source ? (
            pdfPreview ? (
              <iframe
                src={source}
                title={`${title} PDF certificate`}
                className="h-[65dvh] min-h-[320px] w-full rounded-sm border border-hairline bg-white"
              />
            ) : (
              <div className="min-w-0">
                {imagePreview ? (
                  <div className="flex min-h-[45dvh] max-h-[65dvh] w-full items-center justify-center overflow-auto rounded-sm border border-hairline bg-paper-alt p-3">
                    <ResponsiveImage
                      src={source}
                      alt={`${title} original certificate`}
                      sizes={CERTIFICATE_PREVIEW_SIZES}
                      loading="eager"
                      decoding="async"
                      onError={() => setImageFailed(true)}
                      className="mx-auto max-h-[60dvh] max-w-full object-contain transition-transform duration-150"
                      style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}
                      draggable="false"
                    />
                  </div>
                ) : (
                  <div className="flex min-h-[45dvh] flex-col items-center justify-center gap-3 rounded-sm border border-hairline bg-paper-alt p-6 text-center text-ink-muted">
                    <FileTextIcon size={32} />
                    <p className="text-sm">The original certificate image could not be loaded.</p>
                  </div>
                )}

                {imagePreview && (
                  <div className="mt-4 flex flex-wrap items-center justify-center gap-2" aria-label="Certificate image zoom controls">
                    <button
                      type="button"
                      onClick={() => setZoomIndex((index) => Math.max(0, index - 1))}
                      disabled={zoomIndex === 0}
                      className="inline-flex min-h-11 items-center justify-center rounded-sm border border-hairline bg-paper-alt px-4 py-2 text-xs font-semibold uppercase tracking-[0.1em] transition hover:border-burnt disabled:cursor-not-allowed disabled:opacity-45"
                      aria-label="Zoom out certificate"
                      data-certificate-action
                    >
                      <span aria-hidden="true" className="mr-1.5 text-base leading-none">âˆ’</span>
                      Zoom out
                    </button>
                    <button
                      type="button"
                      onClick={() => setZoomIndex((index) => Math.min(ZOOM_LEVELS.length - 1, index + 1))}
                      disabled={zoomIndex === ZOOM_LEVELS.length - 1}
                      className="inline-flex min-h-11 items-center justify-center rounded-sm border border-hairline bg-paper-alt px-4 py-2 text-xs font-semibold uppercase tracking-[0.1em] transition hover:border-burnt disabled:cursor-not-allowed disabled:opacity-45"
                      aria-label="Zoom in certificate"
                      data-certificate-action
                    >
                      <PlusIcon size={14} className="mr-1.5" />
                      Zoom in
                    </button>
                    {zoomIndex > 0 && (
                      <button
                        type="button"
                        onClick={() => setZoomIndex(0)}
                        className="inline-flex min-h-11 items-center justify-center rounded-sm border border-hairline bg-paper-alt px-4 py-2 text-xs font-semibold uppercase tracking-[0.1em] transition hover:border-burnt"
                        data-certificate-action
                      >
                        Reset zoom
                      </button>
                    )}
                    <span className="px-2 text-xs font-medium text-ink-muted" aria-live="polite">{Math.round(zoom * 100)}%</span>
                  </div>
                )}
              </div>
            )
          ) : (
            <div className="flex min-h-[45dvh] flex-col items-center justify-center gap-3 rounded-sm border border-hairline bg-paper-alt p-6 text-center text-ink-muted">
              <FileTextIcon size={32} />
              <p className="text-sm">No certificate file is available.</p>
            </div>
          )}
        </div>

        <footer className="flex shrink-0 flex-col gap-3 border-t border-hairline p-4 sm:flex-row sm:items-center sm:justify-end sm:p-5">
          <button
            type="button"
            onClick={toggleFullScreen}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-sm border border-hairline bg-paper-alt px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-ink transition hover:border-burnt hover:text-burnt-deep sm:w-auto"
            data-certificate-action
          >
            {fullScreen ? 'Exit full screen' : 'Full screen'}
          </button>

          {downloadSource && (
            <a
              href={downloadSource}
              download={downloadName}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-sm border border-ink bg-ink px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-white shadow-sm transition hover:border-burnt hover:bg-burnt sm:w-auto"
              data-certificate-action
            >
              <DownloadIcon size={15} />
              Download
            </a>
          )}

          <button
            type="button"
            onClick={requestClose}
            className="inline-flex min-h-11 w-full items-center justify-center rounded-sm border border-hairline px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-ink transition hover:border-ink hover:text-burnt-deep sm:w-auto"
            data-certificate-action
          >
            Close
          </button>
        </footer>
      </div>
    </div>
  );
}
