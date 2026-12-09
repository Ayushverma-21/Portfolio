import { useGSAP } from '@gsap/react';
import { gsap, prefersReducedMotion } from './registerGsap.js';

/** Reusable, restrained press and hover feedback for existing native buttons. */
export function useGsapMicroInteractions(scope = document, selector = 'button') {
  useGSAP(() => {
    if (prefersReducedMotion()) return;

    const targets = gsap.utils.toArray(selector, scope);
    if (!targets.length) return;

    const tweens = new Map();

    const moveTo = (element, vars) => {
      tweens.get(element)?.kill();
      tweens.set(element, gsap.to(element, {
        ...vars,
        duration: 0.22,
        ease: 'power2.out',
        overwrite: 'auto',
      }));
    };

    const onEnter = (event) => moveTo(event.currentTarget, { scale: 1.025, y: -1 });
    const onLeave = (event) => moveTo(event.currentTarget, { scale: 1, y: 0 });
    const onDown = (event) => moveTo(event.currentTarget, { scale: 0.97, y: 0 });
    const onUp = (event) => moveTo(event.currentTarget, { scale: 1.025, y: -1 });

    targets.forEach((element) => {
      element.addEventListener('mouseenter', onEnter);
      element.addEventListener('mouseleave', onLeave);
      element.addEventListener('mousedown', onDown);
      element.addEventListener('mouseup', onUp);
      element.addEventListener('blur', onLeave);
    });

    return () => {
      targets.forEach((element) => {
        element.removeEventListener('mouseenter', onEnter);
        element.removeEventListener('mouseleave', onLeave);
        element.removeEventListener('mousedown', onDown);
        element.removeEventListener('mouseup', onUp);
        element.removeEventListener('blur', onLeave);
        tweens.get(element)?.kill();
        gsap.set(element, { scale: 1, y: 0 });
      });
      tweens.clear();
    };
  });
}
