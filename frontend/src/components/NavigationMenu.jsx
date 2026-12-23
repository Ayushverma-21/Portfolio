import { useEffect, useRef } from 'react';
import { contactLinks } from '../contact.js';
import { EDUCATION } from '../education.js';
import { useOwnerDownload } from './OwnerDownloadProvider.jsx';
import { createWhatsAppUrl } from '../utils/whatsapp.js';
import { useNavigationMenuAnimation } from '../animations/useNavigationMenuAnimation.js';
import SiteLogo from './SiteLogo.jsx';
import { footerSocialLinks } from './FooterSocialLinks.jsx';
import {
  ArrowUpRightIcon,
  AtSignIcon,
  BriefcaseIcon,
  CloseIcon,
  DownloadIcon,
  GraduationCapIcon,
  MaterialIcon,
  PhoneIcon,
  WhatsAppIcon,
} from './Icons.jsx';

const MENU_DESCRIPTION =
  'Building reliable software, scalable backend systems, and meaningful digital experiences.';

const SOCIAL_BUTTON_CLASS =
  'inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-white/80 transition-[color,background-color,border-color] duration-150 hover:border-burnt-bright hover:bg-burnt-bright hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-burnt-bright focus-visible:ring-offset-2 focus-visible:ring-offset-charcoal';

/**
 * Compact floating navigation panel. Presentation only: open state, routing
 * behaviour, and focus restoration stay with PortfolioNavbar; bespoke
 * enter/exit motion lives in useNavigationMenuAnimation.
 */
