/**
 * Custom hooks for optimized data fetching with caching
 * Provides SWR-like functionality without additional dependencies
 */

import { useState, useEffect, useCallback, useRef } from 'react';

// Simple in-memory cache
const cache = new Map();
const subscribers = new Map();

/**
 * Custom hook for data fetching with caching and revalidation
 * @param {string} key - Unique key for the data
 * @param {Function} fetcher - Async function to fetch data
 * @param {Object} options - Configuration options
 * @returns {Object} - { data, error, isLoading, mutate }
 */
export function useFetch(key, fetcher, options = {}) {
  const {
    revalidateOnFocus = true,
    revalidateOnReconnect = true,
    refreshInterval = 0,
    dedupingInterval = 2000,
    onSuccess,
    onError,
  } = options;

  const [data, setData] = useState(() => cache.get(key)?.data);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(!cache.has(key));
  
  const fetcherRef = useRef(fetcher);
  const lastFetchTime = useRef(0);
  const mountedRef = useRef(true);

  // Update fetcher ref
  useEffect(() => {
    fetcherRef.current = fetcher;
  }, [fetcher]);

  // Fetch data
  const fetchData = useCallback(async (force = false) => {
    // Deduping: prevent multiple fetches in short time
    const now = Date.now();
    if (!force && now - lastFetchTime.current < dedupingInterval) {
      return;
    }

    lastFetchTime.current = now;
    setIsLoading(true);
    setError(null);

    try {
      const result = await fetcherRef.current();
      
      if (mountedRef.current) {
        setData(result);
        setError(null);
        
        // Update cache
        cache.set(key, { data: result, timestamp: now });
        
        // Notify subscribers
        const subs = subscribers.get(key) || new Set();
        subs.forEach(subscriber => subscriber(result));
        
        // Call onSuccess callback
        onSuccess?.(result);
      }
    } catch (err) {
      if (mountedRef.current) {
        setError(err);
        onError?.(err);
      }
    } finally {
      if (mountedRef.current) {
        setIsLoading(false);
      }
    }
  }, [key, dedupingInterval, onSuccess, onError]);

  // Mutate function for manual updates
  const mutate = useCallback(async (newData, shouldRevalidate = true) => {
    if (typeof newData === 'function') {
      setData(prevData => {
        const updated = newData(prevData);
        cache.set(key, { data: updated, timestamp: Date.now() });
        return updated;
      });
    } else {
      setData(newData);
      cache.set(key, { data: newData, timestamp: Date.now() });
    }

    if (shouldRevalidate) {
      await fetchData(true);
    }
  }, [key, fetchData]);

  // Initial fetch
  useEffect(() => {
    mountedRef.current = true;
    
    // Check if we have cached data
    const cached = cache.get(key);
    if (cached) {
      setData(cached.data);
      setIsLoading(false);
    }

    // Fetch fresh data
    fetchData();

    // Subscribe to updates
    if (!subscribers.has(key)) {
      subscribers.set(key, new Set());
    }
    const subs = subscribers.get(key);
    const updateData = (newData) => setData(newData);
    subs.add(updateData);

    return () => {
      mountedRef.current = false;
      subs.delete(updateData);
      if (subs.size === 0) {
        subscribers.delete(key);
      }
    };
  }, [key, fetchData]);

  // Revalidate on focus
  useEffect(() => {
    if (!revalidateOnFocus) return;

    const handleFocus = () => fetchData();
    window.addEventListener('focus', handleFocus);
    
    return () => window.removeEventListener('focus', handleFocus);
  }, [revalidateOnFocus, fetchData]);

  // Revalidate on reconnect
  useEffect(() => {
    if (!revalidateOnReconnect) return;

    const handleOnline = () => fetchData();
    window.addEventListener('online', handleOnline);
    
    return () => window.removeEventListener('online', handleOnline);
  }, [revalidateOnReconnect, fetchData]);

  // Refresh interval
  useEffect(() => {
    if (!refreshInterval) return;

    const interval = setInterval(() => fetchData(), refreshInterval);
    
    return () => clearInterval(interval);
  }, [refreshInterval, fetchData]);

  return { data, error, isLoading, mutate, revalidate: fetchData };
}

/**
 * Preload data into cache
 */
export function preload(key, fetcher) {
  if (cache.has(key)) return;

  fetcher().then(data => {
    cache.set(key, { data, timestamp: Date.now() });
  }).catch(error => {
    console.error('Preload error:', error);
  });
}

/**
 * Clear cache for a specific key or all keys
 */
export function clearCache(key) {
  if (key) {
    cache.delete(key);
  } else {
    cache.clear();
  }
}

/**
 * Get cached data without triggering a fetch
 */
export function getCachedData(key) {
  return cache.get(key)?.data;
}

/**
 * Check if data is in cache
 */
export function isCached(key) {
  return cache.has(key);
}
