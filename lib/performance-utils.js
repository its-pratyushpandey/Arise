/**
 * Performance Optimization Utilities
 * Debouncing, throttling, and performance monitoring helpers
 */

/**
 * Debounce function - delays execution until after wait time has elapsed
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in milliseconds
 * @returns {Function} Debounced function
 */
export function debounce(func, wait = 300) {
  let timeout;
  
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Throttle function - limits execution to once per wait time
 * @param {Function} func - Function to throttle
 * @param {number} wait - Wait time in milliseconds
 * @returns {Function} Throttled function
 */
export function throttle(func, wait = 300) {
  let inThrottle;
  let lastFunc;
  let lastRan;
  
  return function(...args) {
    if (!inThrottle) {
      func(...args);
      lastRan = Date.now();
      inThrottle = true;
    } else {
      clearTimeout(lastFunc);
      lastFunc = setTimeout(() => {
        if (Date.now() - lastRan >= wait) {
          func(...args);
          lastRan = Date.now();
        }
      }, Math.max(wait - (Date.now() - lastRan), 0));
    }
  };
}

/**
 * Measure performance of a function
 * @param {Function} func - Function to measure
 * @param {string} label - Label for the measurement
 * @returns {Function} Wrapped function with performance measurement
 */
export function measurePerformance(func, label) {
  return async function(...args) {
    const startTime = performance.now();
    try {
      const result = await func(...args);
      const endTime = performance.now();
      console.log(`[Performance] ${label}: ${(endTime - startTime).toFixed(2)}ms`);
      return result;
    } catch (error) {
      const endTime = performance.now();
      console.error(`[Performance] ${label} failed after ${(endTime - startTime).toFixed(2)}ms`, error);
      throw error;
    }
  };
}

/**
 * Lazy load component with retry logic
 * @param {Function} importFunc - Dynamic import function
 * @param {number} retries - Number of retries
 * @returns {Promise} Component promise
 */
export function lazyRetry(importFunc, retries = 3) {
  return new Promise((resolve, reject) => {
    importFunc()
      .then(resolve)
      .catch((error) => {
        if (retries === 1) {
          reject(error);
          return;
        }
        
        setTimeout(() => {
          lazyRetry(importFunc, retries - 1).then(resolve, reject);
        }, 1000);
      });
  });
}

/**
 * Check if element is in viewport
 * @param {HTMLElement} element - Element to check
 * @returns {boolean} Whether element is in viewport
 */
export function isInViewport(element) {
  if (!element) return false;
  
  const rect = element.getBoundingClientRect();
  return (
    rect.top >= 0 &&
    rect.left >= 0 &&
    rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
    rect.right <= (window.innerWidth || document.documentElement.clientWidth)
  );
}

/**
 * Prefetch a route or resource
 * @param {string} url - URL to prefetch
 */
export function prefetchResource(url) {
  if (typeof window === 'undefined') return;
  
  const link = document.createElement('link');
  link.rel = 'prefetch';
  link.href = url;
  link.as = 'document';
  document.head.appendChild(link);
}

/**
 * Optimize images for lazy loading
 * @param {string} src - Image source
 * @param {number} quality - Image quality (1-100)
 * @returns {string} Optimized image URL
 */
export function optimizeImage(src, quality = 75) {
  if (!src) return '';
  
  // For Next.js Image component
  return src;
}

/**
 * Get Web Vitals metrics
 * @param {Function} callback - Callback with metrics
 */
export function reportWebVitals(callback) {
  if (typeof window === 'undefined') return;
  
  // Report Core Web Vitals
  if ('PerformanceObserver' in window) {
    try {
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          callback({
            name: entry.name,
            value: entry.startTime,
            rating: entry.rating || 'good',
          });
        }
      });
      
      observer.observe({ entryTypes: ['measure', 'navigation', 'paint'] });
    } catch (error) {
      console.error('Performance observer error:', error);
    }
  }
}

/**
 * Simple cache implementation
 */
class SimpleCache {
  constructor(ttl = 5 * 60 * 1000) { // 5 minutes default
    this.cache = new Map();
    this.ttl = ttl;
  }
  
  set(key, value) {
    this.cache.set(key, {
      value,
      timestamp: Date.now(),
    });
  }
  
  get(key) {
    const item = this.cache.get(key);
    
    if (!item) return null;
    
    const isExpired = Date.now() - item.timestamp > this.ttl;
    
    if (isExpired) {
      this.cache.delete(key);
      return null;
    }
    
    return item.value;
  }
  
  has(key) {
    return this.get(key) !== null;
  }
  
  clear() {
    this.cache.clear();
  }
}

export const cache = new SimpleCache();

/**
 * Request Animation Frame throttle
 * @param {Function} func - Function to throttle
 * @returns {Function} RAF throttled function
 */
export function rafThrottle(func) {
  let rafId = null;
  
  return function(...args) {
    if (rafId !== null) return;
    
    rafId = requestAnimationFrame(() => {
      func(...args);
      rafId = null;
    });
  };
}

/**
 * Batch updates to reduce re-renders
 * @param {Function[]} updates - Array of update functions
 */
export function batchUpdates(updates) {
  if (typeof window === 'undefined') return;
  
  requestAnimationFrame(() => {
    updates.forEach(update => update());
  });
}
