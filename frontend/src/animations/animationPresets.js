import { MOTION_OK_QUERY } from './registerGsap.js';

/**
 * Breakpoints mirror the Tailwind scale already used by the layout.
 * Every query also requires `prefers-reduced-motion: no-preference`, so a
 * preset can never start an animation the visitor asked to avoid.
 */
export const BREAKPOINT_QUERIES = {
  isDesktop: `${MOTION_OK_QUERY} and (min-width: 1024px)`,
  isTablet: `${MOTION_OK_QUERY} and (min-width: 768px) and (max-width: 1023px)`,
  isMobile: `${MOTION_OK_QUERY} and (max-width: 767px)`,
};

/**
 * Single source of truth for motion values. Mobile is not a scaled-down
 * desktop: travel distances and durations shrink, while heavy effects
 * (parallax) stay disabled.
 */
/**
 * GSAP owns transform channels; leave colour, shadow, and opacity to CSS.
 * Shared by every hook that drives an element which also has Tailwind
 * `transition-*` utilities.
 */
export const NON_TRANSFORM_TRANSITIONS = [
  'color',
  'background-color',
  'border-color',
  'outline-color',
  'text-decoration-color',
  'fill',
  'stroke',
  'opacity',
  'box-shadow',
  'filter',
  'backdrop-filter',
  '-webkit-backdrop-filter',
].join(', ');

export const MOTION_PRESETS = {
  desktop: {
    reveal: { y: 24, duration: 0.65, stagger: 0.08, start: 'top 84%' },
    split: { duration: 0.7, stagger: 0.055 },
    media: { duration: 0.75, scale: 0.98, y: 8 },
    card: { duration: 0.5, scale: 0.985 },
    hover: { scale: 1.025, duration: 0.45 },
    micro: { scale: 1.025, lift: -1, duration: 0.22 },
    transition: { cover: 0.48, between: 0.12, reveal: 0.48, scale: 0.94, radius: 24 },
    parallax: true,
  },
  tablet: {
    reveal: { y: 18, duration: 0.55, stagger: 0.07, start: 'top 86%' },
    split: { duration: 0.6, stagger: 0.05 },
    media: { duration: 0.65, scale: 0.985, y: 6 },
    card: { duration: 0.45, scale: 0.99 },
    hover: { scale: 1.02, duration: 0.4 },
    micro: { scale: 1.02, lift: -1, duration: 0.2 },
    transition: { cover: 0.38, between: 0.08, reveal: 0.38, scale: 0.96, radius: 20 },
    parallax: false,
  },
  mobile: {
    reveal: { y: 12, duration: 0.42, stagger: 0.05, start: 'top 88%' },
    split: { duration: 0.5, stagger: 0.04 },
    media: { duration: 0.5, scale: 0.99, y: 4 },
    card: { duration: 0.4, scale: 0.995 },
    hover: { scale: 1.01, duration: 0.3 },
    micro: { scale: 1.015, lift: 0, duration: 0.18 },
    transition: { cover: 0.28, between: 0.06, reveal: 0.28, scale: 0.98, radius: 16 },
    parallax: false,
  },
};

/** Pick the preset that matches the `conditions` object from gsap.matchMedia. */
export function motionPresetFor(conditions = {}) {
  if (conditions.isMobile) return MOTION_PRESETS.mobile;
  if (conditions.isTablet) return MOTION_PRESETS.tablet;
  return MOTION_PRESETS.desktop;
}

/** Imperative lookup for non-hook callers (page transitions, tests). */
export function resolveMotionPreset() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return MOTION_PRESETS.desktop;
  }
  if (window.matchMedia('(max-width: 767px)').matches) return MOTION_PRESETS.mobile;
  if (window.matchMedia('(max-width: 1023px)').matches) return MOTION_PRESETS.tablet;
  return MOTION_PRESETS.desktop;
}

/** Total page-transition length for the supplied timing block. */
export function transitionDuration(timing = MOTION_PRESETS.desktop.transition) {
  return timing.cover + timing.between + timing.reveal;
}

/** Elements already at or above the viewport must never stay hidden. */
export function isAwaitingScroll(element, viewportHeight = window.innerHeight) {
  return element.getBoundingClientRect().top > viewportHeight * 0.8;
}
