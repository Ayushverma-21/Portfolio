import { HOME_SEO } from './config/seoConfig.js';
import { buildSeoHeadTags } from './utils/seoHead.js';

/**
 * Backwards-compatible exports for the original metadata helper. Route-aware
 * metadata now lives in `src/config/seoConfig.js` and `src/utils/seoHead.js`.
 */
export const pageTitle = HOME_SEO.title;
export const pageDescription = HOME_SEO.description;

export function metadataTags() {
  return buildSeoHeadTags('/');
}
