import { gsap, prefersReducedMotion } from './registerGsap.js';

/** Reusable GSAP smooth scrolling for callers that replace native anchor scrolling. */
export function scrollToTarget(target, { duration = 0.7, offsetY = 88, ease = 'power2.inOut' } = {}) {
  if (typeof window === 'undefined') return null;

  return gsap.to(window, {
    duration: prefersReducedMotion() ? 0 : duration,
    scrollTo: { y: target, offsetY },
    ease,
    overwrite: 'auto',
  });
}
