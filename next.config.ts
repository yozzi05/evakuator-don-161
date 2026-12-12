import type { NextConfig } from 'next';
import { LEGACY_REDIRECTS } from './src/lib/redirects';

// Статическая сборка для GitHub Pages: STATIC_EXPORT=true, NEXT_PUBLIC_BASE_PATH=/<репозиторий>.
// Без сервера: нет API-маршрутов, редиректов и заголовков, изображения не оптимизируются на лету.
const STATIC_EXPORT = process.env.STATIC_EXPORT === 'true';
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || '';

const serverConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  trailingSlash: true,
  poweredByHeader: false,
  images: { formats: ['image/avif', 'image/webp'] },
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
  async redirects() {
    return LEGACY_REDIRECTS.map((r) => ({ ...r, permanent: true }));
  },
  async headers() {
    const headers = [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'Permissions-Policy', value: 'geolocation=(self), camera=(), microphone=()' },
    ];
    // Демоверсия не индексируется ни на каком уровне.
    if (process.env.SITE_INDEXABLE !== 'true') headers.push({ key: 'X-Robots-Tag', value: 'noindex, nofollow' });
    return [{ source: '/:path*', headers }];
  },
};

const staticConfig: NextConfig = {
  output: 'export',
  basePath: BASE_PATH || undefined,
  trailingSlash: true,
  poweredByHeader: false,
  images: { unoptimized: true },
  turbopack: serverConfig.turbopack,
};

export default STATIC_EXPORT ? staticConfig : serverConfig;
