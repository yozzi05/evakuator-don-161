import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PhoneIcon } from '@/components/icons';
import PageHeader from '@/components/PageHeader';
import { CallStrip, CategoryPrices, DirectionLinks, Faq, PriceList, Section, ServiceJsonLd } from '@/components/sections';
import { PHOTOS } from '@/lib/photos';
import { calcIntercity, formatRub } from '@/lib/pricing';
import { pageMeta } from '@/lib/seo';
import { findService, SERVICES } from '@/lib/services';
import { SITE } from '@/lib/site';

export function generateStaticParams() {
  return SERVICES.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<'/uslugi/[slug]'>) {
  const s = findService((await params).slug);
  if (!s) return {};
  return pageMeta({ title: s.title, description: s.description, path: `/uslugi/${s.slug}/` });
}

export default async function Page({ params }: PageProps<'/uslugi/[slug]'>) {
  const s = findService((await params).slug);
  if (!s) notFound();
  const path = `/uslugi/${s.slug}/`;
  return (
    <>
      <PageHeader crumbs={[{ href: '/uslugi/', label: 'Услуги' }, { href: path, label: s.nav }]} title={s.h1} intro={s.intro}>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <a href={SITE.phoneHref} className="btn-primary">
            <PhoneIcon size={20} />
            <span>Позвонить</span>
            <span className="tel font-medium max-[359px]:hidden">{SITE.phoneDisplay}</span>
          </a>
          <Link href="/rayony/" className="btn-dark">Рассчитать стоимость</Link>
        </div>
      </PageHeader>
      <Section tone="surface" title="Цены по Ростову">
        <CategoryPrices groups={s.groups} />
      </Section>
      {s.photos && (
        <div className="wrap grid gap-4 pt-14 sm:grid-cols-2 md:pt-20">
          {s.photos.map((k) => {
            const p = PHOTOS[k];
            return <Image key={k} src={p.src} alt={p.alt} width={p.w} height={p.h} sizes="(min-width:640px) 50vw, 100vw" className="aspect-[4/3] h-auto w-full rounded-[var(--radius-photo)] object-cover" />;
          })}
        </div>
      )}
      <Section title={s.tellTitle}>
        <ul className="rule max-w-[820px] border-y border-line">
          {s.tell.map((x) => <li key={x} className="py-4">{x}</li>)}
        </ul>
      </Section>
      <Section tone="surface" title="Условия и межгород">
        <ul className="rule max-w-[820px] border-y border-line">
          {s.conditions.map((x) => <li key={x} className="py-4">{x}</li>)}
        </ul>
        <div className="mt-8">
          <PriceList rows={[100, 300, 500].map((km) => [`${km} км пути в другой город`, `от ${formatRub(calcIntercity(km).total!)}`])} />
        </div>
      </Section>
      <Section title="Вопросы">
        <Faq items={s.faq} />
      </Section>
      <Section tone="surface" title="Другие услуги">
        <DirectionLinks
          items={[
            ...SERVICES.filter((x) => x.slug !== s.slug).map((x) => ({ href: `/uslugi/${x.slug}/`, label: x.nav })),
            { href: '/uslugi/mezhgorod/', label: 'Эвакуатор межгород' },
          ]}
        />
      </Section>
      <div className="pt-14"><CallStrip /></div>
      <ServiceJsonLd name={s.h1} description={s.description} path={path} priceFrom={s.priceFrom} area={['Ростов-на-Дону', 'Ростовская область']} />
    </>
  );
}
