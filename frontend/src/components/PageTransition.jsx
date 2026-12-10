import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useGSAP } from '@gsap/react';
import { gsap, prefersReducedMotion, ScrollTrigger } from '../animations/registerGsap.js';
import {
  createCoverTimeline,
  createRevealTimeline,
  playTimeline,
} from '../animations/pageTransition.js';
import {
  BREAKPOINT_QUERIES,
  MOTION_PRESETS,
  motionPresetFor,
} from '../animations/animationPresets.js';
import { PageTransitionContext } from '../usePageTransition.js';

const DEFAULT_TIMING = MOTION_PRESETS.desktop.transition;

function nextFrame() {
  return new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
}

function locationParts(to) {
  const url = new URL(to, window.location.origin);
  return {
    pathname: url.pathname,
    search: url.search,
    hash: url.hash,
    full: `${url.pathname}${url.search}${url.hash}`,
  };
}

function scrollToLocation(to) {
  const url = new URL(to, window.location.origin);
  if (url.hash) {
    let id = url.hash.slice(1);
    try { id = decodeURIComponent(id); } catch { /* Keep malformed fragments harmless. */ }
    document.getElementById(id)?.scrollIntoView({ behavior: 'instant' });
    return;
  }

  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
}

function emitTransitionComplete(detail = {}) {
  ScrollTrigger.refresh();
  // SPA route changes replace the focused element; move focus to the new
  // landmark without letting the browser scroll away from the intended spot.
  document.getElementById('main')?.focus({ preventScroll: true });
  window.dispatchEvent(new CustomEvent('page-transition-complete', { detail }));
}

function getPageTargets(scope) {
  return scope ? [...scope.querySelectorAll('.page-transition-content')] : [];
}

