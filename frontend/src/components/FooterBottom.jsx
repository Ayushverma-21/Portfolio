import BackToTop from './BackToTop.jsx';

export default function FooterBottom({ name = 'Ayush Verma' }) {
  const year = new Date().getFullYear();

  return (
    <div className="relative z-10 w-full" data-footer-bottom>
      <div aria-hidden="true" data-footer-divider className="h-px w-full origin-left bg-hairline" />

      <div className="flex flex-col gap-3 pt-4 md:flex-row md:items-center md:justify-between md:gap-4 md:pt-5">
        <p className="text-xs font-medium tracking-[0.04em] text-ink-muted sm:text-sm md:text-left">
          © {year} {name}. All rights reserved.
        </p>
        <p className="text-xs font-medium tracking-[0.06em] text-ink-muted sm:text-sm">
          Designed with purpose. Built with code.
        </p>
        <BackToTop />
      </div>
    </div>
  );
}
