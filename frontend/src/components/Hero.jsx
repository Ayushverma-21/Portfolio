import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useSectionNavigation } from '../useSectionNavigation.js';
import { safeUrl } from '../profile.js';
import { contactLinks } from '../contact.js';
import { RESUME_DOWNLOAD_NAME } from '../resumeApi.js';
import { useGsapMediaReveal } from '../animations/useGsapMediaReveal.js';
import { useGsapSplitTextReveal } from '../animations/useGsapSplitTextReveal.js';
import OptionalLink from './OptionalLink.jsx';
import {
  ArrowDownIcon,
  ArrowUpRightIcon,
  AtSignIcon,
  BriefcaseIcon,
  CloseIcon,
  FileTextIcon,
  GraduationCapIcon,
  MailIcon,
  MaterialIcon,
  MenuIcon,
  PhoneIcon,
  PlusIcon,
} from './Icons.jsx';

function ContactCard({ portraitUrl, hasPortrait, name, className = '', onClick }) {
  return (
    <a href="#contact" onClick={onClick} className={`hero-original-contact ${className}`.trim()}>
      {hasPortrait && <img src={portraitUrl} alt="" width="48" height="48" />}
      <span>
        <span className="hero-original-contact-label">Let’s talk</span>
        <strong>{name}</strong>
        <span>Java &amp; Full Stack</span>
      </span>
      <MailIcon size={22} />
    </a>
  );
}

