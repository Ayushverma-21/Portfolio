import { useGSAP } from '@gsap/react';
import { gsap, prefersReducedMotion, ScrollTrigger } from './registerGsap.js';

/**
 * Adds a reusable, transform-and-opacity scroll reveal inside a scoped container.
 * Existing animations are left intact; callers should target previously static content.
 */
export function useGsapScrollReveal(scopeRef, selector, options = {}) {
  const {
    y = 24,
    duration = 0.65,
    stagger = 0.06,
    start = 'top 84%',
    ease = 'power2.out',
  } = options;

  useGSAP(() => {
    const scope = scopeRef.current;
    if (!scope || prefersReducedMotion()) return;

    const targets = gsap.utils.toArray(selector, scope);
    if (!targets.length) return;

    gsap.set(targets, { autoAlpha: 0, y });

    ScrollTrigger.batch(targets, {
      start,
      once: true,
      onEnter: (batch) => {
        gsap.to(batch, {
          autoAlpha: 1,
          y: 0,
          duration,
          stagger,
          ease,
          overwrite: 'auto',
          clearProps: 'opacity,visibility,transform',
        });
      },
    });

    ScrollTrigger.refresh();
  }, { scope: scopeRef });
}
