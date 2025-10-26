# 🎯 Performance Best Practices & Maintenance Guide

## 🚀 Quick Performance Checklist

### Before Deploying
- [ ] Run production build (`npm run build`)
- [ ] Check bundle size report
- [ ] Test on slow 3G network
- [ ] Run Lighthouse audit (aim for 90+ score)
- [ ] Check for console errors
- [ ] Test all critical user flows

### Regular Maintenance
- [ ] Update dependencies monthly
- [ ] Remove unused packages
- [ ] Review and optimize images
- [ ] Monitor Core Web Vitals
- [ ] Check for memory leaks

---

## 💡 Performance Tips for Development

### 1. Component Best Practices

#### Use React.memo for Heavy Components
```javascript
import { memo } from 'react';

const HeavyComponent = memo(({ data }) => {
  // Expensive rendering logic
  return <div>{/* ... */}</div>;
});

HeavyComponent.displayName = 'HeavyComponent';
```

#### Lazy Load Heavy Features
```javascript
import { lazy, Suspense } from 'react';

const HeavyFeature = lazy(() => import('./HeavyFeature'));

function App() {
  return (
    <Suspense fallback={<Loading />}>
      <HeavyFeature />
    </Suspense>
  );
}
```

#### Dynamic Imports for Optional Features
```javascript
import dynamic from 'next/dynamic';

const ChatWidget = dynamic(() => import('./ChatWidget'), {
  ssr: false,
  loading: () => <LoadingSpinner />
});
```

---

### 2. Image Optimization

#### Always Use Next.js Image Component
```javascript
import Image from 'next/image';

<Image
  src="/path/to/image.jpg"
  alt="Description"
  width={500}
  height={300}
  priority // For above-the-fold images
  placeholder="blur" // Optional blur placeholder
/>
```

