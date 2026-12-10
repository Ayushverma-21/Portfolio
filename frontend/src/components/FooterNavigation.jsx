import { useLocation } from 'react-router-dom';
import { SITE_NAV_ITEMS } from '../siteNavigation.js';
import { usePageTransition } from '../usePageTransition.js';

/** Mirror of the navbar's route rewriting for pages outside the homepage. */
export function footerHref(href, isProjectsPage = false) {
  if (!isProjectsPage) return href;
  if (href === '#home') return '/';
  if (href === '/projects') return '/projects';
  if (href.startsWith('#')) return `/${href}`;
  return href;
}

/** Shared click handling: GSAP page transitions + homepage section targets. */
export function handleFooterNavigate(
  event,
  href,
  { isProjectsPage = false, transitionTo } = {},
) {
  if (event.defaultPrevented || event.button !== 0) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  if (typeof transitionTo !== 'function') return;

  if (href === '/projects') {
    event.preventDefault();
    transitionTo('/projects');
    return;
  }
  if (href === '/') {
    event.preventDefault();
    transitionTo('/');
    return;
  }
  if (href === '#home' && isProjectsPage) {
    event.preventDefault();
    transitionTo('/');
    return;
  }
  if (isProjectsPage && href.startsWith('/#')) {
    event.preventDefault();
    transitionTo(href);
    return;
  }
  if (isProjectsPage && href.startsWith('#')) {
    event.preventDefault();
    transitionTo(`/${href}`);
    return;
  }
  // On the homepage, plain `#section` links keep native fragment scrolling.
}

function ChevronRightIcon({ size = 14 }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0"
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

export default function FooterNavigation() {
  const location = useLocation();
  const { transitionTo } = usePageTransition();
  const isProjectsPage = location.pathname === '/projects';

  return (
    <nav aria-labelledby="footer-navigation-title" data-footer-column data-footer-nav className="min-w-0">
      <div className="relative mb-3 w-fit pb-1">
        <h3
          id="footer-navigation-title"
          className="text-[11px] font-semibold tracking-[0.22em] uppercase text-ink-muted"
        >
          Navigation
        </h3>
        <span
          aria-hidden="true"
          data-footer-heading-underline
          className="absolute inset-x-0 -bottom-1 h-px origin-left bg-ink-muted"
        />
      </div>

      <ul className="grid w-full grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-2">
        {SITE_NAV_ITEMS.map((item) => {
          const href = footerHref(item.href, isProjectsPage);
          return (
            <li key={item.label} className="min-w-0">
              <a
                href={href}
                data-footer-link
                className="group relative flex min-h-10 w-full min-w-0 items-center gap-1.5 text-sm font-medium text-ink-muted transition-colors duration-300 hover:text-ink focus-visible:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-burnt focus-visible:ring-offset-4 focus-visible:ring-offset-paper"
                onClick={(event) =>
                  handleFooterNavigate(event, href, { isProjectsPage, transitionTo })
                }
              >
                <span aria-hidden="true" data-footer-chevron className="inline-flex text-ink-subtle transition-colors duration-300 group-hover:text-burnt">
                  <ChevronRightIcon />
                </span>
                <span className="min-w-0 break-words">{item.label}</span>
                <span
                  aria-hidden="true"
                  data-footer-underline
                  className="pointer-events-none absolute inset-x-0 -bottom-1 h-px origin-left bg-current"
                />
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
