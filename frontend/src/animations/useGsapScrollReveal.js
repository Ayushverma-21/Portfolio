import { useGSAP } from '@gsap/react';
import { gsap, ScrollTrigger } from './registerGsap.js';
import {
  BREAKPOINT_QUERIES,
  cappedStagger,
  isAwaitingScroll,
  motionPresetFor,
} from './animationPresets.js';

/**
 * Adds a reusable, transform-and-opacity scroll reveal inside a scoped container.
 * Existing animations are left intact; callers should target previously static
 * content. Content at or above the fold is never hidden, so a failed trigger
 * can never leave the page blank.
 */
export function useGsapScrollReveal(scopeRef, selector, options = {}) {
  const { start, ease = 'power2.out' } = options;

  useGSAP(() => {
    const scope = scopeRef.current;
    if (!scope) return;

    const targets = gsap.utils.toArray(selector, scope);
    if (!targets.length) return;

    const motionMedia = gsap.matchMedia();

    motionMedia.add(BREAKPOINT_QUERIES, (context) => {
      const preset = motionPresetFor(context.conditions).reveal;
      const effectiveStagger = cappedStagger(targets.length, preset.stagger);
      const pending = targets.filter((element) => isAwaitingScroll(element));
      const visible = targets.filter((element) => !pending.includes(element));

      if (pending.length) gsap.set(pending, { autoAlpha: 0, y: preset.y });

      // Anything already on screen (or scrolled past, e.g. a deep link) gets
      // a direct entrance instead of waiting for an intersection that will
      // never happen.
      if (visible.length) {
        gsap.from(visible, {
          autoAlpha: 0,
          y: preset.y,
          duration: preset.duration,
          stagger: effectiveStagger,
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
  }, { scope: scopeRef });
}
