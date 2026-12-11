import { useRef } from 'react';
import { profile as defaultProfile } from '../profile.js';
import { useFooterAnimation } from '../animations/useFooterAnimation.js';
import { useCursorSpotlight } from '../animations/useCursorSpotlight.js';
import FooterBottom from './FooterBottom.jsx';
import FooterBranding from './FooterBranding.jsx';
import FooterConnect from './FooterConnect.jsx';
import FooterNavigation from './FooterNavigation.jsx';
import FooterWatermark from './FooterWatermark.jsx';

export default function Footer({ profile = defaultProfile } = {}) {
  const footerRef = useRef(null);
  useFooterAnimation(footerRef);
  useCursorSpotlight(footerRef);

  const name = profile?.name || 'Ayush Verma';

  return (
    <footer
      ref={footerRef}
      className="page-transition-content relative isolate w-full max-w-none overflow-x-clip bg-paper px-5 pt-6 pb-4 text-ink sm:px-8 lg:px-10 lg:pt-8 lg:pb-5"
    >
      <div className="relative z-10 w-full max-w-none">
        <div aria-hidden="true" data-footer-divider className="h-px w-full origin-left bg-hairline" />

        <div
          data-footer-columns
          className="grid w-full max-w-none grid-cols-1 items-start gap-5 py-5 md:grid-cols-2 md:gap-6 md:py-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-8 lg:py-7"
        >
          <FooterBranding profile={profile} />
          <FooterNavigation />
          <FooterConnect profile={profile} />
        </div>

        <FooterBottom name={name} />
      </div>

      <FooterWatermark text={name.toUpperCase()} />

      {/* Page-end progress line: fills as the footer reaches the bottom of the viewport. */}
      <div
        aria-hidden="true"
        data-footer-end-line
        className="absolute inset-x-0 bottom-0 h-[3px] origin-left bg-gradient-to-r from-burnt-deep via-burnt to-burnt-bright opacity-70"
      />
    </footer>
  );
}
