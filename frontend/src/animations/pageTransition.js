import { gsap } from './registerGsap.js';
import { MOTION_PRESETS } from './animationPresets.js';

export const PAGE_TRANSITION_EASE = 'power3.inOut';

// Desktop defaults kept as named exports for backwards compatibility.
export const DEFAULT_TIMING = MOTION_PRESETS.desktop.transition;
export const COVER_DURATION = DEFAULT_TIMING.cover;
export const REVEAL_DURATION = DEFAULT_TIMING.reveal;
export const BETWEEN_DURATION = DEFAULT_TIMING.between;
export const PAGE_TRANSITION_DURATION =
  DEFAULT_TIMING.cover + DEFAULT_TIMING.between + DEFAULT_TIMING.reveal;
export const CONTENT_SCALE = DEFAULT_TIMING.scale;
export const CONTENT_RADIUS = DEFAULT_TIMING.radius;

/** Full-screen overlay slides in while page content shrinks into a rounded contained frame. */
export function createCoverTimeline(
  overlay,
  { direction = 1, pageTargets = [], timing = DEFAULT_TIMING } = {},
) {
  const timeline = gsap.timeline({ paused: true });
  timeline
    .set(overlay, { autoAlpha: 1, xPercent: direction * 100, pointerEvents: 'auto' })
    .to(overlay, { xPercent: 0, duration: timing.cover, ease: PAGE_TRANSITION_EASE }, 0);
  if (pageTargets.length) {
    timeline
      .set(pageTargets, { transformOrigin: 'center top' })
      .to(pageTargets, {
        scale: timing.scale,
        borderRadius: timing.radius,
        clipPath: `inset(0 round ${timing.radius}px)`,
        duration: timing.cover,
        ease: PAGE_TRANSITION_EASE,
      }, 0);
  }
  return timeline;
}

/** The same overlay slides out in reverse; restore all temporary content transforms. */
export function createRevealTimeline(
  overlay,
  { direction = 1, pageTargets = [], timing = DEFAULT_TIMING } = {},
) {
  const timeline = gsap.timeline({ paused: true });
  if (pageTargets.length) timeline.set(pageTargets, { clearProps: 'scale,borderRadius,clipPath' });
  timeline
    .set(overlay, { autoAlpha: 1, xPercent: 0, pointerEvents: 'auto' })
    .to(overlay, { xPercent: -direction * 100, duration: timing.reveal, ease: PAGE_TRANSITION_EASE })
    .set(overlay, { autoAlpha: 0, xPercent: 0, pointerEvents: 'none' });
  return timeline;
}

/** Promise wrapper retaining kill-on-unmount safety. */
export function playTimeline(timeline) {
  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      resolve();
    };
    timeline.eventCallback('onComplete', finish);
    timeline.eventCallback('onKill', finish);
    timeline.play(0);
  });
}
