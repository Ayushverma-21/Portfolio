import { useGSAP } from '@gsap/react';
import { gsap } from './registerGsap.js';
import { BREAKPOINT_QUERIES, motionPresetFor } from './animationPresets.js';

/** Professional inner-image hover scale for existing clickable or static project cards. */
export function useGsapImageHover(scopeRef, selector = 'img', options = {}) {
  const { ease = 'power2.out' } = options;

  useGSAP(() => {
    const scope = scopeRef.current;
    if (!scope) return;

    const image = scope.querySelector(selector);
    if (!image) return;

    const motionMedia = gsap.matchMedia();

    motionMedia.add(BREAKPOINT_QUERIES, (context) => {
      const preset = motionPresetFor(context.conditions).hover;

      const onEnter = () => {
        gsap.to(image, { scale: preset.scale, duration: preset.duration, ease, overwrite: 'auto' });
      };
      const onLeave = () => {
        gsap.to(image, { scale: 1, duration: preset.duration, ease, overwrite: 'auto' });
      };

      scope.addEventListener('mouseenter', onEnter);
      scope.addEventListener('mouseleave', onLeave);
      scope.addEventListener('focusin', onEnter);
      scope.addEventListener('focusout', onLeave);

      return () => {
        scope.removeEventListener('mouseenter', onEnter);
        scope.removeEventListener('mouseleave', onLeave);
        scope.removeEventListener('focusin', onEnter);
        scope.removeEventListener('focusout', onLeave);
        gsap.killTweensOf(image);
        gsap.set(image, { scale: 1 });
      };
    });

    return () => motionMedia.revert();
  }, { scope: scopeRef, revertOnUpdate: true, dependencies: [selector, ease] });
}
