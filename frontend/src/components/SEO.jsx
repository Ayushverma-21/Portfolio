import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { applySeoHeadTags, buildSeoHeadTags } from '../utils/seoHead.js';

/**
 * Keeps title, canonical, robots, social preview, and JSON-LD in sync across
 * SPA route changes without duplicating prerendered tags.
 */
export default function SEO({ path }) {
  const location = useLocation();
  const activePath = path ?? location.pathname;

  useEffect(() => {
    applySeoHeadTags(buildSeoHeadTags(activePath));
  }, [activePath]);

  return null;
}
