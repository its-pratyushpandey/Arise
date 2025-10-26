import { NextResponse } from 'next/server';

/**
 * Optimized API response helper with caching headers
 */
export function createApiResponse(data, options = {}) {
  const {
    status = 200,
    cacheMaxAge = 0,
    staleWhileRevalidate = 0,
    revalidate = false,
  } = options;

  const headers = new Headers();
  headers.set('Content-Type', 'application/json');

  // Add caching headers for GET requests
  if (cacheMaxAge > 0) {
    const cacheControl = [
      `max-age=${cacheMaxAge}`,
      staleWhileRevalidate > 0 && `stale-while-revalidate=${staleWhileRevalidate}`,
      revalidate && 'must-revalidate',
    ]
      .filter(Boolean)
      .join(', ');
    
    headers.set('Cache-Control', cacheControl);
  }

  return NextResponse.json(data, { status, headers });
}

/**
 * Create error response with appropriate status code
 */
export function createErrorResponse(error, status = 500) {
  const errorMessage = error instanceof Error ? error.message : String(error);
  
  return NextResponse.json(
    { 
      error: errorMessage,
      timestamp: new Date().toISOString(),
    },
    { status }
  );
}

/**
 * Performance monitoring helper
 */
export class PerformanceMonitor {
  constructor(label) {
    this.label = label;
    this.start = Date.now();
  }

  end() {
    const duration = Date.now() - this.start;
    if (process.env.NODE_ENV === 'development') {
      console.log(`⏱️ ${this.label}: ${duration}ms`);
    }
    return duration;
  }

  async measure(fn) {
    const result = await fn();
    this.end();
    return result;
  }
}

/**
 * Simple in-memory cache for API responses
 */
class SimpleCache {
  constructor(ttl = 60000) {
    this.cache = new Map();
    this.ttl = ttl;
  }

  set(key, value) {
    this.cache.set(key, {
      value,
      expires: Date.now() + this.ttl,
    });
  }

  get(key) {
    const item = this.cache.get(key);
    if (!item) return null;
    
    if (Date.now() > item.expires) {
      this.cache.delete(key);
      return null;
    }
    
    return item.value;
  }

  clear() {
    this.cache.clear();
  }
}

export const apiCache = new SimpleCache(60000); // 1 minute TTL
