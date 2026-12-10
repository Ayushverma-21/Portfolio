import { useGSAP } from '@gsap/react';
import { gsap, MOTION_OK_QUERY } from './registerGsap.js';
import { useGsapHoverLift } from './useGsapHoverLift.js';
import { useGsapScrollReveal } from './useGsapScrollReveal.js';
import { useGsapStaggerReveal } from './useGsapStaggerReveal.js';

const CARD_SELECTOR = '[data-certificate-card]';
const HEADING_SELECTOR = '[data-certificate-heading]';
const THUMBNAIL_SELECTOR = '[data-certificate-thumbnail] img';

const THUMBNAIL_HOVER_QUERIES = {
  isDesktop: `${MOTION_OK_QUERY} and (hover: hover) and (pointer: fine) and (min-width: 1024px)`,
  isTablet: `${MOTION_OK_QUERY} and (hover: hover) and (pointer: fine) and (min-width: 768px) and (max-width: 1023px)`,
  isMobile: `${MOTION_OK_QUERY} and (hover: hover) and (pointer: fine) and (max-width: 767px)`,
};

/** Shared scroll reveal, stagger, card hover, and certificate-image hover motion. */
export function useCertificateAnimation(scopeRef, { dependencies = [] } = {}) {
  useGsapScrollReveal(scopeRef, HEADING_SELECTOR);
  useGsapStaggerReveal(scopeRef, CARD_SELECTOR, { dependencies });
  useGsapHoverLift(scopeRef, CARD_SELECTOR, {
    scale: 1.01,
    lift: -2,
    duration: 0.25,
  });

  useGSAP(() => {
    const scope = scopeRef.current;
    if (!scope) return undefined;

    const motionMedia = gsap.matchMedia();

    motionMedia.add(THUMBNAIL_HOVER_QUERIES, () => {
      const targets = gsap.utils.toArray(THUMBNAIL_SELECTOR, scope);
      if (!targets.length) return undefined;

      const onEnter = (event) => {
        gsap.to(event.currentTarget, { scale: 1.025, duration: 0.35, ease: 'power2.out', overwrite: 'auto' });
      };
      const onLeave = (event) => {
        gsap.to(event.currentTarget, { scale: 1, duration: 0.35, ease: 'power2.out', overwrite: 'auto' });
      };

      targets.forEach((target) => {
        target.addEventListener('mouseenter', onEnter);
        target.addEventListener('mouseleave', onLeave);
        target.addEventListener('focusin', onEnter);
        target.addEventListener('focusout', onLeave);
      });

      return () => {
        targets.forEach((target) => {
          target.removeEventListener('mouseenter', onEnter);
          target.removeEventListener('mouseleave', onLeave);
          target.removeEventListener('focusin', onEnter);
          target.removeEventListener('focusout', onLeave);
          gsap.killTweensOf(target);
          gsap.set(target, { scale: 1 });
        });
      };
    });

    return () => motionMedia.revert();
  }, { scope: scopeRef, revertOnUpdate: true, dependencies: [...dependencies] });
}
