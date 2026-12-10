import { useEffect, useLayoutEffect, useRef } from 'react';

/** Preserve the navbar's one-way entrance while leaving Home; other changes only move highlights. */
export function useNavbarEntrance(activeId) {
  const navbarRef = useRef(null);
  const entranceRef = useRef(null);
  const previousSection = useRef(activeId);

  useLayoutEffect(() => {
    const leavingHome = previousSection.current === 'home' && activeId !== 'home';
    previousSection.current = activeId;
    if (activeId === 'home') {
      // Home is always fully visible and stationary, even after a quick reversal.
      entranceRef.current?.cancel();
      entranceRef.current = null;
      return;
    }
    if (leavingHome && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const running = entranceRef.current?.playState === 'running';
      const current = getComputedStyle(navbarRef.current);
      const start = running
        ? { opacity: current.opacity, transform: current.transform }
        : { opacity: 0, transform: 'translateY(-20px)' };
      entranceRef.current?.cancel();
      entranceRef.current = navbarRef.current.animate([
        start,
        { opacity: 1, transform: 'translateY(0)' },
      ], { duration: 1500, easing: 'ease-in-out' });
    }
    // Only leaving Home animates; other section changes only move the underline.
  }, [activeId]);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => { if (motion.matches) entranceRef.current?.finish(); };
    motion.addEventListener('change', onChange);
    return () => {
      motion.removeEventListener('change', onChange);
      entranceRef.current?.cancel();
    };
  }, []);

  return navbarRef;
}
