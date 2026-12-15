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
    reveal: { y: 24, duration: 0.18, stagger: 0.02, start: 'top 92%' },
    split: { duration: 0.18, stagger: 0.02 },
    media: { duration: 0.18, scale: 0.98, y: 8 },
    card: { duration: 0.18, scale: 0.985 },
    hover: { scale: 1.025, duration: 0.14 },
    micro: { scale: 1.025, lift: -1, duration: 0.14 },
    transition: { cover: 0.18, between: 0, reveal: 0.18, scale: 0.94, radius: 24 },
    parallax: true,
  },
  tablet: {
    reveal: { y: 18, duration: 0.18, stagger: 0.02, start: 'top 92%' },
    split: { duration: 0.18, stagger: 0.02 },
    media: { duration: 0.18, scale: 0.985, y: 6 },
    card: { duration: 0.18, scale: 0.99 },
    hover: { scale: 1.02, duration: 0.13 },
    micro: { scale: 1.02, lift: -1, duration: 0.13 },
    transition: { cover: 0.16, between: 0, reveal: 0.16, scale: 0.96, radius: 20 },
    parallax: false,
  },
  mobile: {
    reveal: { y: 12, duration: 0.18, stagger: 0.02, start: 'top 92%' },
    split: { duration: 0.18, stagger: 0.02 },
    media: { duration: 0.18, scale: 0.99, y: 4 },
    card: { duration: 0.18, scale: 0.995 },
    hover: { scale: 1.01, duration: 0.12 },
    micro: { scale: 1.015, lift: 0, duration: 0.12 },
    transition: { cover: 0.15, between: 0, reveal: 0.15, scale: 0.98, radius: 16 },
    parallax: false,
  },
};

/** Stagger rules: at most 20ms between items and 100ms total across the group. */
export const MAX_STAGGER_INTERVAL = 0.02;
export const MAX_STAGGER_TOTAL = 0.1;

export function cappedStagger(count, preferred = MAX_STAGGER_INTERVAL) {
  if (!count || count <= 1) return 0;
  return Math.min(preferred, MAX_STAGGER_INTERVAL, MAX_STAGGER_TOTAL / (count - 1));
}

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
