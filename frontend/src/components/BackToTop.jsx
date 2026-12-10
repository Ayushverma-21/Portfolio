import { ArrowUpIcon } from './Icons.jsx';
import { prefersReducedMotion } from '../animations/registerGsap.js';

/** Smoothly return the current page to its top; safe on any route. */
export function scrollToTop() {
  if (typeof window === 'undefined') return;

  const reduceMotion = prefersReducedMotion();
  window.scrollTo({
    top: 0,
    left: 0,
    behavior: reduceMotion ? 'instant' : 'smooth',
  });
}

export default function BackToTop() {
  return (
    <button
      type="button"
      data-footer-back-to-top
      onClick={scrollToTop}
      className="group inline-flex min-h-11 max-w-full items-center gap-3 rounded-full border border-hairline bg-paper px-4 py-2.5 text-xs font-semibold tracking-[0.14em] text-ink-muted uppercase transition-colors duration-300 hover:border-ink hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-burnt focus-visible:ring-offset-4 focus-visible:ring-offset-paper"
    >
      <span>Back to Top</span>
      <span
        aria-hidden="true"
        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-hairline text-ink transition-colors duration-300 group-hover:border-ink group-hover:bg-ink group-hover:text-paper"
      >
        <span data-footer-back-to-top-arrow className="inline-flex">
          <ArrowUpIcon size={14} />
        </span>
      </span>
    </button>
  );
}
