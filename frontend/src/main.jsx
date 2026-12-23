import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { preloadRouteForPath, preloadAllRoutes } from './routes.jsx';
import './styles.css';

const rootElement = document.getElementById('root');

function currentRoutePath() {
  const clean = window.location.pathname.replace(/\/+$/, '');
  return clean || '/';
}

const app = (
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);

function mount() {
  if (!rootElement) return;
  if (rootElement.hasChildNodes()) {
    ReactDOM.hydrateRoot(rootElement, app);
  } else {
    ReactDOM.createRoot(rootElement).render(app);
  }
}

function preloadRemainingRoutes() {
  const preload = () => {
    preloadAllRoutes().catch(() => {});
  };
  if (typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(preload, { timeout: 1800 });
  } else {
    window.setTimeout(preload, 600);
  }
}

const initialPath = currentRoutePath();
preloadRouteForPath(initialPath).then(
  () => {
    mount();
    preloadRemainingRoutes();
  },
  () => mount(),
);
