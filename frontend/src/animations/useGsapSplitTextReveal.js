import { useGSAP } from '@gsap/react';
import { gsap, prefersReducedMotion, SplitText } from './registerGsap.js';

/** Split a heading into words and reveal it without changing its rendered text. */
export function useGsapSplitTextReveal(scopeRef, selector, options = {}) {
  const {
    duration = 0.7,
    stagger = 0.055,
    yPercent = 105,
    ease = 'power3.out',
  } = options;

  useGSAP(() => {
    if (prefersReducedMotion()) return;

    const target = scopeRef.current?.querySelector(selector);
    if (!target) return;

    const split = SplitText.create(target, {
      type: 'words',
      mask: 'words',
      aria: 'auto',
    });

    if (!split.words.length) {
      split.revert();
      return;
    }

    const animation = gsap.from(split.words, {
      autoAlpha: 0,
      yPercent,
      duration,
      stagger,
      ease,
      clearProps: 'opacity,visibility,transform',
      onComplete: () => split.revert(),
    });

    return () => {
      animation.kill();
      split.revert();
    };
  }, { scope: scopeRef });
}