export default function NavigationMenu({ open, navItems, profile, resumeUrl, onClose, onNavigate, onExited }) {
  const restoreFocusRef = useRef(false);
  const closeButtonRef = useRef(null);
  const openOwnerDownload = useOwnerDownload();
  const { mounted, backdropRef, panelRef } = useNavigationMenuAnimation({
    open,
    restoreFocusRef,
    onExited,
  });

  // Move focus into the dialog on open, trap Tab while mounted, and close on Escape.
  useEffect(() => {
    if (!mounted) return undefined;
    closeButtonRef.current?.focus({ preventScroll: true });

    const onKey = (event) => {
      // The owner-password dialog can open above this drawer; let it own keys while visible.
      if (event.target instanceof Element && event.target.closest('[data-owner-download-dialog]')) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        restoreFocusRef.current = true;
        onClose();
        return;
      }
      if (event.key !== 'Tab' || !panelRef.current) return;
      const focusable = [...panelRef.current.querySelectorAll('a[href], button')];
      const first = focusable[0];
      const last = focusable.at(-1);
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mounted, onClose, panelRef]);

  // Lock background scrolling for as long as the panel is mounted.
  useEffect(() => {
    if (!mounted) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mounted]);

  if (!mounted) return null;

  const requestClose = () => {
    restoreFocusRef.current = true;
    onClose();
  };

  const { emailLinks, phone: phoneNumber, phoneHref } = contactLinks(profile);
  const socialLinks = footerSocialLinks(profile);
  const whatsappUrl = createWhatsAppUrl();
  const primaryEmail = emailLinks[0];
  const graduation = EDUCATION[0];
  const cgpa = graduation?.score?.replace(/\s*\/\s*10$/, '') ?? '';

  return (
    <div id="hero-menu-drawer" className="fixed inset-0 z-50 text-white">
      <div
        ref={backdropRef}
        aria-hidden="true"
        onClick={requestClose}
        className="absolute inset-0 bg-charcoal/60 backdrop-blur-sm"
      />
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-3 sm:p-6">
        <div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          className="menu-panel-scroll pointer-events-auto relative max-h-[calc(100dvh-1.5rem)] w-full max-w-[1150px] overflow-y-auto rounded-2xl border border-white/10 bg-charcoal p-4 shadow-[0_24px_80px_rgba(0,0,0,0.55)] sm:max-h-[calc(100dvh-3rem)] sm:p-7"
        >
          <div data-menu-reveal className="flex items-center justify-between gap-4 border-b border-white/10 pb-3">
            <SiteLogo loading="lazy" />
            <button
              ref={closeButtonRef}
              type="button"
              aria-label="Close navigation menu"
              onClick={requestClose}
              className="group inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.04] px-3.5 text-[11px] font-semibold tracking-[0.14em] text-white uppercase transition-[color,background-color,border-color] duration-150 hover:border-burnt-bright hover:bg-burnt-bright/10 hover:text-burnt-bright focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-burnt-bright focus-visible:ring-offset-2 focus-visible:ring-offset-charcoal"
            >
              Close
              <CloseIcon size={15} className="transition-transform duration-150 group-hover:rotate-90" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-7 pt-5 md:grid-cols-12 md:gap-10">
            <nav aria-label="Site navigation" className="md:col-span-7 md:self-center">
              <ul className="flex flex-col gap-0.5">
                {navItems.map((item) => (
                  <li key={item.label}>
                    <a
                      data-menu-link
                      href={item.href}
                      aria-current={item.active && open ? 'location' : undefined}
                      onClick={(event) => {
                        restoreFocusRef.current = false;
                        onNavigate(event, item);
                      }}
                      className={`group relative flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 transition-[background-color,color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-burnt-bright focus-visible:ring-offset-2 focus-visible:ring-offset-charcoal sm:gap-4 sm:px-4 ${
                        item.active ? 'text-burnt-bright' : 'text-white hover:bg-burnt-bright/10'
                      }`}
                    >
                      <span className="inline-flex min-w-0 items-center gap-3 transition-transform duration-150 group-hover:translate-x-1 sm:gap-4">
                        <MaterialIcon
                          name={item.icon}
                          size={19}
                          className={`shrink-0 transition-colors duration-150 ${
                            item.active ? 'text-burnt-bright' : 'text-white/40 group-hover:text-burnt-bright'
                          }`}
                        />
                        <span className="relative inline-flex min-w-0 items-center gap-2.5 font-display text-[clamp(1.35rem,2.2vw,1.75rem)] leading-tight font-semibold tracking-[-0.01em] uppercase">
                          <span className="min-w-0">{item.label}</span>
                          <span
                            aria-hidden="true"
                            className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-burnt-bright transition-transform duration-150 group-hover:scale-x-100"
                          />
                          {item.badge && (
                            <span
                              className={`inline-flex min-w-5 shrink-0 items-center justify-center rounded-full px-1.5 py-0.5 font-sans text-[10px] font-semibold tracking-normal normal-case ${
                                item.active ? 'bg-burnt-bright/15 text-burnt-bright' : 'bg-white/10 text-white/60'
                              }`}
                            >
                              {item.badge}
                            </span>
                          )}
                        </span>
                      </span>
                      <ArrowUpRightIcon
                        size={18}
                        className={`ml-auto shrink-0 transition-[transform,color] duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 ${
                          item.active ? 'text-burnt-bright' : 'text-white/35 group-hover:text-burnt-bright'
                        }`}
                      />
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <aside className="border-t border-white/10 pt-5 md:col-span-5 md:border-t-0 md:border-l md:pt-0 md:pl-8">
              <div data-menu-reveal>
                <p className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11px] font-semibold tracking-[0.1em] text-white/75 uppercase">
                  <span aria-hidden="true" className="menu-status-dot h-2 w-2 shrink-0 rounded-full bg-green-400" />
                  Open to Opportunities
                </p>
              </div>

              <div data-menu-reveal className="mt-5 hidden md:block">
                <p className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] uppercase text-white/40">
                  <BriefcaseIcon size={13} />
                  Role
                </p>
                <p className="mt-1.5 font-display text-xl font-semibold text-white">
                  {profile.title}
                </p>
                <p className="mt-2 hidden text-sm leading-relaxed text-white/60 md:block">
                  {MENU_DESCRIPTION}
                </p>
              </div>

              {graduation && (
                <div data-menu-reveal className="mt-5 hidden md:block">
                  <p className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] uppercase text-white/40">
                    <GraduationCapIcon size={14} />
                    Education
                  </p>
                  <p className="mt-1.5 text-sm font-medium text-white">
                    B.Tech in Computer Science &amp; Engineering
                  </p>
                  <p className="mt-0.5 text-sm text-white/60">
                    {graduation.institute}, Kanpur
                  </p>
                  {cgpa && (
                    <p className="mt-0.5 text-sm text-white/60">
                      {cgpa} CGPA
                    </p>
                  )}
                </div>
              )}

              <div data-menu-reveal className="mt-5">
                <p className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] uppercase text-white/40">
                  <AtSignIcon size={13} />
                  Connect
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {socialLinks.map(({ id, ariaLabel, label, href, Icon, external }) => (
                    <a
                      key={id}
                      href={href}
                      aria-label={ariaLabel || label}
                      title={ariaLabel || label}
                      target={external ? '_blank' : undefined}
                      rel={external ? 'noopener noreferrer' : undefined}
                      className={SOCIAL_BUTTON_CLASS}
                    >
                      <Icon size={16} />
                    </a>
                  ))}
                  {whatsappUrl && (
                    <a
                      href={whatsappUrl}
                      aria-label="Connect on WhatsApp"
                      title="Connect on WhatsApp"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={SOCIAL_BUTTON_CLASS}
                    >
                      <WhatsAppIcon size={16} />
                    </a>
                  )}
                  {phoneHref && (
                    <a
                      href={phoneHref}
                      aria-label={`Call ${phoneNumber}`}
                      title={`Call ${phoneNumber}`}
                      className={SOCIAL_BUTTON_CLASS}
                    >
                      <PhoneIcon size={16} />
                    </a>
                  )}
                </div>
                {(phoneHref || primaryEmail) && (
                  <div className="mt-3 hidden flex-col gap-1 text-xs text-white/55 sm:flex">
                    {phoneHref && (
                      <a href={phoneHref} className="w-fit max-w-full break-all transition-colors hover:text-burnt-bright">
                        {phoneNumber}
                      </a>
                    )}
                    {primaryEmail && (
                      <a href={primaryEmail.href} className="w-fit max-w-full break-all transition-colors hover:text-burnt-bright">
                        {primaryEmail.address}
                      </a>
                    )}
                  </div>
                )}
              </div>

              {resumeUrl && (
                <div data-menu-reveal className="mt-6">
                  <button
                    type="button"
                    onClick={(event) => openOwnerDownload(event.currentTarget)}
                    aria-label="Download resume (owner password required)"
                    className="inline-flex h-10 items-center gap-2 rounded-full bg-white px-4 text-[11px] font-semibold tracking-[0.12em] text-charcoal uppercase transition-[background-color,color] duration-150 hover:bg-burnt-bright hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-burnt-bright focus-visible:ring-offset-2 focus-visible:ring-offset-charcoal"
                  >
                    <DownloadIcon size={15} />
                    Download Resume
                  </button>
                </div>
              )}
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}
