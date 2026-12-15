import { useCallback, useEffect, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap, MOTION_OK_QUERY, prefersReducedMotion } from '../animations/registerGsap.js';
import { acquireScrollLock, releaseScrollLock } from '../utils/scrollLock.js';
import { CloseIcon, DownloadIcon, LoaderIcon, MaterialIcon } from './Icons.jsx';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

function focusableElements(container) {
  if (!container) return [];
  return [...container.querySelectorAll(FOCUSABLE_SELECTOR)].filter(
    (element) => !element.hasAttribute('disabled') && element.getClientRects().length > 0,
  );
}

/**
 * Small password prompt guarding the owner-only rÃ©sumÃ© download.
 * `onSubmit(password)` resolves on success (the caller downloads the file)
 * and rejects with an Error whose message is shown inline.
 */
export default function OwnerPasswordDialog({ open = false, onClose, onSubmit, triggerRef = null }) {
  const [rendered, setRendered] = useState(open);
  const [closing, setClosing] = useState(false);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const overlayRef = useRef(null);
  const dialogRef = useRef(null);
  const inputRef = useRef(null);
  const previouslyFocusedRef = useRef(null);
  const previousScrollRef = useRef(null);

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
    setPassword('');
    setShowPassword(false);
    setError('');
    setPending(false);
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
      setPassword('');
      setShowPassword(false);
      setError('');
      setPending(false);
      return;
    }
    if (rendered) setClosing(true);
  }, [open, rendered]);

  useEffect(() => {
    if (!rendered) return undefined;
    if (!previouslyFocusedRef.current) previouslyFocusedRef.current = document.activeElement;
    if (previousScrollRef.current === null) previousScrollRef.current = window.scrollY;
    acquireScrollLock();
    return () => {
      releaseScrollLock();
    };
  }, [rendered]);

  useEffect(() => () => restoreFocusAndScroll(), [restoreFocusAndScroll]);

  // Focus after the entrance animation: focusing while GSAP still has the
  // dialog at opacity 0 / visibility hidden silently fails in Chrome.
  useEffect(() => {
    if (!rendered || closing) return undefined;
    const delay = prefersReducedMotion() ? 0 : 150;
    const timer = window.setTimeout(() => inputRef.current?.focus({ preventScroll: true }), delay);
    return () => window.clearTimeout(timer);
  }, [rendered, closing]);

  const requestClose = useCallback(() => {
    if (pending) return;
    onClose?.();
  }, [onClose, pending]);

  useEffect(() => {
    if (!rendered) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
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

  // Gentle shake when a submit fails, skipped for reduced motion.
  useEffect(() => {
    if (!error || !dialogRef.current || prefersReducedMotion()) return;
    gsap.fromTo(dialogRef.current, { x: -8 }, { x: 0, duration: 0.4, ease: 'elastic.out(1, 0.45)' });
  }, [error]);

  useGSAP(() => {
    if (!rendered) return undefined;
    const overlay = overlayRef.current;
    const dialog = dialogRef.current;
    if (!overlay || !dialog) return undefined;

    const motionMedia = gsap.matchMedia();
    const focusInput = () => inputRef.current?.focus({ preventScroll: true });

    if (closing) {
      motionMedia.add(MOTION_OK_QUERY, () => {
        const timeline = gsap.timeline({ onComplete: finishClose });
        timeline
          .to(dialog, { autoAlpha: 0, y: 12, scale: 0.98, duration: 0.12, ease: 'power2.in' }, 0)
          .to(overlay, { autoAlpha: 0, duration: 0.12, ease: 'power2.inOut' }, 0);
        return () => timeline.kill();
      });
      motionMedia.add(REDUCED_MOTION_QUERY, () => { finishClose(); });
    } else {
      motionMedia.add(MOTION_OK_QUERY, () => {
        gsap.set(overlay, { autoAlpha: 0 });
        gsap.set(dialog, { autoAlpha: 0, y: 18, scale: 0.97 });
        const timeline = gsap.timeline();
        timeline
          .to(overlay, { autoAlpha: 1, duration: 0.15, ease: 'power2.out' }, 0)
          .to(dialog, { autoAlpha: 1, y: 0, scale: 1, duration: 0.15, ease: 'power3.out' }, 0);
        focusInput();
        return () => timeline.kill();
      });
      motionMedia.add(REDUCED_MOTION_QUERY, () => {
        gsap.set(overlay, { autoAlpha: 1 });
        gsap.set(dialog, { autoAlpha: 1, y: 0, scale: 1 });
        focusInput();
      });
    }
    return () => motionMedia.revert();
  }, { scope: overlayRef, dependencies: [rendered, closing], revertOnUpdate: true });

  async function handleSubmit(event) {
    event.preventDefault();
    if (pending || !password) return;
    setPending(true);
    setError('');
    try {
      await onSubmit?.(password);
      onClose?.();
    } catch (submitError) {
      setError(submitError?.message || 'Could not download the rÃ©sumÃ©. Please try again.');
      setPassword('');
      inputRef.current?.focus({ preventScroll: true });
      inputRef.current?.select?.();
    } finally {
      setPending(false);
    }
  }

  if (!rendered) return null;

  const pillBase =
    'inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full px-6 py-3 text-xs font-semibold uppercase tracking-[0.12em] transition duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-burnt focus-visible:ring-offset-2 focus-visible:ring-offset-paper';

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[130] flex items-center justify-center bg-charcoal/70 p-4 backdrop-blur-sm"
      onClick={(event) => { if (event.target === event.currentTarget) requestClose(); }}
      data-owner-download-dialog
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="owner-password-title"
        aria-describedby="owner-password-description"
        tabIndex="-1"
        className="w-full max-w-md rounded-md border border-hairline bg-paper p-6 text-ink shadow-[0_36px_90px_rgba(18,17,16,0.5)] sm:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-burnt-deep">Owner only</p>
            <h2 id="owner-password-title" className="mt-1 font-display text-2xl leading-snug font-semibold tracking-[-0.02em]">
              Download rÃ©sumÃ©
            </h2>
          </div>
          <button
            type="button"
            onClick={requestClose}
            disabled={pending}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-hairline bg-paper-alt text-ink transition duration-150 hover:border-burnt hover:bg-burnt hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-burnt disabled:cursor-not-allowed disabled:opacity-45"
            aria-label="Close owner password prompt"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        <p id="owner-password-description" className="mt-3 text-sm leading-relaxed text-ink-muted">
          The original PDF is password-protected. Enter the owner password to download it.
        </p>

        <form onSubmit={handleSubmit} className="mt-6" noValidate={false}>
          <label htmlFor="owner-password-input" className="sr-only">
            Owner password
          </label>
          <div className="relative flex items-center">
            <MaterialIcon
              name="lock"
              size={17}
              className="pointer-events-none absolute left-4 text-ink-subtle"
            />
            <input
              ref={inputRef}
              id="owner-password-input"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                if (error) setError('');
              }}
              placeholder="Owner password"
              autoComplete="current-password"
              disabled={pending}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'owner-password-error' : undefined}
              className="h-[52px] w-full rounded-full border border-ink/20 bg-white pr-12 pl-11 text-sm text-ink transition placeholder:text-ink-subtle hover:border-ink/35 focus:border-burnt focus:ring-2 focus:ring-burnt focus:outline-none disabled:opacity-60"
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              disabled={pending}
              aria-pressed={showPassword}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-2 inline-flex h-9 w-9 items-center justify-center rounded-full text-ink-muted transition hover:bg-paper-alt hover:text-burnt-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-burnt disabled:opacity-45"
            >
              <MaterialIcon name={showPassword ? 'visibility_off' : 'visibility'} size={18} />
            </button>
          </div>

          {error && (
            <p id="owner-password-error" role="alert" className="mt-3 text-sm font-medium text-burnt-deep">
              {error}
            </p>
          )}

          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={requestClose}
              disabled={pending}
              className={`${pillBase} border border-ink/20 bg-transparent text-ink hover:border-ink hover:text-burnt-deep disabled:cursor-not-allowed disabled:opacity-45`}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={pending || !password}
              className={`${pillBase} border border-burnt bg-burnt text-white shadow-[0_12px_28px_rgba(184,51,19,0.3)] hover:border-burnt-deep hover:bg-burnt-deep disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none`}
            >
              {pending ? (
                <>
                  <LoaderIcon size={16} className="animate-spin motion-reduce:animate-none" />
                  Downloadingâ€¦
                </>
              ) : (
                <>
                  <DownloadIcon size={16} />
                  Download PDF
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
