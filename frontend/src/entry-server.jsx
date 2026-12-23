import React from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from './App.jsx';
import { preloadAllRoutes } from './routes.jsx';

/**
 * Build-time SSR entry used by scripts/prerender.mjs. Every route chunk is
 * resolved first, so nothing suspends and the markup is deterministic before
 * the client hydrates it.
 */
export async function render(pathname = '/') {
  await preloadAllRoutes();
  return renderToString(
    <React.StrictMode>
      <StaticRouter location={pathname}>
        <App />
      </StaticRouter>
    </React.StrictMode>,
  );
}
