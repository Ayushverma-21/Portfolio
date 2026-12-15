import { useGSAP } from '@gsap/react';
import { gsap, ScrollTrigger } from './registerGsap.js';
import {
  BREAKPOINT_QUERIES,
  cappedStagger,
  isAwaitingScroll,
  motionPresetFor,
} from './animationPresets.js';

/**
 * Staggered entrance for a group of already-rendered cards. In-view cards are
 * sequenced immediately; cards below the fold keep a scroll-triggered reveal.
 * `dependencies` lets a page replay the sequence when its entrance event fires.
 */
export function useGsapStaggerReveal(scopeRef, selector, options = {}) {
  const {
    start,
    ease = 'power3.out',
    staggerMultiplier = 1,
    delay = 0,
    dependencies = [],
  } = options;

  useGSAP(() => {
    const scope = scopeRef.current;
    if (!scope) return;

    const targets = gsap.utils.toArray(selector, scope);
    if (!targets.length) return;

    const motionMedia = gsap.matchMedia();

    motionMedia.add(BREAKPOINT_QUERIES, (context) => {
      const preset = motionPresetFor(context.conditions).reveal;
      const effectiveStagger = cappedStagger(targets.length, preset.stagger * staggerMultiplier);
      const pending = targets.filter((element) => isAwaitingScroll(element));
      const visible = targets.filter((element) => !pending.includes(element));

      if (pending.length) gsap.set(pending, { autoAlpha: 0, y: preset.y });

      if (visible.length) {
        gsap.from(visible, {
          autoAlpha: 0,
          y: preset.y,
          duration: preset.duration,
          stagger: effectiveStagger,
          delay,
          ease,
          clearProps: 'opacity,visibility,transform',
        });
      }

      if (pending.length) {
        ScrollTrigger.batch(pending, {
          start: start ?? preset.start,
          once: true,
          onEnter: (batch) => {
            gsap.to(batch, {
              autoAlpha: 1,
              y: 0,
              duration: preset.duration,
              stagger: effectiveStagger,
              ease,
              overwrite: 'auto',
              clearProps: 'opacity,visibility,transform',
            });
          },
        });
      }

      ScrollTrigger.refresh();
    });

    return () => motionMedia.revert();
  }, {
    scope: scopeRef,
    revertOnUpdate: true,
    dependencies: [selector, ease, staggerMultiplier, delay, ...dependencies],
  });
}
