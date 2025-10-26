/**
 * Web Performance Monitoring & Reporting
 * Track Core Web Vitals and custom metrics
 */

export function reportWebVitals(metric) {
  // Log metrics in development
  if (process.env.NODE_ENV === 'development') {
    console.log(`[Web Vital] ${metric.name}:`, metric.value);
  }

  // Send to analytics in production
  if (process.env.NODE_ENV === 'production') {
    // You can send to your analytics service here
    // Example: sendToAnalytics(metric);
  }

  // Core Web Vitals thresholds
  const thresholds = {
    'FCP': 1800,  // First Contentful Paint
    'LCP': 2500,  // Largest Contentful Paint
    'FID': 100,   // First Input Delay
    'CLS': 0.1,   // Cumulative Layout Shift
    'TTFB': 600,  // Time to First Byte
    'INP': 200,   // Interaction to Next Paint
  };

  // Check if metric exceeds threshold
  if (thresholds[metric.name] && metric.value > thresholds[metric.name]) {
    console.warn(`⚠️ ${metric.name} exceeds threshold: ${metric.value} > ${thresholds[metric.name]}`);
  } else {
    console.log(`✓ ${metric.name} is within threshold: ${metric.value}`);
  }
}

/**
 * Track custom performance metrics
 */
export function trackCustomMetric(name, value) {
  if (typeof window === 'undefined') return;

  try {
    performance.mark(name);
    console.log(`[Custom Metric] ${name}:`, value);
  } catch (error) {
    console.error('Error tracking custom metric:', error);
  }
}

/**
 * Measure component render time
 */
export function measureComponentRender(componentName, startTime) {
  if (typeof window === 'undefined') return;

  const renderTime = performance.now() - startTime;
  console.log(`[Component Render] ${componentName}: ${renderTime.toFixed(2)}ms`);

  if (renderTime > 16) { // 16ms = 60fps
    console.warn(`⚠️ ${componentName} render time exceeds 16ms (60fps threshold)`);
  }

  return renderTime;
}

/**
 * Track API call performance
 */
export async function measureAPICall(apiName, apiCall) {
  const startTime = performance.now();
  
  try {
    const result = await apiCall();
    const duration = performance.now() - startTime;
    
    console.log(`[API Call] ${apiName}: ${duration.toFixed(2)}ms`);
    
    if (duration > 1000) {
      console.warn(`⚠️ ${apiName} took longer than 1 second`);
    }
    
    return result;
  } catch (error) {
    const duration = performance.now() - startTime;
    console.error(`[API Call Failed] ${apiName}: ${duration.toFixed(2)}ms`, error);
    throw error;
  }
}

/**
 * Track navigation performance
 */
export function trackNavigation(from, to) {
  if (typeof window === 'undefined') return;

  const navigationStart = performance.now();
  
  // Use Navigation API if available
  if ('navigation' in window) {
    window.navigation.addEventListener('navigate', () => {
      const duration = performance.now() - navigationStart;
      console.log(`[Navigation] ${from} -> ${to}: ${duration.toFixed(2)}ms`);
    }, { once: true });
  }
}

/**
 * Get performance metrics summary
 */
export function getPerformanceMetrics() {
  if (typeof window === 'undefined') return null;

  const navigation = performance.getEntriesByType('navigation')[0];
  const paint = performance.getEntriesByType('paint');

  return {
    // DNS lookup time
    dns: navigation?.domainLookupEnd - navigation?.domainLookupStart,
    
    // TCP connection time
    tcp: navigation?.connectEnd - navigation?.connectStart,
    
    // Time to First Byte
    ttfb: navigation?.responseStart - navigation?.requestStart,
    
    // DOM processing time
    domProcessing: navigation?.domComplete - navigation?.domInteractive,
    
    // Page load time
    loadTime: navigation?.loadEventEnd - navigation?.loadEventStart,
    
    // First Paint
    fp: paint?.find(p => p.name === 'first-paint')?.startTime,
    
    // First Contentful Paint
    fcp: paint?.find(p => p.name === 'first-contentful-paint')?.startTime,
  };
}

/**
 * Log performance summary
 */
export function logPerformanceSummary() {
  if (typeof window === 'undefined') return;

  window.addEventListener('load', () => {
    setTimeout(() => {
      const metrics = getPerformanceMetrics();
      console.group('📊 Performance Summary');
      console.table(metrics);
      console.groupEnd();
    }, 0);
  });
}

/**
 * Monitor long tasks (blocking the main thread)
 */
export function monitorLongTasks() {
  if (typeof window === 'undefined') return;
  
  if ('PerformanceObserver' in window) {
    try {
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          console.warn(`⚠️ Long Task detected: ${entry.duration.toFixed(2)}ms`);
        }
      });
      
      observer.observe({ entryTypes: ['longtask'] });
    } catch (error) {
      console.error('Error monitoring long tasks:', error);
    }
  }
}

/**
 * Monitor layout shifts
 */
export function monitorLayoutShifts() {
  if (typeof window === 'undefined') return;
  
  if ('PerformanceObserver' in window) {
    try {
      let clsValue = 0;
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (!entry.hadRecentInput) {
            clsValue += entry.value;
            console.log(`[CLS] Cumulative Layout Shift: ${clsValue.toFixed(4)}`);
            
            if (clsValue > 0.1) {
              console.warn('⚠️ CLS exceeds threshold of 0.1');
            }
          }
        }
      });
      
      observer.observe({ entryTypes: ['layout-shift'] });
    } catch (error) {
      console.error('Error monitoring layout shifts:', error);
    }
  }
}

/**
 * Initialize all performance monitoring
 */
export function initPerformanceMonitoring() {
  if (typeof window === 'undefined') return;
  
  // Log performance summary on load
  logPerformanceSummary();
  
  // Monitor long tasks
  monitorLongTasks();
  
  // Monitor layout shifts
  monitorLayoutShifts();
  
  // Log when monitoring is initialized
  console.log('✓ Performance monitoring initialized');
}
