import SiteLogo from '../components/SiteLogo.jsx';

const PRIMARY_ACTION =
  'inline-flex min-h-11 items-center justify-center rounded-full bg-burnt px-5 py-2.5 text-xs font-semibold tracking-[0.12em] uppercase text-white transition-colors duration-150 hover:bg-burnt-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-burnt focus-visible:ring-offset-2 focus-visible:ring-offset-paper';
const SECONDARY_ACTION =
  'inline-flex min-h-11 items-center justify-center rounded-full border border-ink bg-transparent px-5 py-2.5 text-xs font-semibold tracking-[0.12em] uppercase text-ink transition-colors duration-150 hover:bg-ink hover:text-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-burnt focus-visible:ring-offset-2 focus-visible:ring-offset-paper';

export default function NotFoundPage({ profile = {} }) {
  const name = profile.name || 'Ayush Verma';
  const year = new Date().getFullYear();

  return (
    <div className="page-transition-page flex min-h-dvh flex-col bg-paper text-ink">
      <header className="bg-gradient-to-br from-burnt-deep via-burnt to-[#c8461b] text-white">
        <div className="mx-auto flex w-full max-w-[1400px] items-center justify-between gap-4 px-5 py-4 sm:px-8 lg:px-12">
          <a
            href="/"
            aria-label={`${name}, home`}
            className="inline-flex w-fit shrink-0 items-center rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-4 focus-visible:ring-offset-burnt"
          >
            <SiteLogo />
          </a>
          <a
            href="/projects"
            className="inline-flex min-h-10 items-center rounded-full border border-white/30 bg-white/10 px-4 text-[11px] font-semibold tracking-[0.12em] uppercase text-white transition-colors duration-150 hover:bg-white hover:text-burnt focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-burnt"
          >
            View Projects
          </a>
        </div>
      </header>

      <main
        id="main"
        tabIndex="-1"
        className="page-transition-content flex flex-1 items-center px-5 py-20 sm:px-8 lg:px-12 lg:py-28"
      >
        <div className="mx-auto w-full max-w-[1400px] border-t border-hairline pt-8">
          <p className="text-xs font-semibold tracking-[0.18em] uppercase text-ink-muted">Error 404</p>
          <h1 className="mt-4 max-w-4xl font-display text-4xl leading-[1.02] font-semibold tracking-[-0.03em] text-ink sm:text-5xl lg:text-6xl">
            Page not found.
          </h1>
          <p className="mt-5 max-w-xl text-sm leading-relaxed text-ink-muted sm:text-base">
            The page you requested does not exist or may have moved. Return home to explore my
            projects, technical skills, training, certifications, and contact details.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a href="/" className={PRIMARY_ACTION}>
              Back to Home
            </a>
            <a href="/projects" className={SECONDARY_ACTION}>
              Explore Projects
            </a>
          </div>
        </div>
      </main>

      <footer className="border-t border-hairline px-5 py-6 text-xs font-medium tracking-[0.04em] text-ink-muted sm:px-8 sm:text-sm lg:px-12">
        <div className="mx-auto w-full max-w-[1400px]">
          © {year} {name}. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
