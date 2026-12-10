import { useLocation } from 'react-router-dom';
import { usePageTransition } from '../usePageTransition.js';
import { ArrowUpRightIcon } from './Icons.jsx';
import { footerHref, handleFooterNavigate } from './FooterNavigation.jsx';

const SMALL_HEADING = 'HAVE SOMETHING IN MIND?';
const MAIN_HEADING = "LET'S BUILD SOMETHING GREAT.";
const DESCRIPTION =
  'Open to opportunities, meaningful collaborations, and interesting engineering challenges.';

export default function FooterCTA() {
  const location = useLocation();
  const { transitionTo } = usePageTransition();
  const isProjectsPage = location.pathname === '/projects';
  const contactHref = footerHref('#contact', isProjectsPage);

  return (
    <section
      data-footer-cta
      aria-labelledby="footer-cta-heading"
      className="grid w-full max-w-none grid-cols-1 items-center gap-4 pt-4 pb-3 md:grid-cols-2 md:gap-8 lg:grid-cols-12 lg:gap-x-12 lg:gap-y-4 lg:pt-4 lg:pb-4"
    >
      <div className="min-w-0 md:col-span-1 lg:col-span-9">
        <p
          data-footer-eyebrow
          className="text-[11px] font-semibold tracking-[0.24em] uppercase text-burnt-deep sm:text-xs"
        >
          {SMALL_HEADING}
        </p>
        <h2
          id="footer-cta-heading"
          data-footer-heading
          className="mt-2 max-w-full break-words font-display text-[clamp(2.25rem,9.5vw,6rem)] leading-[0.95] font-bold tracking-[-0.045em] text-ink lg:text-[clamp(3rem,6vw,6rem)]"
        >
          {MAIN_HEADING}
        </h2>
      </div>

      <div className="min-w-0 md:col-span-1 lg:col-span-3">
        <p
          data-footer-description
          className="w-full max-w-none text-base leading-relaxed text-ink-muted sm:text-lg"
        >
          {DESCRIPTION}
        </p>

        <a
          href={contactHref}
          data-footer-cta-link
          className="group mt-2 inline-flex min-h-12 max-w-full items-center gap-4 rounded-full bg-ink px-6 py-3.5 text-xs font-semibold tracking-[0.14em] text-paper uppercase transition-colors duration-300 hover:bg-burnt-deep hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-burnt focus-visible:ring-offset-4 focus-visible:ring-offset-paper sm:text-sm"
          onClick={(event) =>
            handleFooterNavigate(event, contactHref, { isProjectsPage, transitionTo })
          }
        >
          <span>Get in Touch</span>
          <span
            aria-hidden="true"
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-paper-alt text-ink transition-colors duration-300 group-hover:bg-white group-hover:text-burnt-deep"
          >
            <span data-footer-cta-arrow className="inline-flex">
              <ArrowUpRightIcon size={15} />
            </span>
          </span>
        </a>
      </div>
    </section>
  );
}
