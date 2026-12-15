import { useGSAP } from '@gsap/react';
import { gsap, SplitText } from './registerGsap.js';
import { BREAKPOINT_QUERIES, cappedStagger, motionPresetFor } from './animationPresets.js';

/** Split a heading into words and reveal it without changing its rendered text. */
export function useGsapSplitTextReveal(scopeRef, selector, options = {}) {
  const { yPercent = 105, ease = 'power3.out', dependencies = [] } = options;

  useGSAP(() => {
    const target = scopeRef.current?.querySelector(selector);
    if (!target) return;

    const motionMedia = gsap.matchMedia();

    motionMedia.add(BREAKPOINT_QUERIES, (context) => {
      const preset = motionPresetFor(context.conditions).split;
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
        duration: preset.duration,
        stagger: cappedStagger(split.words.length, preset.stagger),
        ease,
        clearProps: 'opacity,visibility,transform',
        onComplete: () => split.revert(),
      });

      return () => {
        animation.kill();
        split.revert();
      };
    });

    return () => motionMedia.revert();
  }, {
    scope: scopeRef,
    revertOnUpdate: true,
    dependencies: [selector, yPercent, ease, ...dependencies],
  });
}