export default function PageTransition({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const scopeRef = useRef(null);
  const overlayRef = useRef(null);
  const timingRef = useRef(DEFAULT_TIMING);
  const activeTimelineRef = useRef(null);
  const transitioningRef = useRef(false);
  const locationRef = useRef(location);
  const previousLocationRef = useRef(location);
  locationRef.current = location;

  useGSAP(() => {
    // Keep one breakpoint-specific timing block in sync with the viewport.
    const motionMedia = gsap.matchMedia();
    motionMedia.add(BREAKPOINT_QUERIES, (context) => {
      timingRef.current = motionPresetFor(context.conditions).transition;
    });

    if (overlayRef.current) {
      gsap.set(overlayRef.current, { autoAlpha: 0, xPercent: 0, pointerEvents: 'none' });
    }
    return () => {
      motionMedia.revert();
      activeTimelineRef.current?.kill();
      activeTimelineRef.current = null;
      transitioningRef.current = false;
    };
  }, { scope: scopeRef });

  const play = useCallback(async (timeline) => {
    activeTimelineRef.current?.kill();
    activeTimelineRef.current = timeline;
    try {
      await playTimeline(timeline);
    } finally {
      if (activeTimelineRef.current === timeline) activeTimelineRef.current = null;
    }
  }, []);

  const cover = useCallback(async (direction = 1, timing = timingRef.current) => {
    if (!overlayRef.current) return;
    await play(createCoverTimeline(overlayRef.current, {
      direction,
      pageTargets: getPageTargets(scopeRef.current),
      timing,
    }));
  }, [play]);

  const reveal = useCallback(async (
    direction = 1,
    detail = {},
    timing = timingRef.current,
  ) => {
    if (!overlayRef.current) return;
    window.dispatchEvent(new CustomEvent('page-transition-reveal', { detail }));
    await play(createRevealTimeline(overlayRef.current, {
      direction,
      pageTargets: getPageTargets(scopeRef.current),
      timing,
    }));
  }, [play]);

  const transitionTo = useCallback(async (to) => {
    if (transitioningRef.current || typeof to !== 'string') return;

    const destination = locationParts(to);
    const current = locationRef.current;
    const currentFull = `${current.pathname}${current.search}${current.hash}`;
    if (destination.full === currentFull) return;

    const reverse = current.pathname === '/projects' && destination.pathname === '/';
    const direction = reverse ? -1 : 1;
    const reduceMotion = prefersReducedMotion();
    // Snapshot timing so a resize mid-transition cannot change lanes.
    const timing = timingRef.current;

    transitioningRef.current = true;
    try {
      if (reduceMotion) {
        navigate(to);
        await nextFrame();
        scrollToLocation(to);
        window.dispatchEvent(new CustomEvent('page-transition-reveal', { detail: { reverse, reducedMotion: true } }));
        emitTransitionComplete({ reverse, reducedMotion: true });
        return;
      }

      await cover(direction, timing);
      const pause = gsap.timeline({ paused: true });
      pause.to({ value: 0 }, { value: 1, duration: timing.between });
      await play(pause);

      // React Router navigates only after the viewport is safely covered.
      navigate(to);
      await nextFrame();
      scrollToLocation(to);
      await reveal(direction, { reverse, reducedMotion: false }, timing);
      emitTransitionComplete({ reverse, reducedMotion: false });
    } finally {
      transitioningRef.current = false;
      // Safety net: a killed or interrupted timeline must never leave the
      // overlay covering (and blocking) the page.
      if (overlayRef.current) {
        gsap.set(overlayRef.current, { autoAlpha: 0, xPercent: 0, pointerEvents: 'none' });
      }
    }
  }, [cover, navigate, reveal]);

  // Support browser Back / Forward (POP) as reverse- or forward-capable transitions.
  useLayoutEffect(() => {
    const previousLocation = previousLocationRef.current;
    if (location.key === previousLocation.key) return;
    previousLocationRef.current = location;

    if (transitioningRef.current) return;

    if (prefersReducedMotion()) {
      const reverse = location.pathname === '/' && previousLocation.pathname === '/projects';
      window.dispatchEvent(new CustomEvent('page-transition-reveal', { detail: { reverse, reducedMotion: true, pop: true } }));
      emitTransitionComplete({ reverse, reducedMotion: true, pop: true });
      return;
    }

    let cancelled = false;
    const reverse = location.pathname === '/' && previousLocation.pathname === '/projects';
    const direction = reverse ? -1 : 1;
    const timing = timingRef.current;

    // React has already swapped the destination under us for a POP. Cover the
    // viewport synchronously (before paint) so Back/Forward never flashes the
    // new page before the transition, then reveal it.
    if (overlayRef.current) {
      gsap.set(overlayRef.current, { autoAlpha: 1, xPercent: 0, pointerEvents: 'auto' });
    }

    async function runPopTransition() {
      transitioningRef.current = true;
      try {
        await nextFrame();
        await reveal(direction, { reverse, reducedMotion: false, pop: true }, timing);
        if (!cancelled) emitTransitionComplete({ reverse, reducedMotion: false, pop: true });
      } finally {
        transitioningRef.current = false;
        if (overlayRef.current) {
          gsap.set(overlayRef.current, { autoAlpha: 0, xPercent: 0, pointerEvents: 'none' });
        }
      }
    }

    runPopTransition();
    return () => { cancelled = true; };
  }, [location, reveal]);

  // Route changes triggered by `transitionTo` are already part of its timeline.
  useEffect(() => {
    ScrollTrigger.refresh();
  }, [location.key]);

  const contextValue = { transitionTo };

  return (
    <PageTransitionContext.Provider value={contextValue}>
      <div ref={scopeRef} className="page-transition-scope">
        {children}
      </div>
      <div
        ref={overlayRef}
        aria-hidden="true"
        data-page-transition-overlay
        className="pointer-events-none invisible fixed inset-0 z-[100] overflow-hidden bg-burnt-deep opacity-0"
      />
    </PageTransitionContext.Provider>
  );
}
