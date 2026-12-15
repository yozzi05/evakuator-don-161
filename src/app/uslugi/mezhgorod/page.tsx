import Link from 'next/link';
import Breadcrumbs from '@/components/Breadcrumbs';
import Calculator from '@/components/calc/Calculator';
import HeroHeading from '@/components/HeroHeading';
import HeroPhoto from '@/components/HeroPhoto';
import { DirectionsTable } from '@/components/home-client';
import { Faq, FAQ_ITEMS, Section, SharedSection, StepsAndPayment, TariffsBlock } from '@/components/sections';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  title: 'Эвакуатор межгород из Ростова-на-Дону — цена от 60 ₽/км',
  description: 'Междугородний эвакуатор из Ростова: Краснодар, Москва, Волгоград и другие города. От 60 ₽/км в одну сторону, погрузка от 1 490 ₽. Расчёт цены онлайн, 24/7.',
  path: '/uslugi/mezhgorod/',
  image: 'minibus',
});

export default function Page() {
  return (
    <>
      <Breadcrumbs items={[{ href: '/uslugi/', label: 'Услуги' }, { href: '/uslugi/mezhgorod/', label: 'Межгород' }]} />
      <Calculator
        heading={<HeroHeading title="Эвакуатор межгород из Ростова-на-Дону" subtitle="Считаем по дороге в одну сторону, для любого транспорта. Обратно в Ростов тоже возим." />}
        media={<HeroPhoto photo="mercedes" />}
      />
      <Section id="tarif" tone="surface" title="Как считается цена">
        <TariffsBlock />
      </Section>
      <Section id="napravleniya" title="Популярные направления" aside={<Link href="/napravleniya/" className="link text-[15px] text-ink-2">Все направления</Link>}>
        <DirectionsTable />
      </Section>
      <SharedSection />
      <Section id="etapy" title="Как проходит перевозка">
        <StepsAndPayment />
      </Section>
      <Section id="faq" tone="surface" title="Вопросы о межгороде">
        <Faq items={FAQ_ITEMS.slice(0, 5)} />
      </Section>
    </>
  );
}
