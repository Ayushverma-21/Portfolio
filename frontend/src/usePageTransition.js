import { createContext, useContext } from 'react';

export const PageTransitionContext = createContext(null);

/** Router-aware navigation for callers inside `<PageTransition>`. */
export function usePageTransition() {
  const context = useContext(PageTransitionContext);
  if (!context) throw new Error('usePageTransition must be used within PageTransition.');
  return context;
}
