import { buildImageSrcSet, getResponsiveImage } from '../utils/imageSources.js';

/**
 * Renders AVIF/WebP responsive sources when a known raster asset is in the
 * manifest, otherwise a normal <img>. "contents" keeps existing flex/grid
 * layout selectors targeting the <img> unchanged.
 */
export default function ResponsiveImage({
  src,
  alt = '',
  sizes,
  width,
  height,
  loading,
  decoding = 'async',
  fetchPriority,
  ...imgProps
}) {
  const image = getResponsiveImage(src);

  if (!image) {
    return (
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading={loading}
        decoding={decoding}
        fetchPriority={fetchPriority}
        {...imgProps}
      />
    );
  }

  const resolvedSizes = sizes || image.sizes;
  const resolvedWidth = width ?? image.width;
  const resolvedHeight = height ?? image.height;

  return (
    <picture className="contents">
      <source type="image/avif" srcSet={buildImageSrcSet(image, 'avif')} sizes={resolvedSizes} />
      <source type="image/webp" srcSet={buildImageSrcSet(image, 'webp')} sizes={resolvedSizes} />
      <img
        src={src}
        alt={alt}
        width={resolvedWidth}
        height={resolvedHeight}
        loading={loading}
        decoding={decoding}
        fetchPriority={fetchPriority}
        sizes={resolvedSizes}
        {...imgProps}
      />
    </picture>
  );
}
