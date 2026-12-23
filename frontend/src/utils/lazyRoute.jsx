import { Suspense, lazy, useEffect, useState } from 'react';

/**
 * Route page split that can be preloaded before hydration/prerender.
 * Once preloaded, the first render uses the real component synchronously so
 * server HTML and hydrated HTML match without a Suspense fallback flash.
 */
export function createLazyPage(loader) {
  let LoadedPage = null;
  let pending = null;

  function preload() {
    if (LoadedPage) return Promise.resolve(LoadedPage);
    if (!pending) {
      pending = loader()
        .then((module) => {
          LoadedPage = module.default;
          return LoadedPage;
        })
        .catch((error) => {
          pending = null;
          throw error;
        });
    }
    return pending;
  }

  const LazyPage = lazy(() => preload().then((component) => ({ default: component })));

  function RoutePage(props) {
    const [Page, setPage] = useState(() => LoadedPage);

    useEffect(() => {
      if (Page) return undefined;
      let active = true;
      preload()
        .then((component) => {
          if (active) setPage(() => component);
        })
        .catch(() => {});
      return () => {
        active = false;
      };
    }, [Page]);

    if (Page) return <Page {...props} />;
    return (
      <Suspense fallback={null}>
        <LazyPage {...props} />
      </Suspense>
    );
  }

  RoutePage.preload = preload;
  return RoutePage;
}
