/**
 * Simple API Cache Utility
 * Prevents duplicate API requests and improves performance
 */

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number;
}

class APICache {
  private cache = new Map<string, CacheEntry<any>>();
  private requestPromises = new Map<string, Promise<any>>();

  /**
   * Get cached data or fetch fresh data
   */
  async get<T>(
    key: string,
    fetcher: () => Promise<T>,
    ttl: number = 5 * 60 * 1000 // 5 minutes default
  ): Promise<T> {
    // Return pending promise if request already in flight
    if (this.requestPromises.has(key)) {
      return this.requestPromises.get(key)!;
    }

    // Return cached data if still valid
    const cached = this.cache.get(key);
    if (cached && Date.now() - cached.timestamp < cached.ttl) {
      return cached.data;
    }

    // Fetch fresh data
    const promise = fetcher()
      .then(data => {
        this.cache.set(key, { data, timestamp: Date.now(), ttl });
        return data;
      })
      .finally(() => {
        this.requestPromises.delete(key);
      });

    this.requestPromises.set(key, promise);
    return promise;
  }

  /**
   * Manually clear cache
   */
  clear(key?: string) {
    if (key) {
      this.cache.delete(key);
    } else {
      this.cache.clear();
    }
  }

  /**
   * Get cache stats (for debugging)
   */
  getStats() {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys()),
    };
  }
}

// Export singleton instance
export const apiCache = new APICache();

/**
 * Debounce utility for event handlers
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number = 250
): (...args: Parameters<T>) => void {
  let timeout: ReturnType<typeof setTimeout>;

  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };

    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Throttle utility for scroll and resize events
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number = 100
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;

  return function executedFunction(...args: Parameters<T>) {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

/**
 * Intersection Observer helper for lazy loading
 */
export function createIntersectionObserver(
  callback: (isIntersecting: boolean) => void,
  options?: IntersectionObserverInit
): IntersectionObserver {
  return new IntersectionObserver(([entry]) => {
    callback(entry.isIntersecting);
  }, {
    threshold: 0.1,
    rootMargin: '50px',
    ...options,
  });
}

/**
 * Check if device is mobile
 */
export const isMobileDevice = (): boolean => {
  if (typeof window === 'undefined') return false;
  return window.innerWidth < 768;
};

/**
 * Check if GPU animation is supported
 */
export const supportsGPUAnimation = (): boolean => {
  if (typeof window === 'undefined') return false;
  const style = window.getComputedStyle(document.body);
  return (
    style.willChange === 'auto' ||
    'WebKitTransform' in document.body.style ||
    'MozTransform' in document.body.style
  );
};

/**
 * Preload image
 */
export function preloadImage(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = reject;
    img.src = src;
  });
}

/**
 * Prevent memory leaks with proper cleanup
 */
export function addEventListenerWithCleanup(
  target: EventTarget,
  event: string,
  handler: EventListener,
  options?: boolean | AddEventListenerOptions
): () => void {
  target.addEventListener(event, handler, options);
  return () => target.removeEventListener(event, handler, options);
}
