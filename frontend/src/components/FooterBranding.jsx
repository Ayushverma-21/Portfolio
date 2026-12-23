import SiteLogo from './SiteLogo.jsx';

export const FOOTER_PROFESSIONAL_DESCRIPTION =
  'Computer Science & Engineering graduate passionate about building scalable backend systems, responsive interfaces, and meaningful full-stack applications.';

export const FOOTER_AVAILABILITY = 'Based in India • Open to Opportunities';

export default function FooterBranding({ profile = {} }) {
  const name = profile.name || 'Ayush Verma';

  return (
    <div data-footer-column data-footer-identity className="flex min-w-0 flex-col items-start">
      <SiteLogo src="/logo-ink.png" loading="lazy" />

      <p className="mt-3 font-display text-xl leading-tight font-bold tracking-[-0.03em] text-ink sm:text-2xl">
        {name}
      </p>
      <p className="mt-1 text-xs font-semibold tracking-[0.04em] text-ink-muted">
        Software Engineer &amp; Developer
      </p>

      <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-muted">
        {FOOTER_PROFESSIONAL_DESCRIPTION}
      </p>

      <div className="mt-3 inline-flex max-w-full items-center gap-2 rounded-full border border-hairline bg-paper-alt px-3 py-1.5 text-[11px] font-semibold tracking-[0.04em] text-ink-muted">
        <span
          aria-hidden="true"
          data-footer-availability-dot
          className="h-2 w-2 shrink-0 rounded-full bg-emerald-500 shadow-[0_0_0_3px_rgba(16,185,129,0.14)]"
        />
        <span className="min-w-0 break-words">{FOOTER_AVAILABILITY}</span>
      </div>
    </div>
  );
}
