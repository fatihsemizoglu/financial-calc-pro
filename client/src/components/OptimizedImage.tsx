import { useState, useEffect, useRef, ImgHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

interface OptimizedImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet'> {
  /**
   * Image source URL
   */
  src: string;
  
  /**
   * Alt text (required for accessibility)
   */
  alt: string;
  
  /**
   * Image widths for responsive srcset
   * Default: [640, 750, 828, 1080, 1200, 1920, 2048, 3840]
   */
  widths?: number[];
  
  /**
   * Sizes attribute for responsive images
   * Default: "(min-width: 1024px) 1024px, 100vw"
   */
  sizes?: string;
  
  /**
   * Enable WebP format
   * Default: true
   */
  webp?: boolean;
  
  /**
   * Quality (1-100)
   * Default: 75
   */
  quality?: number;
  
  /**
   * Blur placeholder data URI or color
   */
  placeholder?: string | 'blur' | 'empty';
  
  /**
   * Aspect ratio (e.g., "16/9", "4/3", "1/1")
   */
  aspectRatio?: string;
  
  /**
   * Object fit
   */
  objectFit?: 'contain' | 'cover' | 'fill' | 'none' | 'scale-down';
  
  /**
   * Priority loading (disable lazy loading)
   */
  priority?: boolean;
  
  /**
   * Error fallback image
   */
  fallback?: string;
  
  /**
   * Callback when image loads
   */
  onLoad?: () => void;
  
  /**
   * Callback when image errors
   */
  onError?: () => void;
}

const DEFAULT_WIDTHS = [640, 750, 828, 1080, 1200, 1920, 2048, 3840];
const DEFAULT_QUALITY = 75;

/**
 * Optimized Image Component
 * 
 * Features:
 * - Responsive images with srcset
 * - WebP format support
 * - Lazy loading
 * - Blur placeholder
 * - Aspect ratio container
 * - Error handling
 * - Performance optimized
 */
export function OptimizedImage({
  src,
  alt,
  widths = DEFAULT_WIDTHS,
  sizes = '(min-width: 1024px) 1024px, 100vw',
  webp = true,
  quality = DEFAULT_QUALITY,
  placeholder = 'blur',
  aspectRatio,
  objectFit = 'cover',
  priority = false,
  fallback = '/images/placeholder.png',
  onLoad,
  onError,
  className,
  ...props
}: OptimizedImageProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [currentSrc, setCurrentSrc] = useState(src);
  const imgRef = useRef<HTMLImageElement>(null);

  // Generate srcset for responsive images
  const generateSrcSet = (source: string, format?: 'webp'): string => {
    // If URL is external or already has query params, return as is
    if (source.startsWith('http') && !source.includes('supabase')) {
      return source;
    }

    return widths
      .map((width) => {
        const params = new URLSearchParams({
          w: width.toString(),
          q: quality.toString(),
          ...(format && { fm: format }),
        });
        
        // For Supabase Storage or custom image service
        const url = source.includes('?') 
          ? `${source}&${params}` 
          : `${source}?${params}`;
          
        return `${url} ${width}w`;
      })
      .join(', ');
  };

  // Generate blur placeholder
  const getPlaceholder = (): string => {
    if (placeholder === 'blur') {
      // Tiny blurred image data URI (1x1 gray pixel)
      return 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1"%3E%3Crect fill="%23f1f5f9" width="1" height="1"/%3E%3C/svg%3E';
    }
    if (placeholder === 'empty') {
      return 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
    }
    return placeholder || '';
  };

  const handleLoad = () => {
    setIsLoaded(true);
    onLoad?.();
  };

  const handleError = () => {
    setHasError(true);
    setCurrentSrc(fallback);
    onError?.();
  };

  // Intersection Observer for lazy loading (if not priority)
  useEffect(() => {
    if (priority || !imgRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const img = entry.target as HTMLImageElement;
            const dataSrc = img.getAttribute('data-src');
            if (dataSrc) {
              img.src = dataSrc;
              img.removeAttribute('data-src');
            }
            observer.unobserve(img);
          }
        });
      },
      { rootMargin: '50px' }
    );

    if (imgRef.current) {
      observer.observe(imgRef.current);
    }

    return () => observer.disconnect();
  }, [priority]);

  const containerStyle = aspectRatio
    ? { aspectRatio, position: 'relative' as const }
    : undefined;

  const imageClasses = cn(
    'transition-opacity duration-300',
    objectFit && `object-${objectFit}`,
    !isLoaded && 'opacity-0',
    isLoaded && 'opacity-100',
    aspectRatio && 'absolute inset-0 w-full h-full',
    className
  );

  return (
    <div style={containerStyle} className={aspectRatio ? 'relative overflow-hidden' : undefined}>
      {webp && !hasError ? (
        <picture>
          <source
            type="image/webp"
            srcSet={generateSrcSet(currentSrc, 'webp')}
            sizes={sizes}
          />
          <source
            srcSet={generateSrcSet(currentSrc)}
            sizes={sizes}
          />
          <img
            ref={imgRef}
            src={priority ? currentSrc : getPlaceholder()}
            data-src={priority ? undefined : currentSrc}
            alt={alt}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            onLoad={handleLoad}
            onError={handleError}
            className={imageClasses}
            {...props}
          />
        </picture>
      ) : (
        <img
          ref={imgRef}
          src={priority ? currentSrc : getPlaceholder()}
          data-src={priority ? undefined : currentSrc}
          srcSet={generateSrcSet(currentSrc)}
          sizes={sizes}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={handleLoad}
          onError={handleError}
          className={imageClasses}
          {...props}
        />
      )}
      
      {/* Loading skeleton */}
      {!isLoaded && !hasError && placeholder === 'blur' && (
        <div className="absolute inset-0 bg-slate-200 dark:bg-slate-700 animate-pulse" />
      )}
    </div>
  );
}

/**
 * Avatar Image Component
 * Optimized for profile pictures
 */
export function AvatarImage({
  src,
  alt,
  size = 40,
  className,
  ...props
}: Omit<OptimizedImageProps, 'aspectRatio' | 'objectFit'> & { size?: number }) {
  return (
    <OptimizedImage
      src={src}
      alt={alt}
      widths={[size, size * 2, size * 3]}
      sizes={`${size}px`}
      aspectRatio="1/1"
      objectFit="cover"
      className={cn('rounded-full', className)}
      style={{ width: size, height: size }}
      {...props}
    />
  );
}

/**
 * Hero Image Component
 * Optimized for large hero sections
 */
export function HeroImage({
  src,
  alt,
  className,
  ...props
}: Omit<OptimizedImageProps, 'priority'>) {
  return (
    <OptimizedImage
      src={src}
      alt={alt}
      widths={[1200, 1920, 2560, 3840]}
      sizes="100vw"
      aspectRatio="16/9"
      objectFit="cover"
      priority={true}
      className={className}
      {...props}
    />
  );
}

/**
 * Thumbnail Image Component
 * Optimized for small thumbnails
 */
export function ThumbnailImage({
  src,
  alt,
  className,
  ...props
}: Omit<OptimizedImageProps, 'widths' | 'sizes'>) {
  return (
    <OptimizedImage
      src={src}
      alt={alt}
      widths={[150, 300, 450]}
      sizes="(min-width: 1024px) 300px, (min-width: 768px) 200px, 150px"
      aspectRatio="4/3"
      objectFit="cover"
      className={className}
      {...props}
    />
  );
}
