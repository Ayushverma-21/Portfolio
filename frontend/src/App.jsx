import { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { profile, projects as catalog, safeUrl } from './profile.js';
import { RESUME_ENDPOINT } from './resumeApi.js';
import Hero from './components/Hero.jsx';
import AboutSection from './components/AboutSection.jsx';
import SelectedWorkSection from './components/SelectedWorkSection.jsx';
import ContactSection from './components/ContactSection.jsx';
import ResumeSection from './components/ResumeSection.jsx';
import TrainingCertifications from './components/TrainingCertifications.jsx';
import Footer from './components/Footer.jsx';
import PageTransition from './components/PageTransition.jsx';
import FloatingWhatsApp from './components/common/FloatingWhatsApp.jsx';
import ProjectsPage from './pages/ProjectsPage.jsx';
import { useGsapMicroInteractions } from './animations/useGsapMicroInteractions.js';

export default function App() {
  useGsapMicroInteractions();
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

  const navProfile = { ...profile, resume: resumeUrl };

  return (
    <BrowserRouter>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>

      <PageTransition>
        <Routes>
          <Route
            path="/"
            element={<div className="page-transition-page">
              <Hero
                profile={navProfile}
                projectCount={projects.length}
              />

              {/* Section order mirrors SITE_NAV_ITEMS: Home (Hero) → About
                  (incl. Education, then Skills) → Projects showcase →
                  Training & Certifications → Contact → Footer. The auxiliary
                  Résumé download section is retained after Projects. */}
              <main id="main" tabIndex="-1" className="page-transition-content">
                <AboutSection />
                <SelectedWorkSection projects={projects} status="success" />
                <ResumeSection />
                <TrainingCertifications />
                <ContactSection profile={profile} />
              </main>

              <Footer profile={profile} />
            </div>}
          />

          <Route
            path="/projects"
            element={<ProjectsPage
              profile={navProfile}
              resumeUrl={navProfile.resume}
              projectCount={projects.length}
            />}
          />
        </Routes>
      </PageTransition>

      {/* Centralized optional floating WhatsApp launcher; disabled by default. */}
      <FloatingWhatsApp />
    </BrowserRouter>
  );
}
