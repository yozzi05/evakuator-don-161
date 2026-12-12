import Breadcrumbs from '@/components/Breadcrumbs';
import Calculator from '@/components/calc/Calculator';
import HeroHeading from '@/components/HeroHeading';
import HeroPhoto from '@/components/HeroPhoto';
import { DirectionsTable } from '@/components/home-client';
import { Section } from '@/components/sections';
import { pageMeta } from '@/lib/seo';
import { ROSTOV_DISTRICTS } from '@/lib/site';

export const metadata = pageMeta({
  title: 'Эвакуатор по Ростову-на-Дону и области — районы',
  description: 'Эвакуатор во всех районах Ростова-на-Дону: Ворошиловский, Железнодорожный, Кировский, Ленинский, Октябрьский, Первомайский, Пролетарский, Советский. Цена от 1 790 ₽.',
  path: '/rayony/',
  image: 'kia',
});

export default function Page() {
  return (
    <>
      <Breadcrumbs items={[{ href: '/rayony/', label: 'По Ростову' }]} />
      <Calculator
        initialMode="city"
        heading={
          <HeroHeading
            title="Эвакуатор по Ростову-на-Дону"
            subtitle="Доставим автомобиль в сервис, на шиномонтаж, стоянку или по вашему адресу."
            tariff="city"
          />
        }
        media={<HeroPhoto photo="kia" />}
      />
      <Section tone="surface" title="Районы Ростова" intro="Работаем во всех районах. Подача — 15–20 минут, если есть свободная машина.">
        <ul className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-4">
          {ROSTOV_DISTRICTS.map((d) => <li key={d} className="border-b border-line py-3.5 text-[17px] font-medium">{d}</li>)}
        </ul>
      </Section>
      <Section title="Города области" intro="Между Ростовом и городами области — межгородской тариф: 60 ₽/км в одну сторону плюс погрузка от 1 490 ₽.">
        <DirectionsTable />
      </Section>
    </>
  );
}
