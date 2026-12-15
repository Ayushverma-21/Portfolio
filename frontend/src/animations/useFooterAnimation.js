import { useGSAP } from '@gsap/react';
import {
  gsap,
  ScrollTrigger,
  SplitText,
  prefersReducedMotion,
  MOTION_OK_QUERY,
} from './registerGsap.js';
import { BREAKPOINT_QUERIES, cappedStagger, motionPresetFor } from './animationPresets.js';

/**
 * Single coordinated scroll reveal + restrained hover choreography for Footer.
 * Presentation components stay animation-free; GSAP is fully reverted per
 * breakpoint / unmount and every reveal leaves content visible.
 */
export const FOOTER_MOTION = {
  heading: { desktop: 0.18, tablet: 0.18, mobile: 0.18 },
  content: { desktop: 0.18, tablet: 0.18, mobile: 0.18 },
  stagger: 0.02,
  hover: 0.14,
  start: 'top 92%',
};

function deviceTiming(conditions = {}) {
  if (conditions.isMobile) {
    return { headingDuration: FOOTER_MOTION.heading.mobile, contentDuration: FOOTER_MOTION.content.mobile };
  }
  if (conditions.isTablet) {
    return { headingDuration: FOOTER_MOTION.heading.tablet, contentDuration: FOOTER_MOTION.content.tablet };
  }
  return { headingDuration: FOOTER_MOTION.heading.desktop, contentDuration: FOOTER_MOTION.content.desktop };
}

