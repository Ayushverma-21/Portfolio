import { useGSAP } from '@gsap/react';
import { gsap, prefersReducedMotion } from './registerGsap.js';

/** Professional inner-image hover scale for existing clickable or static project cards. */
export function useGsapImageHover(scopeRef, selector = 'img', options = {}) {
  const { scale = 1.025, duration = 0.45, ease = 'power2.out' } = options;

  useGSAP(() => {
    const scope = scopeRef.current;
    if (!scope || prefersReducedMotion()) return;

    const image = scope.querySelector(selector);
    if (!image) return;

    const onEnter = () => {
      gsap.to(image, { scale, duration, ease, overwrite: 'auto' });
    };
    const onLeave = () => {
      gsap.to(image, { scale: 1, duration, ease, overwrite: 'auto' });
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
  }, { scope: scopeRef, dependencies: [selector, scale, duration, ease] });
}
