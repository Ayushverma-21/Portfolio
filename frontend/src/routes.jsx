import { createLazyPage } from './utils/lazyRoute.jsx';

export const HomePage = createLazyPage(() => import('./pages/HomePage.jsx'));
export const ProjectsPage = createLazyPage(() => import('./pages/ProjectsPage.jsx'));

function normalizedPath(pathname = '/') {
  const clean = String(pathname).replace(/\/+$/, '');
  return clean || '/';
}

/** Client entry helper: preload the page needed for the current URL. */
export function preloadRouteForPath(pathname = '/') {
  return normalizedPath(pathname) === '/projects' ? ProjectsPage.preload() : HomePage.preload();
}

/** Build-time helper: resolve every route chunk before synchronous SSR render. */
export function preloadAllRoutes() {
  return Promise.all([HomePage.preload(), ProjectsPage.preload()]);
}