export function useFooterAnimation(scopeRef) {
  useGSAP(() => {
    const scope = scopeRef.current;
    if (!scope) return;

    const motionMedia = gsap.matchMedia();

    // --- Scroll reveal: one GSAP timeline, breakpoint-specific light motion. ---
    motionMedia.add(BREAKPOINT_QUERIES, (context) => {
      const conditions = context.conditions || {};
      const preset = motionPresetFor(conditions); // shared breakpoint source
      const { headingDuration, contentDuration } = deviceTiming(conditions);
      const staggerFor = (count) => cappedStagger(count, FOOTER_MOTION.stagger);
      const travel = conditions.isMobile ? Math.min(preset.reveal.y, 12) : 18;

      const q = (selector) => scope.querySelector(selector);
      const all = (selector) => gsap.utils.toArray(selector, scope);

      const eyebrow = q('[data-footer-eyebrow]');
      const heading = q('[data-footer-heading]');
      const description = q('[data-footer-description]');
      const ctaLink = q('[data-footer-cta-link]');
      const columns = all('[data-footer-column]');
      const identity = all('[data-footer-identity] > *');
      const navLinks = all('[data-footer-nav] a');
      const socialLinks = all('[data-footer-social] a');
      const dividers = all('[data-footer-divider]');
      const headingUnderlines = all('[data-footer-heading-underline]');
      const bottom = q('[data-footer-bottom]');
      const watermark = q('[data-footer-watermark]');
      const revealLinks = [...navLinks, ...socialLinks];

      let split = null;
      if (heading) {
        split = SplitText.create(heading, {
          type: 'words',
          mask: 'words',
          aria: 'auto',
        });
      }

      const timeline = gsap.timeline({
        defaults: { ease: 'power3.out' },
        scrollTrigger: {
          trigger: q('[data-footer-columns]') || q('[data-footer-cta]') || scope,
          start: FOOTER_MOTION.start,
          once: true,
        },
      });

      if (columns.length) {
        timeline.from(
          columns,
          { autoAlpha: 0, y: travel, duration: contentDuration, stagger: staggerFor(columns.length) },
          0,
        );
      }

      if (headingUnderlines.length) {
        timeline.fromTo(
          headingUnderlines,
          { scaleX: 0 },
          { scaleX: 1, duration: 0.18, stagger: staggerFor(headingUnderlines.length), ease: 'power2.inOut' },
          0,
        );
      }

      if (dividers.length) {
        timeline.from(
          dividers,
          {
            scaleX: 0,
            transformOrigin: 'left center',
            duration: 0.18,
            stagger: staggerFor(dividers.length),
            ease: 'power2.inOut',
          },
          0,
        );
      }

      if (eyebrow) {
        timeline.from(
          eyebrow,
          { autoAlpha: 0, y: 12, duration: contentDuration * 0.75 },
          0,
        );
      }

      if (split?.words.length) {
        timeline.from(
          split.words,
          {
            autoAlpha: 0,
            yPercent: 110,
            duration: headingDuration,
            stagger: staggerFor(split.words.length),
            ease: 'power4.out',
            clearProps: 'opacity,visibility,transform',
            onComplete: () => split.revert(),
          },
          0,
        );
      } else if (heading) {
        timeline.from(
          heading,
          { autoAlpha: 0, y: travel, duration: headingDuration },
          0,
        );
      }

      if (description) {
        timeline.from(
          description,
          { autoAlpha: 0, y: travel, duration: contentDuration },
          0,
        );
      }

      if (ctaLink) {
        timeline.from(
          ctaLink,
          { autoAlpha: 0, y: travel * 0.75, duration: contentDuration },
          0,
        );
      }

      if (identity.length) {
        timeline.from(
          identity,
          { autoAlpha: 0, y: travel * 0.75, duration: contentDuration, stagger: staggerFor(identity.length) },
          0,
        );
      }

      if (revealLinks.length) {
        timeline.from(
          revealLinks,
          { autoAlpha: 0, y: travel * 0.75, duration: contentDuration, stagger: staggerFor(revealLinks.length) },
          0,
        );
      }

      if (bottom) {
        timeline.from(
          bottom,
          { autoAlpha: 0, y: travel * 0.5, duration: contentDuration },
          0,
        );
      }

      // Page-end watermark entrance: letters fade in and settle their spacing
      // as the footer arrives. Opacity/spacing only — the CSS centering
      // transform on the watermark is never touched.
      if (watermark) {
        timeline.fromTo(
          watermark,
          { autoAlpha: 0, '--watermark-letter-spacing': '0.3em' },
          {
            autoAlpha: 1,
            '--watermark-letter-spacing': '0.15em',
            duration: 0.18,
            ease: 'power3.out',
          },
          0,
        );
      }

      ScrollTrigger.refresh();

      return () => {
        timeline.kill();
        split?.revert();
      };
    });

    // --- Hover + keyboard choreography; transforms/opacity only. ---
    motionMedia.add(MOTION_OK_QUERY, () => {
      const listeners = [];
      const tweens = [];

      const listen = (element, type, handler) => {
        if (!element) return;
        element.addEventListener(type, handler);
        listeners.push([element, type, handler]);
      };

      const to = (target, vars) => {
        if (!target || prefersReducedMotion()) return;
        tweens.push(
          gsap.to(target, {
            duration: FOOTER_MOTION.hover,
            ease: 'power2.out',
            overwrite: 'auto',
            ...vars,
          }),
        );
      };

      // Email copy success feedback.
      const onEmailCopied = () => {
        to(scope.querySelector('[data-footer-copy]'), {
          scale: 1.06,
          duration: 0.12,
          yoyo: true,
          repeat: 1,
        });
      };
      listen(window, 'footer-email-copied', onEmailCopied);

      // CTA diagonal arrow.
      const ctaLink = scope.querySelector('[data-footer-cta-link]');
      const ctaArrow = scope.querySelector('[data-footer-cta-arrow]');
      const ctaEnter = () => to(ctaArrow, { x: 3, y: -3 });
      const ctaLeave = () => to(ctaArrow, { x: 0, y: 0 });
      listen(ctaLink, 'mouseenter', ctaEnter);
      listen(ctaLink, 'mouseleave', ctaLeave);
      listen(ctaLink, 'focus', ctaEnter);
      listen(ctaLink, 'blur', ctaLeave);

      // Quiet availability pulse.
      const availabilityDot = scope.querySelector('[data-footer-availability-dot]');
      if (availabilityDot) {
        tweens.push(
          gsap.to(availabilityDot, {
            scale: 1.22,
            duration: 1.4,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
          }),
        );
      }

      // Navigation underlines, drawn in from the left and retracted to the right.
      const navLinks = gsap.utils.toArray('[data-footer-nav] a', scope);
      const navUnderlines = [];
      const navChevrons = [];
      for (const link of navLinks) {
        const underline = link.querySelector('[data-footer-underline]');
        const chevron = link.querySelector('[data-footer-chevron]');
        if (chevron) navChevrons.push(chevron);
        if (!underline) continue;
        navUnderlines.push(underline);
        gsap.set(underline, { scaleX: 0, transformOrigin: 'left center' });

        const enter = () => {
          if (prefersReducedMotion()) return;
          if (chevron) to(chevron, { x: 3 });
          tweens.push(
            gsap.to(underline, {
              scaleX: 1,
              transformOrigin: 'left center',
              duration: FOOTER_MOTION.hover,
              ease: 'power2.out',
              overwrite: 'auto',
            }),
          );
        };
        const leave = () => {
          if (prefersReducedMotion()) return;
          if (chevron) to(chevron, { x: 0 });
          tweens.push(
            gsap.to(underline, {
              scaleX: 0,
              transformOrigin: 'right center',
              duration: FOOTER_MOTION.hover,
              ease: 'power2.out',
              overwrite: 'auto',
            }),
          );
        };

        listen(link, 'mouseenter', enter);
        listen(link, 'mouseleave', leave);
        listen(link, 'focus', enter);
        listen(link, 'blur', leave);
      }

      // Social icons: restrained scaling; CSS handles color and border transitions.
      const socialIcons = gsap.utils.toArray('[data-footer-social] a', scope);
      for (const socialIcon of socialIcons) {
        const enter = () => to(socialIcon, { scale: 1.08 });
        const leave = () => to(socialIcon, { scale: 1 });
        listen(socialIcon, 'mouseenter', enter);
        listen(socialIcon, 'mouseleave', leave);
        listen(socialIcon, 'focus', enter);
        listen(socialIcon, 'blur', leave);
      }

      // Page-end line: fills left-to-right as the footer scrolls through the
      // viewport, completing exactly when the page bottom is reached.
      const endLine = scope.querySelector('[data-footer-end-line]');
      const hoverWatermark = scope.querySelector('[data-footer-watermark]');
      let endLineTween = null;
      if (endLine) {
        endLineTween = gsap.fromTo(endLine, { scaleX: 0 }, {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: scope,
            start: 'top bottom',
            end: 'bottom bottom',
            scrub: 0.1,
          },
        });
        tweens.push(endLineTween);
      }

      // Hovering (or focusing within) the page-end footer zone wakes the
      // watermark spacing and brightens the end line.
      const onEndEnter = () => {
        if (hoverWatermark) to(hoverWatermark, { '--watermark-letter-spacing': '0.22em', duration: 0.14 });
        to(endLine, { opacity: 1, duration: 0.14 });
      };
      const onEndLeave = () => {
        if (hoverWatermark) to(hoverWatermark, { '--watermark-letter-spacing': '0.15em', duration: 0.14 });
        to(endLine, { opacity: 0.7, duration: 0.14 });
      };
      listen(scope, 'mouseenter', onEndEnter);
      listen(scope, 'mouseleave', onEndLeave);
      listen(scope, 'focusin', onEndEnter);
      listen(scope, 'focusout', onEndLeave);

      // Back to Top: subtle arrow lift; scrolling itself is handled by BackToTop.
      const backToTop = scope.querySelector('[data-footer-back-to-top]');
      const backArrow = scope.querySelector('[data-footer-back-to-top-arrow]');
      const backEnter = () => to(backArrow, { y: -3 });
      const backLeave = () => to(backArrow, { y: 0 });
      listen(backToTop, 'mouseenter', backEnter);
      listen(backToTop, 'mouseleave', backLeave);
      listen(backToTop, 'focus', backEnter);
      listen(backToTop, 'blur', backLeave);

      return () => {
        for (const [element, type, handler] of listeners) {
          element.removeEventListener(type, handler);
        }
        for (const tween of tweens) tween.kill();
        endLineTween?.scrollTrigger?.kill();
        if (hoverWatermark) gsap.set(hoverWatermark, { '--watermark-letter-spacing': '0.15em' });
        if (endLine) gsap.set(endLine, { opacity: 0.7 });
        if (ctaArrow) gsap.set(ctaArrow, { x: 0, y: 0 });
        if (backArrow) gsap.set(backArrow, { y: 0 });
        if (socialIcons.length) gsap.set(socialIcons, { scale: 1 });
        if (availabilityDot) gsap.set(availabilityDot, { scale: 1 });
        if (navChevrons.length) gsap.set(navChevrons, { x: 0 });
        if (navUnderlines.length) gsap.set(navUnderlines, { scaleX: 0 });
      };
    });

    return () => motionMedia.revert();
  }, { scope: scopeRef });
}
