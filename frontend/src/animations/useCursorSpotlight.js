import { useGSAP } from '@gsap/react';
import { gsap, MOTION_OK_QUERY } from './registerGsap.js';

const SPOTLIGHT_QUERY = `${MOTION_OK_QUERY} and (hover: hover) and (pointer: fine)`;
const SPOTLIGHT_EASE = 'power3.out';
const SPOTLIGHT_DURATION = 0.35;
const FADE_DURATION = 0.25;
// Peak reveal kept translucent so hovered letters stay subtle, never solid.
const SPOTLIGHT_OPACITY = 0.35;

/** Cursor-reveal mask for the stacked two-line watermark; rect-relative coords cover both lines without offset math, and no React state is kept per mousemove. Fine-pointer + no-preference gating (SPOTLIGHT_QUERY) keeps touch and reduced-motion on the static layer only. */
export function useCursorSpotlight(scopeRef) {
  useGSAP(() => {
    const scope = scopeRef.current;
    if (!scope) return;

    const watermark = scope.querySelector('[data-footer-watermark]');
    const spotlight = scope.querySelector('[data-footer-spotlight]');
    if (!watermark || !spotlight) return;

    const motionMedia = gsap.matchMedia();

    motionMedia.add(SPOTLIGHT_QUERY, () => {
      const setMouseX = gsap.quickTo(watermark, '--mouse-x', {
        duration: SPOTLIGHT_DURATION,
        ease: SPOTLIGHT_EASE,
      });
      const setMouseY = gsap.quickTo(watermark, '--mouse-y', {
        duration: SPOTLIGHT_DURATION,
        ease: SPOTLIGHT_EASE,
      });

      let insideWatermark = false;

      const setSpotlightSize = () => {
        // Scaled to the enlarged two-line glyphs so only letters near the
        // cursor illuminate, while the falloff still blends across lines.
        const size = window.innerWidth >= 1024 ? 170 : 110;
        gsap.set(watermark, { '--spotlight-size': `${size}px` });
      };

      const fadeIn = () => {
        if (insideWatermark) return;
        insideWatermark = true;
        gsap.to(spotlight, {
          opacity: SPOTLIGHT_OPACITY,
          duration: FADE_DURATION,
          ease: SPOTLIGHT_EASE,
          overwrite: 'auto',
        });
      };

      const fadeOut = () => {
        if (!insideWatermark) return;
        insideWatermark = false;
        gsap.to(spotlight, {
          opacity: 0,
          duration: FADE_DURATION,
          ease: SPOTLIGHT_EASE,
          overwrite: 'auto',
        });
      };

      const onMouseMove = (event) => {
        // Watermark-rect-relative coords: centering the watermark (CSS
        // transform) needs no offset math here; the mask recenters itself.
        const rect = watermark.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        const isInside = x >= 0 && x <= rect.width && y >= 0 && y <= rect.height;

        if (!isInside) {
          fadeOut();
          return;
        }

        fadeIn();
        setMouseX(x);
        setMouseY(y);
      };

      const onMouseLeave = () => fadeOut();
      const onResize = () => setSpotlightSize();

      // Listen at Footer scope so foreground content cannot block the watermark.
      scope.addEventListener('mousemove', onMouseMove, { passive: true });
      scope.addEventListener('mouseleave', onMouseLeave);
      window.addEventListener('resize', onResize, { passive: true });

      gsap.set(watermark, {
        '--mouse-x': '0px',
        '--mouse-y': '0px',
      });
      gsap.set(spotlight, { opacity: 0 });
      setSpotlightSize();

      return () => {
        scope.removeEventListener('mousemove', onMouseMove);
        scope.removeEventListener('mouseleave', onMouseLeave);
        window.removeEventListener('resize', onResize);
        setMouseX.tween?.kill();
        setMouseY.tween?.kill();
        gsap.killTweensOf([watermark, spotlight]);
        insideWatermark = false;
      };
    });

    return () => motionMedia.revert();
  }, { scope: scopeRef });
}
