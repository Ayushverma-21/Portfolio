import { useEffect, useRef, useState } from 'react';
import { ArrowUpIcon } from '../components/Icons.jsx';
import Footer from '../components/Footer.jsx';
import PortfolioNavbar from '../components/PortfolioNavbar.jsx';
import { ProjectCard } from '../components/SelectedWorkSection.jsx';
import { projects, safeUrl } from '../profile.js';
import { useGsapSplitTextReveal } from '../animations/useGsapSplitTextReveal.js';
import { useGsapStaggerReveal } from '../animations/useGsapStaggerReveal.js';
import { useSectionNavigation } from '../useSectionNavigation.js';
import { usePageTransition } from '../usePageTransition.js';

function ProjectsContent({ entranceRevision }) {
  const pageRef = useRef(null);
  useGsapSplitTextReveal(pageRef, '.projects-page-heading', {
    dependencies: [entranceRevision],
  });
  useGsapStaggerReveal(pageRef, '[data-gsap-project-card]', {
    staggerMultiplier: 1.5,
    // On a page transition, let the heading reveal start first. Direct loads
    // still animate immediately because no transition event has fired.
    delay: entranceRevision > 0 ? 0.24 : 0,
    dependencies: [entranceRevision],
  });

  return (
    <div ref={pageRef}>
      <h1
        id="projects-title"
        className="projects-page-heading mt-4 max-w-5xl font-display text-4xl leading-[1.02] font-semibold tracking-[-0.03em] text-ink sm:text-5xl lg:text-6xl"
      >
        SELECTED WORKS.
      </h1>
      <p className="mt-5 max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-base">
        A collection of ideas engineered into reality.
      </p>

      <div className="mt-10 grid grid-cols-1 gap-y-14 md:grid-cols-2 md:gap-x-10 md:gap-y-16 lg:gap-x-14">
        {projects.map((project, index) => (
          <ProjectCard
            key={project.id}
            project={project}
            index={index}
            layoutClass=""
            reveal={false}
          />
        ))}
      </div>
    </div>
  );
}

export default function ProjectsPage({ profile, resumeUrl = '', projectCount = projects.length }) {
  const { activeId, height, barRef } = useSectionNavigation();
  const { transitionTo } = usePageTransition();
  const portraitUrl = safeUrl(profile.portrait);
  const [entranceRevision, setEntranceRevision] = useState(0);

  useEffect(() => {
    const onReveal = () => setEntranceRevision((revision) => revision + 1);
    window.addEventListener('page-transition-reveal', onReveal);
    return () => window.removeEventListener('page-transition-reveal', onReveal);
  }, []);

  return (
    <div className="page-transition-page">
      <div className="shrink-0" style={{ height }} aria-hidden="true" />
      <PortfolioNavbar
        activeId={activeId}
        projectCount={projectCount}
        barRef={barRef}
        profile={profile}
        resumeUrl={resumeUrl}
        hasPortrait={Boolean(portraitUrl)}
        portraitUrl={portraitUrl}
        isProjectsPage
      />

      <main id="main" tabIndex="-1" className="page-transition-content">
        <section
          id="projects"
          aria-labelledby="projects-title"
          className="bg-paper px-5 py-20 text-ink sm:px-8 lg:px-12 lg:py-28"
        >
          <div className="mx-auto max-w-[1400px]">
            <div className="border-t border-hairline pt-8">
              <ProjectsContent entranceRevision={entranceRevision} />
            </div>

            <div className="mt-16 border-t border-hairline pt-8">
              <a
                href="/"
                className="group inline-flex items-center gap-2 text-xs font-semibold tracking-[0.12em] uppercase text-ink underline-offset-4 transition hover:text-burnt hover:underline"
                onClick={(event) => {
                  event.preventDefault();
                  transitionTo('/');
                }}
              >
                <ArrowUpIcon size={13} className="rotate-[-90deg] transition-transform group-hover:-translate-x-0.5" />
                Back to Home
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer profile={profile} />
    </div>
  );
}
