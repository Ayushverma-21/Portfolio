import { useRef } from 'react';
import { education, profile, skillGroups } from '../profile.js';
import { useGsapScrollReveal } from '../animations/useGsapScrollReveal.js';
import { Reveal } from './Reveal.jsx';

export default function AboutSection() {
  const sectionRef = useRef(null);

  useGsapScrollReveal(sectionRef, '[data-gsap-about]', { y: 22, duration: 0.6 });
  useGsapScrollReveal(sectionRef, '[data-gsap-skills] li', { y: 14, duration: 0.45, stagger: 0.035 });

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
        <div className="mt-12 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {skillGroups.map((group, index) => <Reveal key={group.title} delay={index * 50}>
            <div className="h-full border-t border-hairline pt-6">
              <h3 className="text-xl font-semibold">{group.title}</h3>
              <ul data-gsap-skills className="mt-4 flex flex-wrap gap-2">
                {group.items.map(skill => <li key={skill} className={`rounded-sm border border-hairline px-3 py-1.5 text-sm ${profile.coreStack.includes(skill) ? 'bg-ink font-semibold text-white' : 'bg-paper text-ink-muted'}`}>{skill}</li>)}
              </ul>
            </div>
          </Reveal>)}
        </div>
        <div className="mt-20 border-t border-hairline pt-10">
          <h2 className="font-display text-3xl tracking-tight sm:text-4xl">Education & training</h2>
          <div className="mt-8 grid gap-8 lg:grid-cols-2 lg:gap-16">
            <article className="border-l-2 border-[#913411] pl-6">
              <p className="text-sm font-medium text-ink-muted">{education.period}</p>
              <h3 className="mt-3 text-xl font-semibold">{education.degree}</h3>
              <p className="mt-2 text-base leading-relaxed text-ink-muted">{education.institution}</p>
              <p className="mt-4 font-semibold text-[#913411]">CGPA {education.cgpa}</p>
            </article>
            <article className="border-l-2 border-hairline pl-6">
              <p className="text-sm font-medium text-ink-muted">{education.trainingPeriod}</p>
              <h3 className="mt-3 text-xl font-semibold">{education.training}</h3>
              <p className="mt-2 text-base text-ink-muted">{education.provider}</p>
              <p className="mt-4 text-base leading-relaxed text-ink-muted">{education.trainingDescription}</p>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
