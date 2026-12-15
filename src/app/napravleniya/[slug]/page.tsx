import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import Breadcrumbs from '@/components/Breadcrumbs';
import Calculator from '@/components/calc/Calculator';
import DirectionCalc from '@/components/calc/DirectionCalc';
import HeroHeading from '@/components/HeroHeading';
import HeroPhoto from '@/components/HeroPhoto';
import { DirectionLinks, Faq, PriceList, Section, ServiceJsonLd, SharedSection } from '@/components/sections';
import { DIRECTIONS, findDirection, type Direction } from '@/lib/directions';
import { calcIntercity, formatRub, INTERCITY } from '@/lib/pricing';
import { pageMeta } from '@/lib/seo';
import { ROSTOV_POINT } from '@/lib/site';

export function generateStaticParams() {
  return DIRECTIONS.map((d) => ({ slug: d.slug }));
}

/** Пригороды ищут как «эвакуатор Батайск», дальние города — как «эвакуатор Ростов Краснодар». */
function texts(d: Direction) {
  const there = calcIntercity(d.km.there);
  const back = calcIntercity(d.km.back);
  const price = formatRub(there.total!);
  const km = `${there.distanceKm} км`;
  const near = d.place.inRegion;
  return {
    there,
    back,
    price,
    km,
    near,
    title: near ? `Эвакуатор ${d.where} — от ${price}, круглосуточно` : `Эвакуатор Ростов-на-Дону — ${d.place.label}: от ${price}`,
    h1: near ? `Эвакуатор ${d.where}` : `Эвакуатор из Ростова-на-Дону ${d.title}`,
    subtitle: near ? `Из Ростова ${d.title}, ${d.titleBack} в Ростов и другие города.` : `Обратно — ${d.titleBack} в Ростов — тоже возим.`,
    description: near
      ? `Вызвать эвакуатор ${d.where}: ${km} от Ростова, от ${price}. Перевозка ${d.titleBack} в Ростов и другие города. Диспетчер 24/7, расчёт цены онлайн.`
      : `Перевозка авто на эвакуаторе из Ростова ${d.title} и обратно: ${km}, от ${price}. Цена в одну сторону, расчёт онлайн, диспетчер 24/7.`,
  };
}

function faq(d: Direction): [string, string][] {
  const t = texts(d);
  const cost: [string, string] = [
    `Сколько стоит эвакуатор из Ростова ${d.title}?`,
    `От ${t.price}: ${t.km} по дороге в одну сторону и погрузка от ${formatRub(INTERCITY.loading)}. Обратный пробег не оплачивается. Окончательную цену диспетчер называет до выезда.`,
  ];
  if (t.near) {
    return [
      cost,
      [`Можно вызвать эвакуатор, если машина сломалась ${d.where}?`, 'Да. Назовите диспетчеру адрес или отправьте геопозицию. Отвезём в Ростов, в сервис или в другой город.'],
      [`Сколько ждать эвакуатор ${d.where}?`, 'Время зависит от того, где сейчас свободная машина. Диспетчер назовёт его при звонке.'],
      [`Можно ${d.titleBack} сразу в другой город?`, 'Да. Укажите в калькуляторе, откуда и куда, — цена посчитается по дорожному маршруту.'],
    ];
  }
  return [
    cost,
    [`Можно перевезти машину ${d.titleBack} в Ростов?`, `Да, от ${formatRub(t.back.total!)}. Возможность и время подачи ${d.where} согласует диспетчер.`],
    ['Можно ли дешевле?', 'Если даты гибкие, запросите попутный эвакуатор. Цену назовёт диспетчер, когда найдёт подходящую машину.'],
    ['Тариф зависит от типа машины?', 'Нет, межгород считается одинаково для легковых, кроссоверов, мотоциклов и техники. Если масса больше 5 т, диспетчер подберёт платформу.'],
  ];
}

export async function generateMetadata({ params }: PageProps<'/napravleniya/[slug]'>) {
  const d = findDirection((await params).slug);
  if (!d) return {};
  const t = texts(d);
  return pageMeta({ title: t.title, description: t.description, path: `/napravleniya/${d.slug}/` });
}

export default async function Page({ params }: PageProps<'/napravleniya/[slug]'>) {
  const d = findDirection((await params).slug);
  if (!d) notFound();
  const t = texts(d);
  const path = `/napravleniya/${d.slug}/`;
  const heading = <HeroHeading title={t.h1} subtitle={t.subtitle} />;
  const headingBack = <HeroHeading title={`Эвакуатор ${d.titleBack} в Ростов-на-Дону`} subtitle="Заберём машину и привезём в Ростов или область." />;
  const media = <HeroPhoto photo="mercedes" />;
  const others = DIRECTIONS.filter((x) => x.slug !== d.slug && x.place.inRegion === t.near);
  return (
    <>
      <Breadcrumbs items={[{ href: '/napravleniya/', label: 'Направления' }, { href: path, label: `Ростов — ${d.place.label}` }]} />
      <Suspense fallback={<Calculator heading={heading} media={media} initialFrom={ROSTOV_POINT} initialTo={d.place} autoCalc />}>
        <DirectionCalc place={d.place} rostov={ROSTOV_POINT} heading={heading} headingBack={headingBack} media={media} />
      </Suspense>
      <Section title={`Цена эвакуатора Ростов — ${d.place.label}`} intro={d.intro}>
        <PriceList
          rows={[
            [`Из Ростова ${d.title}, ${t.km}`, `от ${t.price}`],
            [`${d.titleBack[0].toUpperCase()}${d.titleBack.slice(1)} в Ростов, ${t.back.distanceKm} км`, `от ${formatRub(t.back.total!)}`],
            ['Туда, два колеса заблокированы', `от ${formatRub(calcIntercity(d.km.there, { blockedWheels: 2 }).total!)}`],
            ['Туда, сложная погрузка: гараж, кювет', `от ${formatRub(calcIntercity(d.km.there, { complexLoading: true }).total!)}`],
          ]}
        />
        <p className="t-small mt-3">Расстояние — по дороге, от центра до центра. Окончательную цену диспетчер подтверждает до выезда.</p>
        <Link href={`${path}?obratno=1`} className="link mt-4 inline-flex min-h-11 items-center font-medium">Посчитать обратно: {d.titleBack} в Ростов</Link>
      </Section>
      <Section tone="surface" title="Маршрут и условия">
        <ul className="rule max-w-[820px] border-y border-line">
          <li className="py-4">{d.road}</li>
          {d.notes.map((n) => <li key={n} className="py-4">{n}</li>)}
        </ul>
      </Section>
      {!t.near && <SharedSection />}
      <Section title="Вопросы о перевозке">
        <Faq items={faq(d)} />
      </Section>
      <Section tone="surface" title={t.near ? 'Другие города области' : 'Другие направления'}>
        <DirectionLinks
          items={others.map((x) => {
            const o = texts(x);
            return { href: `/napravleniya/${x.slug}/`, label: o.near ? o.h1 : `Ростов — ${x.place.label}`, note: `${o.km}, от ${o.price}` };
          })}
        />
      </Section>
      <ServiceJsonLd name={t.h1} description={t.description} path={path} priceFrom={t.there.total!} area={['Ростов-на-Дону', d.place.label]} />
    </>
  );
}
