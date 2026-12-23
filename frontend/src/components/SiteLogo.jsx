import ResponsiveImage from './ResponsiveImage.jsx';
import { LOGO_SIZES } from '../utils/imageSources.js';

/**
 * Shared site logo: single source of truth for logo sizing across the
 * navbar and footer. Dimensions below are the original navbar logo's —
 * the footer adopts them via `src="/logo-ink.png"` (same 1624x272
 * artwork in ink for the light footer background), so a future size
 * change here updates every logo at once.
 */
export const SITE_LOGO_WIDTH = 1624;
export const SITE_LOGO_HEIGHT = 272;
export const SITE_LOGO_SIZE_CLASSNAME =
  'h-7 w-auto max-w-[152px] object-contain object-left sm:h-8 sm:max-w-[176px] lg:h-9 lg:max-w-[204px]';

export default function SiteLogo({
  src = '/logo.png',
  alt = 'Ayush Verma',
  className = '',
  loading = 'eager',
  fetchPriority = 'low',
}) {
  return (
    <ResponsiveImage
      src={src}
      alt={alt}
      width={SITE_LOGO_WIDTH}
      height={SITE_LOGO_HEIGHT}
      sizes={LOGO_SIZES}
      loading={loading}
      decoding="async"
      fetchPriority={fetchPriority}
      draggable="false"
      className={className ? `${SITE_LOGO_SIZE_CLASSNAME} ${className}` : SITE_LOGO_SIZE_CLASSNAME}
    />
  );
}
