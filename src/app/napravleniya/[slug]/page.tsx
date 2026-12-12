import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import Breadcrumbs from '@/components/Breadcrumbs';
import Calculator from '@/components/calc/Calculator';
import DirectionCalc from '@/components/calc/DirectionCalc';
import HeroHeading from '@/components/HeroHeading';
import HeroPhoto from '@/components/HeroPhoto';
import { Section, SharedSection, TariffsBlock } from '@/components/sections';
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
  const heading = <HeroHeading title={`Эвакуатор из Ростова-на-Дону ${d.title}`} subtitle={`Обратно — ${d.titleBack} в Ростов — тоже возим.`} />;
  const headingBack = <HeroHeading title={`Эвакуатор ${d.titleBack} в Ростов-на-Дону`} subtitle="Заберём машину и привезём в Ростов или область." />;
  const media = <HeroPhoto photo="mercedes" />;
  return (
    <>
      <Breadcrumbs items={[{ href: '/napravleniya/', label: 'Направления' }, { href: `/napravleniya/${d.slug}/`, label: `Ростов — ${d.place.label}` }]} />
      <Suspense fallback={<Calculator heading={heading} media={media} initialFrom={ROSTOV_POINT} initialTo={d.place} autoCalc />}>
        <DirectionCalc place={d.place} rostov={ROSTOV_POINT} heading={heading} headingBack={headingBack} media={media} />
      </Suspense>
      <Section title="Что важно знать">
        <p className="max-w-[720px] text-ink-2">{d.intro}</p>
        <ul className="rule mt-6 max-w-[820px] border-y border-line">
          {d.notes.map((n) => <li key={n} className="py-4">{n}</li>)}
          <li className="py-4">Окончательную цену диспетчер подтверждает до выезда.</li>
        </ul>
        <Link href={`/napravleniya/${d.slug}/?obratno=1`} className="link mt-5 inline-flex min-h-11 items-center font-medium">Посчитать обратно: {d.titleBack} в Ростов</Link>
      </Section>
      {!d.place.inRegion && (
        <SharedSection />
      )}
      <Section tone="surface" title="Тарифы">
        <TariffsBlock />
      </Section>
    </>
  );
}
