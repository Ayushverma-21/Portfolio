import { useGSAP } from '@gsap/react';
import { gsap, prefersReducedMotion } from './registerGsap.js';

/** Subtle inner-media reveal layered without replacing existing container animation. */
export function useGsapMediaReveal(scopeRef, selector, options = {}) {
  const {
    duration = 0.75,
    scale = 0.98,
    y = 8,
    ease = 'power2.out',
    enabled = true,
  } = options;

  useGSAP(() => {
    if (!enabled || prefersReducedMotion()) return;

    const target = scopeRef.current?.querySelector(selector);
    if (!target) return;

    gsap.from(target, {
      autoAlpha: 0,
      scale,
      y,
      duration,
      ease,
      clearProps: 'opacity,visibility,transform',
    });
  }, { scope: scopeRef, dependencies: [enabled, selector, duration, scale, y, ease] });
}
