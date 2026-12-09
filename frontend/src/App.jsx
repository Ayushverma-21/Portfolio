import { useEffect, useState } from 'react';
import { profile, projects as catalog, featuredProjectIds, safeUrl } from './profile.js';
import { RESUME_ENDPOINT } from './resumeApi.js';
import Hero from './components/Hero.jsx';
import AboutSection from './components/AboutSection.jsx';
import SelectedWorkSection from './components/SelectedWorkSection.jsx';
import ContactSection from './components/ContactSection.jsx';
import ResumeSection from './components/ResumeSection.jsx';
import { ArrowUpIcon } from './components/Icons.jsx';
import { useGsapMicroInteractions } from './animations/useGsapMicroInteractions.js';

export default function App() {
  useGsapMicroInteractions();
  const featuredProjects = featuredProjectIds.map(id => catalog.find(project => project.id === id)).filter(Boolean);
  const projects = catalog;
  const [resumeUrl, setResumeUrl] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    const url = safeUrl(profile.resume) || RESUME_ENDPOINT;
    const check = () => fetch(url, { method: 'HEAD', signal: controller.signal })
      .then(response => {
        if (!controller.signal.aborted && response.ok && response.headers.get('content-type')?.includes('application/pdf')) setResumeUrl(url);
      }).catch(() => {});
    check();
    window.addEventListener('resume-updated', check);
    return () => { controller.abort(); window.removeEventListener('resume-updated', check); };
  }, []);

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>

      <Hero
        profile={{ ...profile, resume: resumeUrl }}
        featuredProject={featuredProjects[0]}
        projectCount={projects.length}
      />

      <main id="main" tabIndex="-1">
        <SelectedWorkSection projects={projects} status="success" />
        <AboutSection />
        <ResumeSection />
        <ContactSection profile={profile} />
      </main>

      <footer className="border-t border-hairline bg-paper px-5 pt-10 pb-8 text-ink sm:px-8 lg:px-12">
        <div className="mx-auto max-w-[1400px]">
          <div className="flex flex-wrap items-center justify-between gap-4 text-xs font-medium tracking-[0.12em] uppercase text-ink-muted">
            <div className="flex min-w-0 items-center gap-3">
              <span className="inline-flex shrink-0 items-center rounded-sm bg-charcoal px-2 py-1.5 shadow-sm">
                <img
                  src="/logo.png"
                  alt="Ayush Verma"
                  width="1624"
                  height="272"
                  draggable="false"
                  className="h-4 w-auto max-w-[94px] object-contain sm:h-5 sm:max-w-[118px]"
                />
              </span>
              <span className="truncate">SOFTWARE ENGINEER</span>
            </div>
            <a
              href="#home"
              className="group inline-flex items-center gap-1.5 transition hover:text-burnt"
            >
              Back to top
              <ArrowUpIcon
                size={13}
                className="transition-transform duration-300 group-hover:-translate-y-0.5"
              />
            </a>
          </div>

          <p className="mt-6 font-display text-[clamp(2.75rem,11.5vw,10.5rem)] leading-[0.9] font-bold tracking-[-0.04em] text-ink select-none">
            Ayush Verma
          </p>
        </div>
      </footer>
    </>
  );
}
