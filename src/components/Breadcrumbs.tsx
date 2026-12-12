import Link from 'next/link';
import { SITE } from '@/lib/site';
import JsonLd from './JsonLd';

export interface Crumb {
  href: string;
  label: string;
}

export default function Breadcrumbs({ items }: { items: Crumb[] }) {
  const all = [{ href: '/', label: 'Главная' }, ...items];
  return (
    <>
      <nav aria-label="Хлебные крошки" className="wrap hidden pt-5 md:block">
        <ol className="flex flex-wrap items-center gap-x-2 text-[14px] text-muted">
          {all.map((c, i) => (
            <li key={c.href} className="flex items-center gap-2">
              {i > 0 && <span aria-hidden className="text-line">/</span>}
              {i < all.length - 1 ? (
                <Link href={c.href} className="inline-flex min-h-8 items-center hover:text-ink">{c.label}</Link>
              ) : (
                <span aria-current="page" className="text-ink-2">{c.label}</span>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: all.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.label, item: SITE.url + c.href })),
        }}
      />
    </>
  );
}
