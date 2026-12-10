import { useLayoutEffect, useRef, useState } from 'react';
import { HOME_SECTION_IDS } from './siteNavigation.js';

// Derived from the centralized navbar config (Home → About → Skills →
// Projects → Training & Certifications → Contact) so scroll-spy order can
// never drift from the nav. The auxiliary Résumé download section is not a
// nav target, so it is intentionally absent: its previous section stays lit.
export const SECTION_IDS = HOME_SECTION_IDS;

export function activeSection(sections, line, atBottom) {
  if (atBottom) return sections.at(-1)?.id || 'home';
  return sections.reduce((active, section) => section.top <= line ? section.id : active, 'home');
}

export function useSectionNavigation() {
  const barRef = useRef(null);
  const [activeId, setActiveId] = useState('home');
  const [height, setHeight] = useState(76);

  useLayoutEffect(() => {
    let frame;
    const measure = () => {
      const barHeight = barRef.current?.getBoundingClientRect().height || 76;
      setHeight(barHeight);
      const line = barHeight + 12;
      document.documentElement.style.setProperty('--nav-offset', `${line}px`);
      const sections = SECTION_IDS.map(id => document.getElementById(id))
        .filter(Boolean).map(section => ({ id: section.id, top: section.getBoundingClientRect().top }));
      const atBottom = window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      const id = activeSection(sections, line + 1, atBottom);
      setActiveId(id);
    };
    const queue = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    measure();
    // Align deep links after installing the measured navbar offset.
    let fragment = window.location.hash.slice(1);
    try { fragment = decodeURIComponent(fragment); } catch { /* Ignore malformed URL encoding. */ }
    const target = document.getElementById(fragment);
    if (target && target.id !== 'home') {
      target.scrollIntoView({ behavior: 'instant' });
      measure();
    }
    const observer = new ResizeObserver(queue);
    observer.observe(barRef.current);
    observer.observe(document.body);
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    window.addEventListener('hashchange', queue);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
      window.removeEventListener('hashchange', queue);
      document.documentElement.style.removeProperty('--nav-offset');
    };
  }, []);

  return { activeId, height, barRef };
}
