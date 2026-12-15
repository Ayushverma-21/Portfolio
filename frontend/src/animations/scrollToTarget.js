import { gsap, prefersReducedMotion } from './registerGsap.js';

/** GSAP smooth scrolling is capped at 300ms; reduced motion scrolls instantly. */
export const MAX_SCROLL_DURATION = 0.3;

export function scrollToTarget(target, { duration = MAX_SCROLL_DURATION, offsetY = 88, ease = 'power2.inOut' } = {}) {
  if (typeof window === 'undefined') return null;

  const capped = Math.min(Math.max(duration ?? MAX_SCROLL_DURATION, 0), MAX_SCROLL_DURATION);
  return gsap.to(window, {
    duration: prefersReducedMotion() ? 0 : capped,
    scrollTo: { y: target, offsetY },
    ease,
    overwrite: 'auto',
  });
}
