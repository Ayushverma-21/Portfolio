import { useGSAP } from '@gsap/react';
import { gsap } from './registerGsap.js';
import { BREAKPOINT_QUERIES, motionPresetFor } from './animationPresets.js';

/** Subtle inner-media reveal layered without replacing existing container animation. */
export function useGsapMediaReveal(scopeRef, selector, options = {}) {
  const { ease = 'power2.out', enabled = true } = options;

  useGSAP(() => {
    if (!enabled) return;

    const target = scopeRef.current?.querySelector(selector);
    if (!target) return;

    const motionMedia = gsap.matchMedia();

    motionMedia.add(BREAKPOINT_QUERIES, (context) => {
      const preset = motionPresetFor(context.conditions).media;
      gsap.from(target, {
        autoAlpha: 0,
        scale: preset.scale,
        y: preset.y,
        duration: preset.duration,
        ease,
        clearProps: 'opacity,visibility,transform',
      });
    });

    return () => motionMedia.revert();
  }, { scope: scopeRef, revertOnUpdate: true, dependencies: [enabled, selector, ease] });
}
