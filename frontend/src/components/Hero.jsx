import { useLayoutEffect, useRef, useState } from 'react';
import { useSectionNavigation } from '../useSectionNavigation.js';
import { safeUrl } from '../profile.js';
import { useOwnerDownload } from './OwnerDownloadProvider.jsx';
import { useGsapMediaReveal } from '../animations/useGsapMediaReveal.js';
import { useGsapSplitTextReveal } from '../animations/useGsapSplitTextReveal.js';
import { useNavbarEntrance } from '../animations/useNavbarEntrance.js';
import { usePageTransition } from '../usePageTransition.js';
import { PORTRAIT_SIZES } from '../utils/imageSources.js';
import ContactCard from './ContactCard.jsx';
import PortfolioNavbar from './PortfolioNavbar.jsx';
import ResponsiveImage from './ResponsiveImage.jsx';

export default function Hero({ profile, projectCount = 4 }) {
  const { transitionTo } = usePageTransition();
  const openOwnerDownload = useOwnerDownload();
  const [portraitFailed, setPortraitFailed] = useState(false);
  const heroRef = useRef(null);
  const { activeId, height, barRef } = useSectionNavigation();
  const navbarRef = useNavbarEntrance(activeId);

  const portraitUrl = safeUrl(profile.portrait);
  const hasPortrait = Boolean(portraitUrl && !portraitFailed);
  const resumeUrl = safeUrl(profile.resume);

  useGsapSplitTextReveal(heroRef, '.hero-original-heading h1');
  useGsapMediaReveal(heroRef, '.hero-original-portrait img', {
    enabled: hasPortrait,
  });

  return (
    <header
      id="home"
      ref={heroRef}
      tabIndex="-1"
      className="hero-original relative flex flex-col overflow-hidden text-white"
    >
      {/* Keep one navbar in the same viewport position through every section. */}
      <div className="shrink-0" style={{ height }} aria-hidden="true" />
      <PortfolioNavbar
        activeId={activeId}
        projectCount={projectCount}
        barRef={barRef}
        profile={profile}
        resumeUrl={resumeUrl}
        hasPortrait={hasPortrait}
        portraitUrl={portraitUrl}
        navbarRef={navbarRef}
      />

      <div aria-hidden="true" className="hero-original-watermark">AYUSH</div>
      <div className="hero-original-content page-transition-content">
        {hasPortrait && (
          <div className="hero-original-portrait animate-media-reveal">
            <ResponsiveImage
              src={portraitUrl}
              alt="Portrait of Ayush Verma, Software Engineer"
              width={1254}
              height={1254}
              sizes={PORTRAIT_SIZES}
              loading="eager"
              decoding="async"
              fetchPriority="high"
              onError={() => setPortraitFailed(true)}
            />
          </div>
        )}
        <div className="hero-original-intro animate-hero-rise">
          <p className="hero-original-role">{profile.title}</p>
          <p className="hero-original-description">{profile.introduction}</p>
          <div className="hero-original-actions">
            <a
              href="/projects"
              className="hero-original-button"
              onClick={(event) => {
                event.preventDefault();
                transitionTo('/projects');
              }}
            >
              View Projects
            </a>
            {resumeUrl && (
              <button
                type="button"
                className="hero-original-button"
                aria-label="Download resume (owner password required)"
                onClick={(event) => openOwnerDownload(event.currentTarget)}
              >
                Download Resume
              </button>
            )}
          </div>
        </div>
        <div className="hero-original-heading animate-hero-rise">
          <h1>{profile.name.split(' ').map((name, index) => <span key={`${name}-${index}`}>{name}</span>)}</h1>
        </div>
        <ContactCard
          portraitUrl={portraitUrl}
          hasPortrait={hasPortrait}
          name={profile.name}
          className="hero-original-contact--floating"
        />
      </div>
    </header>
  );
}
