import Link from 'next/link';
import PageHeader from '@/components/PageHeader';
import { CallStrip, Section, TariffsBlock } from '@/components/sections';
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
        intro={<>Все цены — «от». Итоговую стоимость диспетчер подтверждает до выезда. Посчитать маршрут можно в <Link href="/#calc" className="font-semibold text-ink underline">калькуляторе</Link>.</>}
      />
      <Section title="Тарифы и доплаты">
        <TariffsBlock full />
      </Section>
      <CallStrip />
    </>
  );
}
