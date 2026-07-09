import { forwardRef, type ImgHTMLAttributes } from 'react';
import { useLazyImage, buildSrcSet, chooseResponsiveWidth, type AspectRatio } from '../hooks/useLazyImage';
import { cn } from '../lib/utils';

export interface LazyImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet'> {
  src: string;
  alt: string;
  /** Optional responsive width descriptors (e.g., [400, 800, 1200]) */
  widths?: number[];
  /** Aspect ratio for CLS prevention (e.g., '16/9') */
  aspectRatio?: AspectRatio | number;
  /** Eager load (skip IntersectionObserver) */
  eager?: boolean;
  /** CSS className passthrough */
  className?: string;
  /** Fallback element shown while image loads or fails */
  fallback?: React.ReactNode;
}

/**
 * Lazy-loaded, CLS-safe image component.
 *
 * Features:
 *  - IntersectionObserver-based lazy loading (200px rootMargin)
 *  - Optional responsive srcset
 *  - Aspect-ratio reservation prevents layout shift
 *  - Loading state with optional fallback
 */
export const LazyImage = forwardRef<HTMLDivElement, LazyImageProps>(function LazyImage(
  {
    src,
    alt,
    widths,
  aspectRatio = '16/9',
  eager = false,
  className,
  fallback,
  width,
  height,
  ...imgProps
}: LazyImageProps, ref: React.Ref<HTMLDivElement>) {
  const srcSet = widths?.length ? buildSrcSet(src, widths) : undefined;
  const fallbackWidth = chooseResponsiveWidth();

  const { ref: internalRef, loaded, inView, imageProps } = useLazyImage({
    src,
    srcSet,
    rootMargin: '200px',
    eager,
  });

  return (
    <div
      ref={(node) => {
        // Use mutable ref for internal lazy-image tracking while supporting forwarded ref
        (internalRef as React.MutableRefObject<HTMLDivElement | null>).current = node;
        if (typeof ref === 'function') ref(node);
        else if (ref && 'current' in ref) {
          (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
        }
      }}
      className={cn('relative overflow-hidden', className)}
      style={{
        aspectRatio: aspectRatio
          ? typeof aspectRatio === 'number'
            ? `${aspectRatio}`
            : aspectRatio
          : undefined,
        width: width ?? '100%',
        height: height ?? 'auto',
      }}
      data-loaded={loaded}
      data-in-view={inView}
    >
      {inView ? (
        <img
          {...imgProps}
          {...imageProps}
          src={src}
          srcSet={srcSet}
          alt={alt}
          width={width ?? fallbackWidth}
          height={height}
          decoding={eager ? 'sync' : 'async'}
          className={cn(
            'h-full w-full object-cover transition-opacity duration-300',
            loaded ? 'opacity-100' : 'opacity-0',
          )}
        />
      ) : (
        // Placeholder reserving space (no image loaded yet)
        <div className="absolute inset-0 bg-muted" aria-hidden="true" />
      )}
      {!loaded && inView && fallback ? (
        <div className="absolute inset-0 flex items-center justify-center">{fallback}</div>
      ) : null}
    </div>
  );
});
