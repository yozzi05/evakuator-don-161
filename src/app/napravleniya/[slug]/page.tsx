import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import Breadcrumbs from '@/components/Breadcrumbs';
import Calculator from '@/components/calc/Calculator';
import DirectionCalc from '@/components/calc/DirectionCalc';
import HeroHeading from '@/components/HeroHeading';
import HeroPhoto from '@/components/HeroPhoto';
import { Section, SharedBlock, TariffsBlock } from '@/components/sections';
import { DIRECTIONS, findDirection } from '@/lib/directions';
import { pageMeta } from '@/lib/seo';
import { ROSTOV_POINT } from '@/lib/site';

export function generateStaticParams() {
  return DIRECTIONS.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: PageProps<'/napravleniya/[slug]'>) {
  const d = findDirection((await params).slug);
  if (!d) return {};
  return pageMeta({
    title: `Эвакуатор из Ростова-на-Дону ${d.title} и обратно`,
    description: `Перевозка автомобиля на эвакуаторе из Ростова-на-Дону ${d.title} и ${d.titleBack} в Ростов. Расчёт по дорожному маршруту: 60 ₽/км в одну сторону + погрузка от 1 490 ₽.`,
    path: `/napravleniya/${d.slug}/`,
  });
}

export default async function Page({ params }: PageProps<'/napravleniya/[slug]'>) {
  const d = findDirection((await params).slug);
  if (!d) notFound();
  const heading = <HeroHeading title={`Эвакуатор из Ростова-на-Дону ${d.title}`} subtitle={d.intro} />;
  const headingBack = <HeroHeading title={`Эвакуатор ${d.titleBack} в Ростов-на-Дону`} subtitle={d.intro} />;
  const media = <HeroPhoto />;
  return (
    <>
      <Breadcrumbs items={[{ href: '/napravleniya/', label: 'Направления' }, { href: `/napravleniya/${d.slug}/`, label: `Ростов — ${d.place.label}` }]} />
      <Suspense fallback={<Calculator heading={heading} media={media} initialFrom={ROSTOV_POINT} initialTo={d.place} autoCalc />}>
        <DirectionCalc place={d.place} rostov={ROSTOV_POINT} heading={heading} headingBack={headingBack} media={media} />
      </Suspense>
      <Section title="Что важно знать">
        <ul className="divided max-w-[820px] border-y border-line">
          {d.notes.map((n) => <li key={n} className="py-3.5">{n}</li>)}
          <li className="py-3.5">Итоговую стоимость диспетчер подтверждает до выезда.</li>
          <li className="py-3.5">
            <Link href={`/napravleniya/${d.slug}/?obratno=1`} className="font-semibold underline underline-offset-4">Посчитать обратно: {d.titleBack} в Ростов</Link>
          </li>
        </ul>
      </Section>
      {!d.place.inRegion && (
        <Section tone="surface" title="Можно дешевле при гибких датах">
          <SharedBlock />
        </Section>
      )}
      <Section title="Тарифы">
        <TariffsBlock />
      </Section>
    </>
  );
}
