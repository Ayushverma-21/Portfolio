import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap, prefersReducedMotion } from './registerGsap.js';
import { cappedStagger } from './animationPresets.js';

/**
 * Mount/unmount lifecycle + GSAP enter/exit timeline for the navigation menu.
 * The panel stays mounted for the exit animation, then unmounts and reports
 * via onExited(restoreFocus) so the caller can return focus to the toggle.
 * Rapid open/close toggles kill the running timeline before starting a new
 * one, and all animated properties are cleared so CSS hover states own the
 * elements afterwards. Reduced motion skips straight to the end state.
 */
export function useNavigationMenuAnimation({ open, restoreFocusRef, onExited }) {
  const [mounted, setMounted] = useState(false);
  const backdropRef = useRef(null);
  const panelRef = useRef(null);
  const timelineRef = useRef(null);
  const onExitedRef = useRef(onExited);
  onExitedRef.current = onExited;

  useEffect(() => {
    if (open) setMounted(true);
  }, [open]);

  useLayoutEffect(() => {
    if (!mounted) return undefined;
    const backdrop = backdropRef.current;
    const panel = panelRef.current;
    if (!backdrop || !panel) return undefined;

    timelineRef.current?.kill();
    timelineRef.current = null;

    if (prefersReducedMotion()) {
      gsap.set([backdrop, panel], { clearProps: 'opacity,visibility,transform' });
      if (!open) {
        setMounted(false);
        onExitedRef.current?.(restoreFocusRef.current);
      }
      return undefined;
    }

    const links = panel.querySelectorAll('[data-menu-link]');
    const reveals = panel.querySelectorAll('[data-menu-reveal]');
    const animated = [backdrop, panel, ...links, ...reveals];

    if (open) {
      const timeline = gsap.timeline({
        defaults: { ease: 'power3.out' },
        onComplete: () => gsap.set(animated, { clearProps: 'opacity,visibility,transform' }),
      });
      timeline
        .fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: 0.15, ease: 'power2.out' }, 0)
        .fromTo(panel, { opacity: 0, y: 18, scale: 0.98 }, { opacity: 1, y: 0, scale: 1, duration: 0.15 }, 0)
        .fromTo(reveals, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.15, stagger: cappedStagger(reveals.length) }, 0)
        .fromTo(links, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.15, stagger: cappedStagger(links.length) }, 0);
      timelineRef.current = timeline;
    } else {
      const timeline = gsap.timeline({
        defaults: { ease: 'power2.in' },
        onComplete: () => {
          setMounted(false);
          onExitedRef.current?.(restoreFocusRef.current);
        },
      });
      timeline
        .to(reveals, { opacity: 0, y: 6, duration: 0.12, stagger: cappedStagger(reveals.length) }, 0)
        .to(links, { opacity: 0, y: 8, duration: 0.12, stagger: cappedStagger(links.length) }, 0)
        .to(panel, { opacity: 0, y: 10, scale: 0.985, duration: 0.12 }, 0)
        .to(backdrop, { opacity: 0, duration: 0.12 }, 0);
      timelineRef.current = timeline;
    }

    return () => {
      timelineRef.current?.kill();
      timelineRef.current = null;
    };
  }, [mounted, open, restoreFocusRef]);

  return { mounted, backdropRef, panelRef };
}
