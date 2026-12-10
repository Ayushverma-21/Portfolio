import { useGsapHoverLift } from './useGsapHoverLift.js';
import { useGsapScrollReveal } from './useGsapScrollReveal.js';

const EDUCATION_CARDS_SELECTOR = '[data-gsap-education] [data-education-card]';

/** Scroll reveal + restrained hover motion shared by every education card. */
export function useEducationAnimation(scopeRef) {
  useGsapScrollReveal(scopeRef, EDUCATION_CARDS_SELECTOR);
  useGsapHoverLift(scopeRef, EDUCATION_CARDS_SELECTOR, {
    scale: 1.01,
    lift: -2,
    duration: 0.25,
  });
}
