import React, { useState, useRef, useEffect } from 'react';
import { useIntersectionObserver } from '../hooks/usePerformance';

interface OptimizedImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  className?: string;
  loading?: 'lazy' | 'eager';
  threshold?: number;
  rootMargin?: string;
}

/**
 * Optimized Image Component with:
 * - Intersection Observer for lazy loading
 * - Blur-up placeholder effect
 * - Proper loading states
 * - Memory leak prevention
 */
const OptimizedImage: React.FC<OptimizedImageProps> = ({
  src,
  alt,
  className = '',
  loading = 'lazy',
  threshold = 0.1,
  rootMargin = '50px',
  ...props
}) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isError, setIsError] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const { hasIntersected } = useIntersectionObserver(imgRef, {
    threshold,
    rootMargin,
  });

  const shouldLoad = loading === 'eager' || hasIntersected;

  useEffect(() => {
    if (!shouldLoad || !imgRef.current) return;

    const img = imgRef.current;
    
    if (img.complete && img.naturalHeight !== 0) {
      setIsLoaded(true);
      return;
    }

    const handleLoad = () => setIsLoaded(true);
    const handleError = () => setIsError(true);

    img.addEventListener('load', handleLoad);
    img.addEventListener('error', handleError);

    return () => {
      img.removeEventListener('load', handleLoad);
      img.removeEventListener('error', handleError);
    };
  }, [shouldLoad]);

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {/* Placeholder */}
      {!isLoaded && !isError && (
        <div className="absolute inset-0 bg-gray-200 animate-pulse" />
      )}

      {/* Actual Image */}
      <img
        ref={imgRef}
        src={shouldLoad ? src : undefined}
        alt={alt}
        className={`transition-opacity duration-300 ${
          isLoaded ? 'opacity-100' : 'opacity-0'
        } ${className}`}
        loading={loading}
        {...props}
      />

      {/* Error State */}
      {isError && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100 text-gray-400 text-sm">
          Failed to load
        </div>
      )}
    </div>
  );
};

export default React.memo(OptimizedImage);
