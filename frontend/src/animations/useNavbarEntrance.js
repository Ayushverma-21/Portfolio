import { useEffect, useLayoutEffect, useRef } from 'react';
import { gsap, prefersReducedMotion } from './registerGsap.js';

/** Base duration before the Task 19 smoothness increases (180ms). */
export const NAVBAR_ENTRANCE_BASE_MS = 180;
/**
 * Entrance duration: base 180ms + 500ms (Task 19) + 200ms + 200ms = 1080ms.
 * Longer, never delayed.
 */
export const NAVBAR_ENTRANCE_DURATION_MS = NAVBAR_ENTRANCE_BASE_MS + 500 + 200 + 200;
export const NAVBAR_ENTRANCE_EASE = 'power2.inOut';

/**
 * One-way navbar entrance while leaving Home; other section changes only move
 * highlights. GSAP `overwrite: 'auto'` kills any in-flight tween so rapid
 * scroll-direction changes can never stack or conflict — the navbar responds
 * immediately, just with a longer, smoother slide/fade. Returning to Home
 * cancels the tween and leaves the navbar fully visible and stationary.
 */
export function useNavbarEntrance(activeId) {
  const navbarRef = useRef(null);
  const tweenRef = useRef(null);
  const previousSection = useRef(activeId);

  useLayoutEffect(() => {
    const leavingHome = previousSection.current === 'home' && activeId !== 'home';
    previousSection.current = activeId;
    const navbar = navbarRef.current;
    if (!navbar) return;

    if (activeId === 'home') {
      // Home is always fully visible and stationary, even after a quick reversal.
      tweenRef.current?.kill();
      tweenRef.current = null;
      gsap.set(navbar, { clearProps: 'opacity,transform,visibility' });
      return;
    }

    if (leavingHome && !prefersReducedMotion()) {
      tweenRef.current = gsap.fromTo(navbar,
        { opacity: 0, y: -20 },
        {
          opacity: 1,
          y: 0,
          duration: NAVBAR_ENTRANCE_DURATION_MS / 1000,
          ease: NAVBAR_ENTRANCE_EASE,
          overwrite: 'auto',
          clearProps: 'transform',
          onComplete: () => { tweenRef.current = null; },
        });
    }
    // Only leaving Home animates; other section changes only move the underline.
  }, [activeId]);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => {
      if (!motion.matches) return;
      tweenRef.current?.kill();
      tweenRef.current = null;
      if (navbarRef.current) gsap.set(navbarRef.current, { clearProps: 'opacity,transform,visibility' });
    };
    motion.addEventListener('change', onChange);
    return () => {
      motion.removeEventListener('change', onChange);
      tweenRef.current?.kill();
      tweenRef.current = null;
    };
  }, []);

  return navbarRef;
}
