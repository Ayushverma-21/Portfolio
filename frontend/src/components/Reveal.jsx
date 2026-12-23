import { useEffect, useRef, useState } from 'react';

/**
 * Scroll reveal that degrades safely: prerendered/SSR HTML is visible by
 * default, so content stays readable without JavaScript. Only elements fully
 * below the viewport are hidden after hydration and observed for reveal.
 */
export function Reveal({ children, className = '', delay = 0 }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
      || typeof IntersectionObserver === 'undefined'
    ) {
      setVisible(true);
      return undefined;
    }

    const rect = node.getBoundingClientRect();
    // Never hide content that is already in view or that a deep link may target.
    if (rect.top < window.innerHeight || rect.bottom <= 0) {
      setVisible(true);
      return undefined;
    }

    setVisible(false);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${Math.min(Math.max(delay, 0), 100)}ms` }}
      className={`reveal-section ${
        visible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
      } ${className}`}
    >
      {children}
    </div>
  );
}
