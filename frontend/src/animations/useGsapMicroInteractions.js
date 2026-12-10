import { useGSAP } from '@gsap/react';
import { gsap } from './registerGsap.js';
import {
  BREAKPOINT_QUERIES,
  NON_TRANSFORM_TRANSITIONS,
  motionPresetFor,
} from './animationPresets.js';

// Leave navbar (and its mobile drawer) untouched; GSAP only augments other buttons.
const EXCLUDED_SCOPE = '.portfolio-navbar, #hero-menu-drawer';

/** Reusable, restrained press and hover feedback for existing native buttons. */
export function useGsapMicroInteractions(scope, selector = 'button') {
  useGSAP(() => {
    const root = scope ?? (typeof document === 'undefined' ? null : document);
    if (!root) return;

    const motionMedia = gsap.matchMedia();

    motionMedia.add(BREAKPOINT_QUERIES, (context) => {
      const preset = motionPresetFor(context.conditions).micro;
      const targets = new Set();
      const tweens = new Map();
      const originalTransitionProperty = new Map();

      const moveTo = (element, vars) => {
        tweens.get(element)?.kill();
        tweens.set(element, gsap.to(element, {
          ...vars,
          duration: preset.duration,
          ease: 'power2.out',
          overwrite: 'auto',
        }));
      };

      const onEnter = (event) => {
        if (event.currentTarget.disabled) return;
        moveTo(event.currentTarget, { scale: preset.scale, y: preset.lift });
      };
      const onLeave = (event) => moveTo(event.currentTarget, { scale: 1, y: 0 });
      const onDown = (event) => {
        if (event.currentTarget.disabled) return;
        moveTo(event.currentTarget, { scale: Math.max(0.96, preset.scale - 0.05), y: 0 });
      };
      const onUp = (event) => {
        if (event.currentTarget.disabled) {
          moveTo(event.currentTarget, { scale: 1, y: 0 });
          return;
        }
        moveTo(event.currentTarget, { scale: preset.scale, y: preset.lift });
      };

      function detach(element) {
        element.removeEventListener('mouseenter', onEnter);
        element.removeEventListener('mouseleave', onLeave);
        element.removeEventListener('mousedown', onDown);
        element.removeEventListener('mouseup', onUp);
        element.removeEventListener('blur', onLeave);
        tweens.get(element)?.kill();
        tweens.delete(element);
        gsap.set(element, { scale: 1, y: 0 });
        element.style.transitionProperty = originalTransitionProperty.get(element) || '';
        originalTransitionProperty.delete(element);
        targets.delete(element);
      }

      function attach(element) {
        if (targets.has(element)) return;
        targets.add(element);
        // GSAP writes inline transforms; stop Tailwind/CSS `transition` re-transitioning them.
        originalTransitionProperty.set(element, element.style.transitionProperty);
        element.style.transitionProperty = NON_TRANSFORM_TRANSITIONS;
        element.addEventListener('mouseenter', onEnter);
        element.addEventListener('mouseleave', onLeave);
        element.addEventListener('mousedown', onDown);
        element.addEventListener('mouseup', onUp);
        element.addEventListener('blur', onLeave);
      }

      function scan() {
        for (const element of [...targets]) {
          if (!element.isConnected) detach(element);
        }
        const candidates = gsap.utils.toArray(selector, root)
          .filter((element) => !element.closest(EXCLUDED_SCOPE));
        candidates.forEach(attach);
      }

      scan();
      const observer = new MutationObserver(scan);
      observer.observe(root === document ? document.documentElement : root, { childList: true, subtree: true });

      return () => {
        observer.disconnect();
        [...targets].forEach(detach);
        tweens.clear();
        originalTransitionProperty.clear();
      };
    });

    return () => motionMedia.revert();
  });
}
