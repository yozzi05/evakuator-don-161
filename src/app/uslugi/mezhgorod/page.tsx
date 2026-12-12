import Link from 'next/link';
import Breadcrumbs from '@/components/Breadcrumbs';
import Calculator from '@/components/calc/Calculator';
import HeroHeading from '@/components/HeroHeading';
import HeroPhoto from '@/components/HeroPhoto';
import { DirectionsTable } from '@/components/home-client';
import { Faq, FAQ_ITEMS, Section, SharedSection, StepsAndPayment, TariffsBlock } from '@/components/sections';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  title: 'Межгород: перевозка авто на эвакуаторе из Ростова-на-Дону',
  description: 'Эвакуатор из Ростова-на-Дону и области в Краснодар, Москву, Волгоград и другие города и обратно. Расчёт по дорожному маршруту: 60 ₽/км в одну сторону + погрузка от 1 490 ₽.',
  path: '/uslugi/mezhgorod/',
  image: 'minibus',
});

export default function Page() {
  return (
    <>
      <Breadcrumbs items={[{ href: '/uslugi/', label: 'Услуги' }, { href: '/uslugi/mezhgorod/', label: 'Межгород' }]} />
      <Calculator
        heading={<HeroHeading title="Эвакуатор из Ростова в другие города" subtitle="Считаем по дороге в одну сторону, для любого транспорта. Обратно в Ростов тоже возим." />}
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