#### Optimize Image Sizes
- Use appropriate dimensions (don't load 4K for thumbnails)
- Serve WebP/AVIF formats
- Implement lazy loading for below-fold images
- Compress images before uploading

---

### 3. API Route Optimization

#### Add Caching Headers
```javascript
import { createApiResponse } from '@/lib/api-helpers';

export async function GET(req) {
  const data = await fetchData();
  
  return createApiResponse(data, {
    cacheMaxAge: 60, // 1 minute
    staleWhileRevalidate: 30
  });
}
```

#### Use Request Deduplication
```javascript
import { cache } from 'react';

export const getUser = cache(async (id) => {
  // This will be called once even if used multiple times
  return await db.user.findUnique({ where: { id } });
});
```

---

### 4. Database Query Optimization

#### Select Only Required Fields
```javascript
// ❌ Bad - fetches everything
const user = await db.user.findUnique({ where: { id } });

// ✅ Good - fetches only what you need
const user = await db.user.findUnique({
  where: { id },
  select: { name: true, email: true }
});
```

#### Use Indexes
```prisma
// In schema.prisma
model User {
  id    String @id
  email String @unique // Automatically indexed
  name  String
  
  @@index([createdAt]) // Add index for frequently queried fields
}
```

#### Batch Queries
```javascript
// ❌ Bad - N+1 queries
for (const user of users) {
  const posts = await db.post.findMany({ where: { userId: user.id } });
}

// ✅ Good - Single query with include
const users = await db.user.findMany({
  include: { posts: true }
});
```

---

### 5. CSS & Animation Performance

#### Use GPU-Accelerated Properties
```css
/* ✅ Good - GPU accelerated */
.element {
  transform: translate3d(0, 0, 0);
  will-change: transform;
}

/* ❌ Bad - CPU intensive */
.element {
  left: 0;
  top: 0;
}
```

#### Limit Animation Scope
```css
/* ✅ Good - Specific properties */
.button {
  transition: transform 0.2s ease-out;
}

/* ❌ Bad - All properties */
.button {
  transition: all 0.2s ease-out;
}
```

#### Use CSS Containment
```css
.card {
  contain: layout style paint;
}
```

---

### 6. Bundle Size Management

#### Check Bundle Size
```bash
npm run build
# Look for .next/analyze output
```

#### Analyze Dependencies
```bash
# Install bundle analyzer
npm install -D @next/bundle-analyzer

# Add to next.config.mjs
const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
});

module.exports = withBundleAnalyzer(nextConfig);

# Run analysis
ANALYZE=true npm run build
```

#### Remove Unused Packages
```bash
# Find unused dependencies
npm install -g depcheck
depcheck

# Remove unused packages
npm uninstall package-name
```

---

### 7. State Management

#### Avoid Prop Drilling
```javascript
// ✅ Good - Use Context for deep props
const ThemeContext = createContext();

function App() {
  return (
    <ThemeContext.Provider value={theme}>
      <DeepChild />
    </ThemeContext.Provider>
  );
}
```

#### Memoize Expensive Calculations
```javascript
import { useMemo } from 'react';

function Component({ items }) {
  const sortedItems = useMemo(() => {
    return items.sort((a, b) => a.value - b.value);
  }, [items]); // Only recalculate when items change
  
  return <List items={sortedItems} />;
}
```

#### Use useCallback for Event Handlers
```javascript
import { useCallback } from 'react';

function Component({ onSave }) {
  const handleClick = useCallback(() => {
    onSave(data);
  }, [data, onSave]); // Only recreate when dependencies change
  
  return <Button onClick={handleClick} />;
}
```

---

## 🔍 Performance Monitoring

### Core Web Vitals

#### LCP (Largest Contentful Paint)
- **Goal:** < 2.5s
- **How to improve:**
  - Optimize images
  - Use font preloading
  - Implement code splitting
  - Use CDN for static assets

#### FID (First Input Delay)
- **Goal:** < 100ms
- **How to improve:**
  - Reduce JavaScript execution time
  - Split long tasks
  - Use web workers for heavy computation

#### CLS (Cumulative Layout Shift)
- **Goal:** < 0.1
- **How to improve:**
  - Set image dimensions
  - Reserve space for dynamic content
  - Avoid inserting content above existing content

---

## 🚨 Common Performance Pitfalls

### 1. Loading Too Much Data
```javascript
// ❌ Bad
const posts = await db.post.findMany(); // Could be thousands

// ✅ Good
const posts = await db.post.findMany({
  take: 10,
  skip: page * 10,
  orderBy: { createdAt: 'desc' }
});
```

### 2. Not Using Keys in Lists
```javascript
// ❌ Bad
{items.map((item) => <Item data={item} />)}

// ✅ Good
{items.map((item) => <Item key={item.id} data={item} />)}
```

### 3. Inline Function Creation
```javascript
// ❌ Bad - Creates new function on every render
<Button onClick={() => handleClick(id)} />

// ✅ Good - Memoized function
const onClick = useCallback(() => handleClick(id), [id]);
<Button onClick={onClick} />
```

### 4. Large Bundle Dependencies
```javascript
// ❌ Bad - Imports entire library
import _ from 'lodash';

// ✅ Good - Import only what you need
import debounce from 'lodash/debounce';
```

---

## 📊 Performance Budget

### Target Metrics
- **JavaScript Bundle:** < 200KB (gzipped)
- **CSS Bundle:** < 50KB (gzipped)
- **Total Page Weight:** < 1MB
- **Lighthouse Score:** > 90
- **Time to Interactive:** < 3s

### How to Maintain Budget
1. Monitor bundle size after every major feature
2. Use webpack bundle analyzer
3. Set up CI/CD checks for bundle size
4. Review dependencies regularly

---

## 🛠️ Tools & Resources

### Performance Testing Tools
- **Lighthouse** - Overall performance audit
- **WebPageTest** - Real-world performance testing
- **Chrome DevTools Performance** - Detailed profiling
- **React DevTools Profiler** - Component render analysis

### Monitoring Services
- **Vercel Analytics** - Real user monitoring
- **Google Analytics** - Core Web Vitals tracking
- **Sentry** - Error and performance monitoring

### Documentation
- [Next.js Performance](https://nextjs.org/docs/app/building-your-application/optimizing)
- [React Performance](https://react.dev/learn/render-and-commit)
- [Web.dev Performance](https://web.dev/performance/)

---

## ✅ Quick Wins Checklist

### Immediate Improvements
- [ ] Use Next.js Image component everywhere
- [ ] Add React.memo to expensive components
- [ ] Implement lazy loading for modals
- [ ] Add loading states for async operations
- [ ] Optimize images (compress, WebP)
- [ ] Enable gzip/brotli compression
- [ ] Add caching headers to API routes
- [ ] Remove unused dependencies

### Medium-Term Goals
- [ ] Implement virtual scrolling for long lists
- [ ] Add service worker for offline support
- [ ] Use Edge functions for API routes
- [ ] Implement ISR/SSG where possible
- [ ] Add Redis caching layer
- [ ] Set up CDN for static assets

### Long-Term Optimization
- [ ] Migrate to React Server Components
- [ ] Implement streaming SSR
- [ ] Add code splitting by route
- [ ] Set up performance monitoring
- [ ] Optimize third-party scripts
- [ ] Implement progressive enhancement

---

## 🎓 Learning Resources

### Courses
- [Next.js Performance Workshop](https://nextjs.org/learn)
- [Web.dev Learn Performance](https://web.dev/learn/#performance)
- [React Performance Course](https://react.dev/learn)

### Articles
- [The Cost of JavaScript](https://v8.dev/blog/cost-of-javascript-2019)
- [Rendering on the Web](https://web.dev/rendering-on-the-web/)
- [Web Vitals](https://web.dev/vitals/)

---

## 💬 Support

If you need help with performance optimization:
1. Check browser console for errors
2. Run Lighthouse audit for specific issues
3. Review the performance documentation
4. Test on different devices and networks

---

**Remember:** Performance is a feature, not an afterthought! 🚀

*Keep optimizing and delivering great user experiences!*
