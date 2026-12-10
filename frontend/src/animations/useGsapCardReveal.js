import { useGSAP } from '@gsap/react';
import { gsap } from './registerGsap.js';
import { BREAKPOINT_QUERIES, motionPresetFor } from './animationPresets.js';

/** Adds a restrained inner-card scale without replacing an existing Reveal wrapper. */
export function useGsapCardReveal(scopeRef, options = {}) {
  const { start = 'top 84%', ease = 'power2.out', enabled = true } = options;

  useGSAP(() => {
    if (!enabled) return;
    const element = scopeRef.current;
    if (!element) return;

    const motionMedia = gsap.matchMedia();

    motionMedia.add(BREAKPOINT_QUERIES, (context) => {
      const preset = motionPresetFor(context.conditions).card;
      gsap.from(element, {
        scale: preset.scale,
        duration: preset.duration,
        ease,
        scrollTrigger: { trigger: element, start, once: true },
        clearProps: 'transform',
      });
    });

    return () => motionMedia.revert();
  }, { scope: scopeRef, revertOnUpdate: true, dependencies: [enabled, start, ease] });
}
