import { useLayoutEffect, useRef, useState } from 'react';
import { SITE_NAV_ITEMS } from '../siteNavigation.js';
import { usePageTransition } from '../usePageTransition.js';
import { scrollToTarget } from '../animations/scrollToTarget.js';
import NavigationMenu from './NavigationMenu.jsx';
import SiteLogo from './SiteLogo.jsx';
import {
  CloseIcon,
  MaterialIcon,
  MenuIcon,
} from './Icons.jsx';

function NavigationBar({
  activeHref,
  activeId,
  projectCount,
  navItems,
  resumeUrl,
  menuOpen,
  setMenuOpen,
  toggleRef,
  barRef,
  enabled,
  onNavigate,
}) {
  const desktopNavRef = useRef(null);
  const [underline, setUnderline] = useState({ left: 0, width: 0 });
  useLayoutEffect(() => {
    const nav = desktopNavRef.current;
    const measure = () => {
      const link = nav.querySelector(`a[href="${activeHref}"]`);
      if (!link || !nav.getClientRects().length) return;
      // Offset geometry is unaffected by the navbar's entrance transform.
      setUnderline({ left: link.offsetLeft + 8, width: Math.max(0, link.offsetWidth - 16) });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(nav);
    nav.querySelectorAll('a').forEach(link => observer.observe(link));
    return () => observer.disconnect();
  }, [activeHref, activeId, projectCount]);

  return (
      <div ref={barRef} className="relative z-30 mx-auto grid w-full max-w-[1400px] grid-cols-[1fr_auto] items-center gap-4 px-5 pt-3 pb-3 sm:px-8 lg:grid-cols-[1fr_auto_1fr] lg:px-12 lg:pt-5">
        <a
          href={activeId === 'projects' ? '/' : '#home'}
          aria-label="Ayush Verma, home"
          className="inline-flex w-fit shrink-0 items-center rounded-sm transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-4 focus-visible:ring-offset-burnt"
          onClick={(event) => onNavigate(event, { label: 'Home', href: activeId === 'projects' ? '/' : '#home' })}
        >
          <SiteLogo className="drop-shadow-[0_2px_10px_rgba(0,0,0,0.3)]" />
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
              onClick={(event) => onNavigate(event, item)}
              className={`group inline-flex items-center gap-2 rounded-full px-3 py-2.5 text-[10px] font-semibold tracking-[0.08em] uppercase leading-none transition-all duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-burnt lg:px-2.5 lg:py-2 xl:px-3.5 xl:text-[11px] ${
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
        </nav>

        <div className="flex items-center justify-self-end">
          <button
            ref={toggleRef}
            type="button"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="hero-menu-drawer"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="group inline-flex h-10 w-10 items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 text-white shadow-[0_4px_20px_-4px_rgba(0,0,0,0.25)] backdrop-blur-md transition-all duration-150 hover:border-white hover:bg-white hover:text-burnt focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-burnt sm:h-11 sm:w-auto sm:px-4"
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

export default function PortfolioNavbar({
  activeId,
  projectCount,
  barRef,
  profile,
  resumeUrl,
  hasPortrait,
  portraitUrl,
  navbarRef,
  isProjectsPage = false,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const toggleRef = useRef(null);
  const { transitionTo } = usePageTransition();
  const currentActiveId = isProjectsPage ? 'projects' : activeId;
  const baseNavItems = SITE_NAV_ITEMS;

  const renderedNavItems = baseNavItems.map((item) => {
    let href = item.href;
    if (isProjectsPage) {
      if (href === '#home') href = '/';
      else if (href === '/projects') href = '/projects';
      else if (href.startsWith('#')) href = `/${href}`;
    }

    let active;
    if (item.label === 'Projects') active = isProjectsPage || activeId === 'work' || activeId === 'projects';
    else if (item.label === 'Home') active = !isProjectsPage && activeId === 'home';
    else active = !isProjectsPage && href === `#${activeId}`;

    const badge = item.label === 'Projects' ? String(projectCount).padStart(2, '0') : undefined;

    return { ...item, href, active, badge };
  });

  const activeHref = renderedNavItems.find(item => item.active)?.href
    || (currentActiveId === 'home' ? '#home' : `#${currentActiveId}`);

  function onMenuExited(restoreFocus) {
    if (!restoreFocus) return;
    // Wait a frame so the panel has unmounted before returning focus.
    requestAnimationFrame(() => toggleRef.current?.focus({ preventScroll: true }));
  }

  function onNavigate(event, item) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    setMenuOpen(false);

    if (item.href === '/projects') {
      event.preventDefault();
      transitionTo('/projects');
      return;
    }
    if (item.href === '/') {
      event.preventDefault();
      transitionTo('/');
      return;
    }
    if (isProjectsPage && item.href.startsWith('/#')) {
      event.preventDefault();
      transitionTo(item.href);
      return;
    }
    if (item.href.startsWith('#')) {
      scrollToSection(event, item.href);
    }
  }

  // Same-page sections scroll via GSAP capped at 300ms (instant when reduced
  // motion is preferred); the fragment still updates so deep links/Back work
  // and the scroll-spy tracks the tween via scroll events.
  function scrollToSection(event, href, { focusTarget = false } = {}) {
    const target = document.querySelector(href);
    if (!target) return;
    event.preventDefault();
    if (window.location.hash !== href) window.history.pushState(null, '', href);
    if (focusTarget) target.focus({ preventScroll: true });
    scrollToTarget(target);
  }

  function onDrawerNavigate(event, item) {
    setMenuOpen(false);
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    if (item.href === '/projects' || item.href === '/' || item.href.startsWith('/#')) {
      event.preventDefault();
      transitionTo(item.href);
      return;
    }
    if (item.href.startsWith('#')) {
      scrollToSection(event, item.href, { focusTarget: true });
      return;
    }
    event.preventDefault();
    transitionTo(item.href);
  }

  return (
    <>
      <div
        ref={navbarRef}
        className="portfolio-navbar portfolio-navbar--fixed"
        inert={menuOpen}
        aria-hidden={menuOpen}
      >
        <NavigationBar
          activeId={currentActiveId}
          activeHref={activeHref}
          projectCount={projectCount}
          navItems={renderedNavItems}
          resumeUrl={resumeUrl}
          menuOpen={menuOpen}
          setMenuOpen={setMenuOpen}
          toggleRef={toggleRef}
          barRef={barRef}
          enabled
          onNavigate={onNavigate}
        />
      </div>

      <NavigationMenu
        open={menuOpen}
        navItems={renderedNavItems}
        profile={profile}
        resumeUrl={resumeUrl}
        onClose={() => setMenuOpen(false)}
        onNavigate={onDrawerNavigate}
        onExited={onMenuExited}
      />
    </>
  );}
