import { useGSAP } from '@gsap/react';
import { gsap, MOTION_OK_QUERY, prefersReducedMotion } from './registerGsap.js';

const KEYBOARD_ACTIVATION_KEYS = new Set(['Enter', ' ', 'Spacebar']);
// Hover/press feedback mirrors useGsapHoverLift: hover-capable fine pointers only,
// so touch taps never leave the button stuck in a scaled state. Entrance stays
// available on touch under the plain reduced-motion query.
const HOVER_QUERY = `${MOTION_OK_QUERY} and (hover: hover) and (pointer: fine)`;

/** Restrained GSAP feedback for reusable WhatsApp links; reduced motion opts out. */
export function useWhatsAppGsap(ref, variant = 'contact', enabled = true) {
  useGSAP(() => {
    const element = ref.current;
    if (!enabled || !element) return;

    const motionMedia = gsap.matchMedia();

    const isFloating = variant === 'floating';

    // Floating entrance: one restrained fade/rise, motion-safe devices only.
    motionMedia.add(MOTION_OK_QUERY, () => {
      if (prefersReducedMotion() || !isFloating) return;

      gsap.fromTo(
        element,
        { autoAlpha: 0, scale: 0.94, y: 8 },
        {
          autoAlpha: 1,
          scale: 1,
          y: 0,
          duration: 0.45,
          ease: 'power3.out',
          overwrite: 'auto',
        },
      );

      return () => {
        gsap.killTweensOf(element);
        gsap.set(element, { autoAlpha: 1, scale: 1, x: 0, y: 0 });
      };
    });

    motionMedia.add(HOVER_QUERY, () => {
      if (prefersReducedMotion()) return;
      const hoverScale = variant === 'contact' ? 1.015 : isFloating ? 1.05 : 1.02;
      const pressScale = isFloating ? 0.94 : 0.97;
      const hoverLift = isFloating ? -2 : -1;
      const listeners = [];

      const to = (vars, duration = 0.22) => {
        if (prefersReducedMotion()) return;
        gsap.to(element, {
          duration,
          ease: 'power2.out',
          overwrite: 'auto',
          ...vars,
        });
      };

      const hovered = () => element.matches(':hover');
      const restPosition = () => ({ scale: 1, y: 0 });
      const hoverPosition = () => ({ scale: hoverScale, y: hoverLift });

      const onEnter = () => to(hoverPosition());
      const onLeave = () => to(restPosition());
      const onPress = () => to({ scale: pressScale, y: 0 }, 0.1);
      const onRelease = () => to(hovered() ? hoverPosition() : restPosition(), 0.18);
      const onKeyDown = (event) => {
        if (!KEYBOARD_ACTIVATION_KEYS.has(event.key)) return;
        onPress();
      };
      const onKeyUp = (event) => {
        if (!KEYBOARD_ACTIVATION_KEYS.has(event.key)) return;
        onRelease();
      };

      const listen = (type, handler) => {
        element.addEventListener(type, handler);
        listeners.push([type, handler]);
      };

      listen('mouseenter', onEnter);
      listen('mouseleave', onLeave);
      listen('mousedown', onPress);
      listen('mouseup', onRelease);
      listen('focus', onEnter);
      listen('blur', onLeave);
      listen('keydown', onKeyDown);
      listen('keyup', onKeyUp);

      return () => {
        for (const [type, handler] of listeners) {
          element.removeEventListener(type, handler);
        }
        gsap.killTweensOf(element);
        gsap.set(element, { autoAlpha: 1, scale: 1, x: 0, y: 0 });
      };
    });

    return () => motionMedia.revert();
  }, {
    scope: ref,
    dependencies: [variant, enabled],
    revertOnUpdate: true,
  });
}
