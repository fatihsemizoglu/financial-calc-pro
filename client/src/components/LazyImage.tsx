import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Image as ImageIcon, Wifi, WifiOff, Zap } from 'lucide-react';

interface LazyImageProps {
  src: string;
  alt: string;
  className?: string;
  width?: number;
  height?: number;
  placeholder?: string;
  webp?: boolean;
  quality?: number;
  sizes?: string;
  onLoad?: () => void;
  onError?: () => void;
  threshold?: number;
  fadeTransition?: boolean;
  blurTransition?: boolean;
  aspectRatio?: string;
}

export function LazyImage({
  src,
  alt,
  className = '',
  width,
  height,
  placeholder,
  webp = true,
  quality = 85,
  sizes,
  onLoad,
  onError,
  threshold = 0.1,
  fadeTransition = true,
  blurTransition = false,
  aspectRatio
}: LazyImageProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isError, setIsError] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [imageSrc, setImageSrc] = useState<string>('');
  const imgRef = useRef<HTMLImageElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // WebP support detection
  const [supportsWebp, setSupportsWebp] = useState(false);

  useEffect(() => {
    const checkWebpSupport = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 1;
      canvas.height = 1;
      const webpSupport = canvas.toDataURL('image/webp').indexOf('data:image/webp') === 0;
      setSupportsWebp(webpSupport);
    };

    checkWebpSupport();
  }, []);

  // Generate optimized image URL
  const getOptimizedSrc = useCallback((originalSrc: string, targetWidth?: number) => {
    if (!originalSrc) return '';
    
    // If it's already a data URL or external URL, return as is
    if (originalSrc.startsWith('data:') || originalSrc.startsWith('http')) {
      return originalSrc;
    }

    // Build optimized URL with query parameters
    const url = new URL(originalSrc, window.location.origin);
    const params = new URLSearchParams();

    const w = targetWidth || width;
    if (w) params.set('w', w.toString());
    if (height) params.set('h', height.toString());
    if (quality !== 85) params.set('q', quality.toString());
    if (webp && supportsWebp) params.set('format', 'webp');

    const paramString = params.toString();
    return paramString ? `${url.pathname}?${paramString}` : url.pathname;
  }, [width, height, quality, webp, supportsWebp]);

  // Generate srcset with common breakpoints for responsive images
  const generateSrcSet = useCallback((originalSrc: string): string | undefined => {
    if (!originalSrc || originalSrc.startsWith('data:')) return undefined;

    const breakpoints = [320, 480, 640, 768, 1024, 1280];
    const maxWidth = width || 1280;
    const applicableBreakpoints = breakpoints.filter((bp) => bp <= maxWidth * 2);

    if (applicableBreakpoints.length < 2) return undefined;

    return applicableBreakpoints
      .map((bp) => `${getOptimizedSrc(originalSrc, bp)} ${bp}w`)
      .join(', ');
  }, [width, getOptimizedSrc]);

  // Intersection Observer for lazy loading
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      { threshold, rootMargin: '50px' }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, [threshold]);

  // Load image when in view
  useEffect(() => {
    if (isInView && src && !imageSrc) {
      const optimizedSrc = getOptimizedSrc(src);
      setImageSrc(optimizedSrc);

      // Preload the image
      const img = new window.Image();
      img.onload = () => {
        setIsLoaded(true);
        onLoad?.();
      };
      img.onerror = () => {
        setIsError(true);
        onError?.();
      };
      img.src = optimizedSrc;
    }
  }, [isInView, src, imageSrc, getOptimizedSrc, onLoad, onError]);

  // Generate placeholder
  const generatePlaceholder = () => {
    if (placeholder) return placeholder;
    
    // Generate a blurred/low-quality placeholder
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = 40;
    canvas.height = 30;
    
    if (ctx) {
      const gradient = ctx.createLinearGradient(0, 0, 40, 30);
      gradient.addColorStop(0, '#f3f4f6');
      gradient.addColorStop(1, '#e5e7eb');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 40, 30);
    }
    
    return canvas.toDataURL();
  };

  const containerStyle: React.CSSProperties = {
    aspectRatio: aspectRatio,
    width: width ? `${width}px` : '100%',
    height: height ? `${height}px` : 'auto',
  };

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden bg-gray-100 ${className}`}
      style={containerStyle}
    >
      <AnimatePresence mode="wait">
        {!isInView ? (
          // Placeholder before in view
          <motion.div
            key="placeholder"
            className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <ImageIcon className="w-8 h-8 text-gray-400" />
          </motion.div>
        ) : isError ? (
          // Error state
          <motion.div
            key="error"
            className="absolute inset-0 flex flex-col items-center justify-center bg-red-50 text-red-500"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            <WifiOff className="w-8 h-8 mb-2" />
            <span className="text-sm">Yüklenemedi</span>
          </motion.div>
        ) : !isLoaded ? (
          // Loading state with blur placeholder
          <motion.div
            key="loading"
            className="absolute inset-0"
            initial={{ opacity: 1 }}
            exit={{ opacity: fadeTransition ? 0 : 1 }}
            transition={{ duration: fadeTransition ? 0.5 : 0 }}
          >
            <img
              src={generatePlaceholder()}
              alt=""
              className={`w-full h-full object-cover ${blurTransition ? 'blur-sm' : ''}`}
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              >
                <Zap className="w-6 h-6 text-blue-500" />
              </motion.div>
            </div>
          </motion.div>
        ) : (
          // Loaded image
          <motion.img
            key="image"
            ref={imgRef}
            src={imageSrc}
            srcSet={generateSrcSet(src)}
            sizes={sizes || (width ? `${width}px` : '100vw')}
            alt={alt}
            width={width}
            height={height}
            loading="lazy"
            decoding="async"
            className={`w-full h-full object-cover ${
              fadeTransition ? '' : 'opacity-100'
            }`}
            initial={{ 
              opacity: fadeTransition ? 0 : 1,
              filter: blurTransition ? 'blur(10px)' : 'none'
            }}
            animate={{ 
              opacity: 1,
              filter: 'blur(0px)'
            }}
            transition={{ 
              duration: fadeTransition ? 0.5 : 0,
              ease: 'easeOut'
            }}
          />
        )}
      </AnimatePresence>

      {/* Performance indicator */}
      {isLoaded && (
        <div className="absolute top-2 right-2 bg-black/50 backdrop-blur-sm rounded px-2 py-1">
          <div className="flex items-center gap-1 text-xs text-white">
            {supportsWebp && webp && <span className="text-green-400">WebP</span>}
            <Wifi className="w-3 h-3" />
          </div>
        </div>
      )}
    </div>
  );
}

// Optimized Image Gallery with lazy loading
interface LazyImageGalleryProps {
  images: Array<{
    id: string;
    src: string;
    alt: string;
    caption?: string;
  }>;
  columns?: number;
  gap?: number;
  aspectRatio?: string;
  className?: string;
}

export function LazyImageGallery({
  images,
  columns = 3,
  gap = 4,
  aspectRatio = '1/1',
  className = ''
}: LazyImageGalleryProps) {
  const [loadedCount, setLoadedCount] = useState(0);

  const handleImageLoad = useCallback(() => {
    setLoadedCount(prev => prev + 1);
  }, []);

  const gridStyle: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: `repeat(${columns}, 1fr)`,
    gap: `${gap * 0.25}rem`,
  };

  const progress = (loadedCount / images.length) * 100;

  return (
    <div className={className}>
      {/* Progress indicator */}
      <div className="mb-4">
        <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
          <span>Görseller yükleniyor...</span>
          <span>{loadedCount}/{images.length}</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <motion.div
            className="bg-blue-500 h-2 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
      </div>

      <div style={gridStyle}>
        {images.map((image, index) => (
          <motion.div
            key={image.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1, duration: 0.5 }}
          >
            <LazyImage
              src={image.src}
              alt={image.alt}
              aspectRatio={aspectRatio}
              className="rounded-lg shadow-sm hover:shadow-md transition-shadow"
              onLoad={handleImageLoad}
              fadeTransition
              blurTransition
            />
            {image.caption && (
              <p className="text-sm text-gray-600 mt-2 text-center">
                {image.caption}
              </p>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}

// Hook for progressive image loading
export function useProgressiveImage(lowQualitySrc: string, highQualitySrc: string) {
  const [src, setSrc] = useState(lowQualitySrc);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setSrc(lowQualitySrc);
    setIsLoading(true);

    const img = new Image();
    img.onload = () => {
      setSrc(highQualitySrc);
      setIsLoading(false);
    };
    img.src = highQualitySrc;
  }, [lowQualitySrc, highQualitySrc]);

  return { src, isLoading };
}

// Image compression utility
export function compressImage(
  file: File,
  maxWidth: number = 1920,
  maxHeight: number = 1080,
  quality: number = 0.8
): Promise<Blob> {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.onload = () => {
      // Calculate new dimensions
      let { width, height } = img;
      
      if (width > maxWidth) {
        height = (height * maxWidth) / width;
        width = maxWidth;
      }
      
      if (height > maxHeight) {
        width = (width * maxHeight) / height;
        height = maxHeight;
      }

      canvas.width = width;
      canvas.height = height;

      // Draw and compress
      ctx?.drawImage(img, 0, 0, width, height);
      
      canvas.toBlob(
        (blob) => resolve(blob!),
        'image/jpeg',
        quality
      );
    };

    img.src = URL.createObjectURL(file);
  });
}