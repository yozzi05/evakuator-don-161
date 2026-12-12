import Breadcrumbs from '@/components/Breadcrumbs';
import Calculator from '@/components/calc/Calculator';
import HeroHeading from '@/components/HeroHeading';
import HeroPhoto from '@/components/HeroPhoto';
import { DirectionsList, Section } from '@/components/sections';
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
      <Breadcrumbs items={[{ href: '/rayony/', label: 'Ростов и область' }]} />
      <Calculator
        initialMode="city"
        heading={
          <HeroHeading
            title="Эвакуатор по Ростову-на-Дону и области"
            subtitle="Доставим машину в сервис, на шиномонтаж, стоянку или по адресу. По Ростову цена зависит от типа транспорта, в населённые пункты области — по межгородскому тарифу."
            priceLine={false}
          />
        }
        media={<HeroPhoto photo="kia" />}
      />
      <Section title="Районы Ростова-на-Дону" intro="Работаем во всех районах города. Ориентир подачи — 15–20 минут, только по Ростову и при наличии свободной машины.">
        <ul className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-4">
          {ROSTOV_DISTRICTS.map((d) => <li key={d} className="border-b border-line py-3 text-[17px] font-medium">{d} район</li>)}
        </ul>
      </Section>
      <Section tone="surface" title="Куда доставим">
        <ul className="grid gap-x-8 sm:grid-cols-2">
          {['В автосервис или к официальному дилеру', 'На шиномонтаж', 'На стоянку', 'По любому адресу в городе'].map((x) => <li key={x} className="border-b border-line py-3 text-[17px]">{x}</li>)}
        </ul>
      </Section>
      <Section title="Населённые пункты области" intro="Перевозка между Ростовом и городами области считается по межгородскому тарифу: 60 ₽/км в одну сторону + погрузка от 1 490 ₽.">
        <DirectionsList />
      </Section>
    </>
  );
}
