import { Route, Routes } from 'react-router-dom';
import { profile } from './profile.js';
import { RESUME_DOWNLOAD_ENDPOINT } from './resumeApi.js';
import { HomePage, ProjectsPage } from './routes.jsx';
import SEO from './components/SEO.jsx';
import PageTransition from './components/PageTransition.jsx';
import FloatingWhatsApp from './components/common/FloatingWhatsApp.jsx';
import OwnerDownloadProvider from './components/OwnerDownloadProvider.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import { useGsapMicroInteractions } from './animations/useGsapMicroInteractions.js';

export default function App() {
  useGsapMicroInteractions();
  const navProfile = { ...profile, resume: RESUME_DOWNLOAD_ENDPOINT };

  return (
    <OwnerDownloadProvider>
      <SEO />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>

      <PageTransition>
        <Routes>
          <Route path="/" element={<HomePage profile={profile} navProfile={navProfile} />} />
          <Route
            path="/projects"
            element={<ProjectsPage profile={navProfile} resumeUrl={navProfile.resume} />}
          />
          <Route path="*" element={<NotFoundPage profile={profile} />} />
        </Routes>
      </PageTransition>

      {/* Centralized optional floating WhatsApp launcher; disabled by default. */}
      <FloatingWhatsApp />
    </OwnerDownloadProvider>
  );
}
