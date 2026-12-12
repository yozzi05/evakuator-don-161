import Link from 'next/link';
import PageHeader from '@/components/PageHeader';
import { CallStrip } from '@/components/sections';
import { pageMeta } from '@/lib/seo';
import { formatRub, INTERCITY } from '@/lib/pricing';

export const metadata = pageMeta({
  title: 'Услуги эвакуатора в Ростове-на-Дону и межгород',
  description: 'Межгородская перевозка автомобилей из Ростова-на-Дону, попутная перевозка, эвакуатор по Ростову и области, помощь на трассе М-4 «Дон». Диспетчер 24/7.',
  path: '/uslugi/',
});

const SERVICES = [
  { href: '/uslugi/mezhgorod/', title: 'Межгород', text: `Из Ростова и области в другие города и обратно. ${INTERCITY.perKm} ₽/км в одну сторону + погрузка от ${formatRub(INTERCITY.loading)}.` },
  { href: '/uslugi/poputnaya-perevozka/', title: 'Попутная перевозка', text: 'При гибких датах подберём эвакуатор, который уже едет в вашу сторону. Цена индивидуальна.' },
  { href: '/rayony/', title: 'По Ростову и области', text: 'В сервис, на шиномонтаж, стоянку или по адресу. Цена по типу транспорта — от 1 790 ₽.' },
  { href: '/uslugi/m4-don/', title: 'Помощь на М-4 «Дон»', text: 'Звонок в одно нажатие, передача километра, направления, ориентира или координат.' },
  { href: '/ceny/', title: 'Спецтехника и грузовики', text: 'Погрузчики, мини-экскаваторы, тракторы, грузовики, бытовки, эвакуатор-манипулятор.' },
];

export default function Page() {
  return (
    <>
      <PageHeader crumbs={[{ href: '/uslugi/', label: 'Услуги' }]} title="Услуги эвакуатора" intro="Главное направление — перевозка из Ростова-на-Дону и Ростовской области в другие города и обратно." />
      <div className="wrap">
        <ul className="divided border-y border-line">
          {SERVICES.map((s) => (
            <li key={s.href}>
              <Link href={s.href} className="group flex flex-col gap-1 py-5 sm:flex-row sm:items-baseline sm:gap-8">
                <span className="text-xl font-bold group-hover:text-accent-hover sm:w-72 sm:shrink-0">{s.title}</span>
                <span className="text-ink-2">{s.text}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <CallStrip />
    </>
  );
}
