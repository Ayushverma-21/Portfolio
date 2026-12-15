import { useGSAP } from '@gsap/react';
import { gsap, MOTION_OK_QUERY, ScrollTrigger } from './registerGsap.js';
import { BREAKPOINT_QUERIES, cappedStagger } from './animationPresets.js';

const CARDS_SELECTOR = '[data-skill-category-card]';
const TECHNOLOGIES_SELECTOR = '[data-skill-technology]';
const ICONS_SELECTOR = '[data-skill-icon]';
const HOVER_MOTION_QUERY = `${MOTION_OK_QUERY} and (hover: hover) and (pointer: fine)`;

export const SKILLS_MOTION = {
  duration: { desktop: 0.18, tablet: 0.18, mobile: 0.18 },
  stagger: { desktop: 0.02, tablet: 0.02, mobile: 0.02 },
  hoverDuration: 0.14,
  hoverScale: { card: 1.01, icon: 1.08 },
  lift: -2,
};

function timingFor(conditions = {}) {
  if (conditions.isMobile) {
    return { duration: SKILLS_MOTION.duration.mobile, stagger: SKILLS_MOTION.stagger.mobile, travel: 10 };
  }
  if (conditions.isTablet) {
    return { duration: SKILLS_MOTION.duration.tablet, stagger: SKILLS_MOTION.stagger.tablet, travel: 14 };
  }
  return { duration: SKILLS_MOTION.duration.desktop, stagger: SKILLS_MOTION.stagger.desktop, travel: 18 };
}

/** Category + technology reveal and restrained hover motion for Skills. */
export function useSkillsAnimation(scopeRef) {
  useGSAP(() => {
    const scope = scopeRef.current;
    if (!scope) return;

    const motionMedia = gsap.matchMedia();

    motionMedia.add(BREAKPOINT_QUERIES, (context) => {
      const conditions = context.conditions || {};
      const { duration, stagger, travel } = timingFor(conditions);
      const root = scope.querySelector('#skills') || scope;
      const cards = gsap.utils.toArray(CARDS_SELECTOR, root);
      const technologies = gsap.utils.toArray(TECHNOLOGIES_SELECTOR, root);
      if (!cards.length) return;

      const timeline = gsap.timeline({
        defaults: { ease: 'power2.out' },
        scrollTrigger: {
          trigger: root,
          start: 'top 92%',
          once: true,
        },
      });

      timeline.from(
        cards,
        {
          autoAlpha: 0,
          y: travel,
          duration,
          stagger: cappedStagger(cards.length, stagger),
          clearProps: 'opacity,visibility,transform',
        },
        0,
      );

      if (technologies.length) {
        timeline.from(
          technologies,
          {
            autoAlpha: 0,
            y: travel * 0.45,
            duration: duration * 0.8,
            stagger: cappedStagger(technologies.length, stagger),
            clearProps: 'opacity,visibility,transform',
          },
          0,
        );
      }

      ScrollTrigger.refresh();

      return () => timeline.kill();
    });

    motionMedia.add(HOVER_MOTION_QUERY, () => {
      const root = scope.querySelector('#skills') || scope;
      const cards = gsap.utils.toArray(CARDS_SELECTOR, root);
      const icons = gsap.utils.toArray(ICONS_SELECTOR, root);
      const listeners = [];
      const tweens = [];

      const listen = (element, type, handler) => {
        element.addEventListener(type, handler);
        listeners.push([element, type, handler]);
      };

      const to = (target, vars) => {
        if (!target) return;
        tweens.push(
          gsap.to(target, {
            duration: SKILLS_MOTION.hoverDuration,
            ease: 'power2.out',
            overwrite: 'auto',
            ...vars,
          }),
        );
      };

      for (const card of cards) {
        const enter = () => to(card, { scale: SKILLS_MOTION.hoverScale.card, y: SKILLS_MOTION.lift });
        const leave = () => to(card, { scale: 1, y: 0 });
        listen(card, 'mouseenter', enter);
        listen(card, 'mouseleave', leave);
        listen(card, 'focusin', enter);
        listen(card, 'focusout', leave);
      }

      for (const icon of icons) {
        const enter = () => to(icon, { scale: SKILLS_MOTION.hoverScale.icon });
        const leave = () => to(icon, { scale: 1 });
        listen(icon.parentElement, 'mouseenter', enter);
        listen(icon.parentElement, 'mouseleave', leave);
        listen(icon.parentElement, 'focusin', enter);
        listen(icon.parentElement, 'focusout', leave);
      }

      return () => {
        for (const [element, type, handler] of listeners) {
          element.removeEventListener(type, handler);
        }
        for (const tween of tweens) tween.kill();
        if (cards.length) gsap.set(cards, { scale: 1, y: 0 });
        if (icons.length) gsap.set(icons, { scale: 1 });
      };
    });

    return () => motionMedia.revert();
  }, { scope: scopeRef });
}
