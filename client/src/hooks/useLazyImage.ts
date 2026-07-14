import { useEffect, useRef, useState, type CSSProperties } from 'react';

export interface UseLazyImageOptions {
  src: string;
  /** srcset string for responsive images */
  srcSet?: string;
  /** rootMargin for IntersectionObserver */
  rootMargin?: string;
  /** Override default placeholder behavior */
  eager?: boolean;
}

/**
 * Hook for lazy-loading images using IntersectionObserver.
 * Returns:
 *  - ref: attach to the container element
 *  - loaded: whether the image should start loading
 *  - inView: whether the container is visible
 */
export function useLazyImage({
  src,
  srcSet,
  rootMargin = '200px',
  eager = false,
}: UseLazyImageOptions): {
  ref: React.RefObject<HTMLDivElement | null>;
  loaded: boolean;
  inView: boolean;
  imageProps: { src: string; srcSet?: string; loading: 'lazy' | 'eager' };
} {
  const ref = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(eager);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (eager) {
      setInView(true);
      return;
    }

    if (typeof IntersectionObserver === 'undefined') {
      // Fallback for older browsers / SSR — load immediately
      setInView(true);
      return;
    }

    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [eager, rootMargin]);

  useEffect(() => {
    if (!inView) return;
    // Preload image to detect completion
    const img = new Image();
    img.src = src;
    if (srcSet) img.srcset = srcSet;
    img.onload = () => setLoaded(true);
    img.onerror = () => setLoaded(true); // still mark loaded to avoid infinite state
    return () => {
      img.onload = null;
      img.onerror = null;
    };
  }, [inView, src, srcSet]);

  return {
    ref,
    loaded,
    inView,
    imageProps: {
      src: inView ? src : (undefined as unknown as string),
      srcSet,
      loading: eager ? 'eager' : 'lazy',
    },
  };
}

/**
 * Build a srcset string for responsive images.
 *
 * @example
 *   buildSrcSet('/img/hero.jpg', [400, 800, 1200])
 *   => '/img/hero-400.jpg 400w, /img/hero-800.jpg 800w, /img/hero-1200.jpg 1200w'
 */
export function buildSrcSet(baseUrl: string, widths: number[]): string {
  if (!baseUrl || widths.length === 0) return '';

  // Insert width before extension: 'hero.jpg' -> 'hero-{w}.jpg'
  const ext = baseUrl.match(/\.[^./]+$/)?.[0] ?? '';
  const stem = baseUrl.slice(0, baseUrl.length - ext.length);
  const suffix = ext;
  return widths.map((w) => `${stem}-${w}${suffix} ${w}w`).join(', ');
}

/**
 * Choose the optimal image width based on viewport size & DPR.
 * Default breakpoints align with Tailwind/Bootstrap conventions.
 */
export function chooseResponsiveWidth(viewportWidth = 1200, dpr = 1): number {
  const breakpoints = [400, 640, 828, 1080, 1280, 1920];
  const target = viewportWidth * dpr;
  return breakpoints.find((b) => b >= target) ?? breakpoints[breakpoints.length - 1] ?? 1200;
}

export type AspectRatio = `${number}/${number}`;

/**
 * Apply aspect-ratio CSS to prevent CLS (Cumulative Layout Shift).
 */
export const aspectRatioStyle = (ratio: AspectRatio | number): CSSProperties => {
  const value = typeof ratio === 'number' ? `${ratio}` : ratio;
  return { aspectRatio: value };
};
