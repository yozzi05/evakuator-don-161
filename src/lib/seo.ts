import type { Metadata } from 'next';
import { SITE } from './site';
import { PHOTOS, type HeroPhotoKey } from './photos';

const TITLE_MAX = 65;

/** Название компании добавляется, только если title остаётся виден в выдаче целиком. */
function fullTitle(title: string) {
  const full = `${title} — ${SITE.name}`;
  return full.length <= TITLE_MAX ? full : title;
}

export function pageMeta({ title, description, path, noindex, image = 'mercedes' }: { title: string; description: string; path: string; noindex?: boolean; image?: HeroPhotoKey }): Metadata {
  const index = SITE.indexable && !noindex;
  const og = PHOTOS[image];
  return {
    title: { absolute: fullTitle(title) },
    description,
    alternates: { canonical: path },
    robots: index ? { index: true, follow: true } : { index: false, follow: false },
    openGraph: {
      type: 'website',
      locale: 'ru_RU',
      siteName: SITE.name,
      title,
      description,
      url: path,
      images: [{ url: og.og, width: 1200, height: 630, alt: og.alt }],
    },
  };
}
