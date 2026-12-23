import { useRef } from 'react';
import { profile } from '../profile.js';
import { EDUCATION } from '../education.js';
import { SKILL_CATEGORIES } from '../skills.js';
import { useEducationAnimation } from '../animations/useEducationAnimation.js';
import { useGsapScrollReveal } from '../animations/useGsapScrollReveal.js';
import { useSkillsAnimation } from '../animations/useSkillsAnimation.js';
import EducationCard from './EducationCard.jsx';
import SkillCategoryCard from './SkillCategoryCard.jsx';
import { Reveal } from './Reveal.jsx';

export default function AboutSection() {
  const sectionRef = useRef(null);

  useGsapScrollReveal(sectionRef, '[data-gsap-about]');
  useSkillsAnimation(sectionRef);
  useEducationAnimation(sectionRef);

  return (
    <section ref={sectionRef} id="about" aria-labelledby="about-title" tabIndex="-1" className="bg-paper-alt px-5 py-20 text-ink sm:px-8 lg:px-12 lg:py-28">
      <div className="mx-auto max-w-[1304px]">
        <Reveal>
          <div className="grid gap-10 lg:grid-cols-2 lg:gap-24">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.14em] text-ink-muted">About & technical skills</p>
              <h2 data-gsap-about id="about-title" className="mt-4 font-display text-4xl leading-tight tracking-[-0.04em] sm:text-5xl">A backend foundation.<br /><span className="italic text-[#913411]">A full-stack perspective.</span></h2>
            </div>
            <p data-gsap-about className="self-end text-base leading-relaxed text-ink-muted">{profile.introduction}</p>
          </div>
        </Reveal>
        {/* Education stays inside About (before Skills) so the nav sequence
            runs About → Skills without an interrupting top-level section. */}
        <section aria-labelledby="education-title" className="mt-12 border-t border-hairline pt-8">
          <h2 id="education-title" className="font-display text-3xl tracking-tight sm:text-4xl">Education</h2>
          <div
            data-gsap-education
            className="mt-5 grid auto-rows-fr grid-cols-1 items-stretch gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-6"
          >
            {EDUCATION.map((qualification) => (
              <EducationCard key={qualification.id} education={qualification} />
            ))}
          </div>
        </section>
        <section id="skills" aria-labelledby="skills-title" className="mt-12 border-t border-hairline pt-8">
          <h2 id="skills-title" className="font-display text-3xl tracking-tight sm:text-4xl">Technical Skills</h2>
          <div className="mt-5 grid auto-rows-fr grid-cols-1 items-stretch gap-4 md:grid-cols-2 md:gap-5 lg:grid-cols-3 lg:gap-5">
            {SKILL_CATEGORIES.map((category) => (
              <SkillCategoryCard key={category.id} category={category} />
            ))}
          </div>
        </section>
      </div>
    </section>
  );
}
