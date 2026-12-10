import { useGSAP } from '@gsap/react';
import { gsap, MOTION_OK_QUERY } from './registerGsap.js';
import {
  NON_TRANSFORM_TRANSITIONS,
  motionPresetFor,
} from './animationPresets.js';

/**
 * Hover feedback for already-styled links and chips. Touch devices are excluded
 * through the pointer/hover media features, so no interaction depends on hover.
 */
const HOVER_QUERIES = {
  isDesktop: `${MOTION_OK_QUERY} and (hover: hover) and (pointer: fine) and (min-width: 1024px)`,
  isTablet: `${MOTION_OK_QUERY} and (hover: hover) and (pointer: fine) and (min-width: 768px) and (max-width: 1023px)`,
};

export function useGsapHoverLift(scopeRef, selector, options = {}) {
  const {
    scale,
    lift,
    duration,
    ease = 'power2.out',
    enabled = true,
  } = options;

  useGSAP(() => {
    if (!enabled) return;

    const scope = scopeRef.current;
    if (!scope) return;

    const targets = gsap.utils.toArray(selector, scope);
    if (!targets.length) return;

    const motionMedia = gsap.matchMedia();

    motionMedia.add(HOVER_QUERIES, (context) => {
      const preset = motionPresetFor(context.conditions).micro;
      const distance = scale ?? preset.scale;
      const rise = lift ?? preset.lift;
      const speed = duration ?? preset.duration;
      const tweens = new Map();
      const originalTransitionProperty = new Map();

      const moveTo = (element, vars) => {
        tweens.get(element)?.kill();
        tweens.set(element, gsap.to(element, {
          ...vars,
          duration: speed,
          ease,
          overwrite: 'auto',
        }));
      };

      const onEnter = (event) => moveTo(event.currentTarget, { scale: distance, y: rise });
      const onLeave = (event) => moveTo(event.currentTarget, { scale: 1, y: 0 });

      targets.forEach((element) => {
        originalTransitionProperty.set(element, element.style.transitionProperty);
        element.style.transitionProperty = NON_TRANSFORM_TRANSITIONS;
        element.addEventListener('mouseenter', onEnter);
        element.addEventListener('mouseleave', onLeave);
        element.addEventListener('focusin', onEnter);
        element.addEventListener('focusout', onLeave);
      });

      return () => {
        targets.forEach((element) => {
          element.removeEventListener('mouseenter', onEnter);
          element.removeEventListener('mouseleave', onLeave);
          element.removeEventListener('focusin', onEnter);
          element.removeEventListener('focusout', onLeave);
          tweens.get(element)?.kill();
          element.style.transitionProperty = originalTransitionProperty.get(element) || '';
          gsap.set(element, { clearProps: 'transform' });
        });
        tweens.clear();
        originalTransitionProperty.clear();
      };
    });

    return () => motionMedia.revert();
  }, {
    scope: scopeRef,
    revertOnUpdate: true,
    dependencies: [selector, scale, lift, duration, ease, enabled],
  });
}