function NavigationBar({ activeId, projectCount, navItems, resumeUrl, menuOpen, setMenuOpen, toggleRef, barRef, enabled }) {
  const desktopNavRef = useRef(null);
  const [underline, setUnderline] = useState({ left: 0, width: 0 });
  useLayoutEffect(() => {
    const nav = desktopNavRef.current;
    const measure = () => {
      const link = nav.querySelector(`a[href="#${activeId}"]`);
      if (!link || !nav.getClientRects().length) return;
      // Offset geometry is unaffected by the navbar's entrance transform.
      setUnderline({ left: link.offsetLeft + 8, width: Math.max(0, link.offsetWidth - 16) });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(nav);
    nav.querySelectorAll('a').forEach(link => observer.observe(link));
    return () => observer.disconnect();
  }, [activeId, projectCount]);

  return (
      <div ref={barRef} className="relative z-30 mx-auto grid w-full max-w-[1400px] grid-cols-[1fr_auto] items-center gap-4 px-5 pt-3 pb-3 sm:px-8 lg:grid-cols-[1fr_auto_1fr] lg:px-12 lg:pt-5">
        <a
          href="#home"
          aria-label="Ayush Verma, home"
          className="inline-flex w-fit shrink-0 items-center rounded-sm transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-4 focus-visible:ring-offset-burnt"
        >
          <img
            src="/logo.png"
            alt="Ayush Verma"
            width="1624"
            height="272"
            draggable="false"
            className="h-7 w-auto max-w-[152px] object-contain object-left drop-shadow-[0_2px_10px_rgba(0,0,0,0.3)] sm:h-8 sm:max-w-[176px] lg:h-9 lg:max-w-[204px]"
          />
        </a>

        <nav
          ref={desktopNavRef}
          aria-label="Main navigation"
          className="relative hidden items-center gap-1 justify-self-center rounded-full border border-white/20 bg-gradient-to-b from-white/15 to-white/[0.06] p-1.5 shadow-[0_10px_40px_-8px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.18)] backdrop-blur-xl lg:flex"
        >
          <span
            aria-hidden="true"
            className="nav-underline"
            style={{
              width: underline.width,
              transform: `translateX(${underline.left}px)`,
            }}
          />
          {navItems.map((item) => (
            <a
              key={item.label}
              href={item.href}
              aria-label={item.label}
              aria-current={item.active && enabled && !menuOpen ? 'location' : undefined}
              title={item.label}
              className={`group inline-flex items-center gap-2 rounded-full px-3 py-2.5 text-[10px] font-semibold tracking-[0.08em] uppercase leading-none transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-burnt lg:px-2.5 lg:py-2 xl:px-3.5 xl:text-[11px] ${
                item.active
                  ? 'text-white'
                  : 'text-white/75 hover:bg-white/10 hover:text-white'
              }`}
            >
              <MaterialIcon
                name={item.icon}
                size={15}
                className={
                  item.active
                    ? 'text-white'
                    : 'text-white/50 transition-colors group-hover:text-white'
                }
              />
              <span className="hidden lg:inline">{item.label}</span>
              {item.badge && (
                <span
                  className={`hidden min-w-5 items-center justify-center rounded-full px-1 py-0.5 text-[9px] tracking-normal lg:inline-flex ${
                    item.active
                      ? 'bg-white/15 text-white'
                      : 'bg-white/10 text-white/60 transition-colors group-hover:bg-white/15 group-hover:text-white'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </a>
          ))}
          {resumeUrl && (
            <OptionalLink
              href={resumeUrl}
              className="ml-1 hidden w-fit items-center gap-1.5 rounded-full bg-charcoal px-3.5 py-2 text-[11px] font-semibold tracking-[0.08em] text-white uppercase shadow-sm transition hover:bg-charcoal-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-burnt xl:inline-flex"
            >
              <FileTextIcon size={14} />
              Résumé
            </OptionalLink>
          )}
        </nav>

        <div className="flex items-center justify-self-end">
          <button
            ref={toggleRef}
            type="button"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="hero-menu-drawer"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="group inline-flex h-10 w-10 items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 text-white shadow-[0_4px_20px_-4px_rgba(0,0,0,0.25)] backdrop-blur-md transition-all duration-200 hover:border-white hover:bg-white hover:text-burnt focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-burnt sm:h-11 sm:w-auto sm:px-4"
          >
            <span className="hidden text-[11px] font-semibold tracking-[0.14em] uppercase sm:inline">
              {menuOpen ? 'Close' : 'Menu'}
            </span>
            {menuOpen ? <CloseIcon size={18} /> : <MenuIcon size={19} />}
          </button>
        </div>
      </div>
  );
}

export default function Hero({ profile, featuredProject, projectCount = 4 }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [portraitFailed, setPortraitFailed] = useState(false);
  const [previewFailed, setPreviewFailed] = useState(false);
  const toggleRef = useRef(null);
  const drawerRef = useRef(null);
  const heroRef = useRef(null);
  const { activeId, height, barRef } = useSectionNavigation();
  const navbarRef = useRef(null);
  const entranceRef = useRef(null);
  const previousSection = useRef(activeId);

  useLayoutEffect(() => {
    const leavingHome = previousSection.current === 'home' && activeId !== 'home';
    previousSection.current = activeId;
    if (activeId === 'home') {
      // Home is always fully visible and stationary, even after a quick reversal.
      entranceRef.current?.cancel();
      entranceRef.current = null;
      return;
    }
    if (leavingHome && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const running = entranceRef.current?.playState === 'running';
      const current = getComputedStyle(navbarRef.current);
      const start = running
        ? { opacity: current.opacity, transform: current.transform }
        : { opacity: 0, transform: 'translateY(-20px)' };
      entranceRef.current?.cancel();
      entranceRef.current = navbarRef.current.animate([
        start,
        { opacity: 1, transform: 'translateY(0)' },
      ], { duration: 1500, easing: 'ease-in-out' });
    }
    // Only leaving Home animates; other section changes only move the underline.
  }, [activeId]);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => { if (motion.matches) entranceRef.current?.finish(); };
    motion.addEventListener('change', onChange);
    return () => {
      motion.removeEventListener('change', onChange);
      entranceRef.current?.cancel();
    };
  }, []);

  const portraitUrl = safeUrl(profile.portrait);
  const hasPortrait = Boolean(portraitUrl && !portraitFailed);
  const resumeUrl = safeUrl(profile.resume);
  const previewUrl = featuredProject ? safeUrl(featuredProject.screenshot) : '';
  const hasPreview = Boolean(previewUrl && !previewFailed);
  const featuredHref = featuredProject
    ? safeUrl(featuredProject.liveUrl) ||
      safeUrl(featuredProject.sourceUrl) ||
      `#project-${featuredProject.id}`
    : '#work';

  useGsapSplitTextReveal(heroRef, '.hero-original-heading h1', {
    duration: 0.7,
    stagger: 0.055,
  });
  useGsapMediaReveal(heroRef, '.hero-original-portrait img', {
    enabled: hasPortrait,
    duration: 0.75,
    scale: 0.98,
    y: 8,
  });

  useEffect(() => {
    if (!menuOpen) return;
    const drawer = drawerRef.current;
    drawer.querySelector('button')?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        requestAnimationFrame(() => toggleRef.current?.focus());
      }
      if (event.key === 'Tab') {
        const links = [...drawer.querySelectorAll('a[href], button')];
        const first = links[0];
        const last = links.at(-1);
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [menuOpen]);

  const navItems = [
    { label: 'Home', href: '#home', icon: 'home' },
    { label: 'Projects', href: '#work', badge: String(projectCount).padStart(2, '0'), icon: 'work' },
    { label: 'About', href: '#about', icon: 'person' },
    { label: 'Resume', href: '#resume', icon: 'description' },
    { label: 'Contact', href: '#contact', icon: 'mail' },
  ].map(item => ({ ...item, active: item.href === `#${activeId}` }));

  const navProps = { activeId, projectCount, navItems, resumeUrl, menuOpen, setMenuOpen };

  const {
    emailLinks,
    phone: phoneNumber,
    phoneHref,
  } = contactLinks(profile);

  return (
    <header
      id="home"
      ref={heroRef}
      tabIndex="-1"
      className="hero-original relative flex flex-col overflow-hidden text-white"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && menuOpen) {
          setMenuOpen(false);
          requestAnimationFrame(() => toggleRef.current?.focus());
        }
      }}
    >
      {/* Keep one navbar in the same viewport position through every section. */}
      <div className="shrink-0" style={{ height }} aria-hidden="true" />
      <div ref={navbarRef} className="portfolio-navbar portfolio-navbar--fixed"
        inert={menuOpen} aria-hidden={menuOpen}>
        <NavigationBar {...navProps} barRef={barRef} toggleRef={toggleRef} enabled />
      </div>

      {/* Full-screen dark overlay drawer matching Dribbble 00:03-00:06 */}
      <div
        id="hero-menu-drawer"
        ref={drawerRef}
        inert={!menuOpen}
        aria-hidden={!menuOpen}
        role="dialog"
        aria-modal="true"
        aria-label="Site navigation"
        className={`fixed inset-0 z-50 flex flex-col overflow-hidden bg-charcoal/95 px-6 py-7 text-white backdrop-blur-md transition-all duration-300 sm:px-10 lg:px-14 ${
          menuOpen
            ? 'pointer-events-auto translate-y-0 opacity-100'
            : 'pointer-events-none -translate-y-4 opacity-0'
        }`}
      >
        <div className="mx-auto flex w-full max-w-[1400px] items-center justify-between border-b border-white/15 pb-5">
          <img
            src="/logo.png"
            alt="Ayush Verma"
            width="1624"
            height="272"
            draggable="false"
            className="h-7 w-auto max-w-[152px] object-contain object-left sm:h-8 sm:max-w-[176px]"
          />
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => {
              setMenuOpen(false);
              requestAnimationFrame(() => toggleRef.current?.focus());
            }}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 text-white transition hover:border-burnt-bright hover:bg-burnt-bright/10 hover:text-burnt-bright"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto grid min-h-full w-full max-w-[1400px] grid-cols-1 items-center gap-12 py-8 md:grid-cols-12">
          <div className="flex flex-col divide-y divide-white/10 md:col-span-7">
            {navItems.map((item) => (
              <a
                key={item.label}
                href={item.href}
                aria-current={item.active && menuOpen ? 'location' : undefined}
                onClick={() => {
                  setMenuOpen(false);
                  document.querySelector(item.href)?.focus({ preventScroll: true });
                }}
                className={`group flex items-center justify-between py-4 font-display text-4xl font-bold uppercase tracking-[-0.03em] transition hover:text-burnt-bright sm:text-5xl lg:text-6xl ${item.active ? 'text-burnt-bright' : 'text-white'}`}
              >
                <span className="inline-flex items-center gap-4">
                  <MaterialIcon
                    name={item.icon}
                    size={30}
                    className="text-white/35 transition group-hover:text-burnt-bright"
                  />
                  {item.label}
                </span>
                <ArrowUpRightIcon
                  size={24}
                  className="text-white/40 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-burnt-bright"
                />
              </a>
            ))}
            {resumeUrl && (
              <a
                href={resumeUrl}
                target={/^https?:\/\//i.test(resumeUrl) ? '_blank' : undefined}
                rel={/^https?:\/\//i.test(resumeUrl) ? 'noreferrer noopener' : undefined}
                onClick={() => setMenuOpen(false)}
                className="group flex items-center justify-between py-4 font-display text-4xl font-bold uppercase tracking-[-0.03em] text-white transition hover:text-burnt-bright sm:text-5xl lg:text-6xl"
              >
                <span className="inline-flex items-center gap-3">
                  <FileTextIcon size={26} className="text-white/55" />
                  Résumé
                </span>
                <ArrowUpRightIcon
                  size={24}
                  className="text-white/40 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-burnt-bright"
                />
              </a>
            )}
          </div>

          <div className="flex flex-col gap-6 border-t border-white/15 pt-6 md:col-span-4 md:col-start-9 md:border-t-0 md:border-l md:pt-0 md:pl-10">
            <div>
              <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.14em] uppercase text-white/50">
                <BriefcaseIcon size={13} />
                Role
              </p>
              <p className="mt-1.5 text-base font-medium text-white">
                SOFTWARE ENGINEER
              </p>
            </div>
            <div>
              <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.14em] uppercase text-white/50">
                <GraduationCapIcon size={14} />
                Education
              </p>
              <p className="mt-1.5 text-sm text-white/80">
                B.Tech CSE · 8.32 CGPA · Axis Institute, Kanpur
              </p>
            </div>
            {(phoneHref || emailLinks.length > 0) && (
              <div>
                <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.14em] uppercase text-white/50">
                  <AtSignIcon size={13} />
                  Connect
                </p>
                <div className="mt-2 flex flex-col gap-2 text-xs font-semibold tracking-[0.08em]">
                  {phoneHref && (
                    <a
                      href={phoneHref}
                      className="inline-flex items-center gap-2 text-white transition hover:text-burnt-bright"
                    >
                      <PhoneIcon size={13} />
                      {phoneNumber}
                    </a>
                  )}
                  {emailLinks.map(({ address, href }) => (
                    <a
                      key={href}
                      href={href}
                      className="inline-flex items-center gap-2 text-burnt-bright transition hover:text-white hover:underline"
                    >
                      <MailIcon size={13} />
                      {address}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
        </div>

        <div className="hero-original-drawer-contact mx-auto w-full max-w-[1400px] pt-6">
          <ContactCard
            portraitUrl={portraitUrl}
            hasPortrait={hasPortrait}
            name={profile.name}
            className="hero-original-contact--drawer"
            onClick={() => setMenuOpen(false)}
          />
        </div>
      </div>

      <div aria-hidden="true" className="hero-original-grid"><span /><span /><span /></div>
      <div aria-hidden="true" className="hero-original-watermark">AYUSH</div>
      <div className="hero-original-content">
        {hasPortrait && (
          <div className="hero-original-portrait animate-media-reveal">
            <img src={portraitUrl} alt="Portrait of Ayush Verma" width="1254" height="1254" fetchPriority="high" onError={() => setPortraitFailed(true)} />
          </div>
        )}
        <div className="hero-original-intro animate-hero-rise">
          <p className="hero-original-role">{profile.title}</p>
          <p className="hero-original-description">{profile.introduction}</p>
          <div className="hero-original-actions">
            <a href="#work" className="hero-original-button">View Projects</a>
            {resumeUrl && <a href={resumeUrl} download={RESUME_DOWNLOAD_NAME} className="hero-original-button">Download Resume</a>}
          </div>
        </div>
        <div className={`hero-original-aside animate-hero-rise${hasPreview ? '' : ' hero-original-aside--empty'}`}>
          {hasPreview ? (
            <a href={featuredHref} className="hero-original-preview">
              <img src={previewUrl} alt={`${featuredProject.title} preview`} onError={() => setPreviewFailed(true)} />
              <span>{featuredProject.title}</span>
            </a>
          ) : <span />}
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
