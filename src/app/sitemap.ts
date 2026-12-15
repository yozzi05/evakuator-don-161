import type { MetadataRoute } from 'next';
import { DIRECTIONS } from '@/lib/directions';
import { SERVICES } from '@/lib/services';
import { SITE } from '@/lib/site';

const PAGES = [
  '/', '/uslugi/', '/uslugi/mezhgorod/', '/uslugi/poputnaya-perevozka/', '/uslugi/m4-don/', '/ceny/', '/avtopark/',
  '/rayony/', '/kontakty/', '/napravleniya/',
];

export default function sitemap(): MetadataRoute.Sitemap {
  // Демоверсия не индексируется — пустая карта сайта.
  if (!SITE.indexable) return [];
  return [...PAGES, ...SERVICES.map((s) => `/uslugi/${s.slug}/`), ...DIRECTIONS.map((d) => `/napravleniya/${d.slug}/`)].map((p) => ({
    url: SITE.url + p,
    changeFrequency: 'monthly',
    priority: p === '/' ? 1 : p.startsWith('/uslugi/mezhgorod') || p.startsWith('/napravleniya/') ? 0.8 : 0.5,
  }));
}
