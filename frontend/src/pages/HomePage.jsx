import { projects as catalog } from '../profile.js';
import Hero from '../components/Hero.jsx';
import AboutSection from '../components/AboutSection.jsx';
import SelectedWorkSection from '../components/SelectedWorkSection.jsx';
import ContactSection from '../components/ContactSection.jsx';
import ResumeSection from '../components/ResumeSection.jsx';
import TrainingCertifications from '../components/TrainingCertifications.jsx';
import Footer from '../components/Footer.jsx';

export default function HomePage({ profile, navProfile = profile }) {
  const projects = catalog;

  return (
    <div className="page-transition-page">
      <Hero profile={navProfile} projectCount={projects.length} />

      {/* Section order mirrors SITE_NAV_ITEMS: Home (Hero) → About (incl.
          Education, then Skills) → Projects showcase → Training &
          Certifications → Contact → Footer. The auxiliary Resume download
          section is retained after Projects. */}
      <main id="main" tabIndex="-1" className="page-transition-content">
        <AboutSection />
        <SelectedWorkSection projects={projects} status="success" />
        <ResumeSection />
        <TrainingCertifications />
        <ContactSection profile={profile} />
      </main>

      <Footer profile={profile} />
    </div>
  );
}
