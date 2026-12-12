import Link from 'next/link';
import PageHeader from '@/components/PageHeader';
import { CallStrip, TariffsBlock } from '@/components/sections';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  title: 'Цены на эвакуатор в Ростове-на-Дону и межгород',
  description: 'Межгород: 60 ₽/км в одну сторону + погрузка от 1 490 ₽ для всех видов транспорта. Цены по Ростову от 1 790 ₽, спецтехника, грузовики, доплаты и условия.',
  path: '/ceny/',
});

export default function Page() {
  return (
    <>
      <PageHeader
        crumbs={[{ href: '/ceny/', label: 'Цены' }]}
        title="Цены"
        intro={<>Все цены — «от». Окончательную стоимость диспетчер подтверждает до выезда. Маршрут можно посчитать в <Link href="/#calc" className="link text-ink">калькуляторе</Link>.</>}
      />
      <div className="wrap pb-16 md:pb-24">
        <TariffsBlock full />
      </div>
      <CallStrip />
    </>
  );
}
