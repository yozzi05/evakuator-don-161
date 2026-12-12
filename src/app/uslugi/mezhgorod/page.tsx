import Breadcrumbs from '@/components/Breadcrumbs';
import Calculator from '@/components/calc/Calculator';
import HeroHeading from '@/components/HeroHeading';
import HeroPhoto from '@/components/HeroPhoto';
import { DirectionsList, Faq, FAQ_ITEMS, Section, SharedBlock, StepsAndPayment, TariffsBlock } from '@/components/sections';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  title: 'Межгород: перевозка авто на эвакуаторе из Ростова-на-Дону',
  description: 'Эвакуатор из Ростова-на-Дону и области в Краснодар, Москву, Волгоград и другие города и обратно. Расчёт по дорожному маршруту: 60 ₽/км в одну сторону + погрузка от 1 490 ₽.',
  path: '/uslugi/mezhgorod/',
  image: 'mercedes',
});

export default function Page() {
  return (
    <>
      <Breadcrumbs items={[{ href: '/uslugi/', label: 'Услуги' }, { href: '/uslugi/mezhgorod/', label: 'Межгород' }]} />
      <Calculator
        heading={<HeroHeading title="Межгород: эвакуатор из Ростова в другие города" subtitle="Расчёт по дорожному маршруту в одну сторону — для любого транспорта, от мотоцикла до фуры. Обратная перевозка в Ростов и область тоже возможна." />}
        media={<HeroPhoto photo="mercedes" />}
      />
      <Section id="tarif" title="Как считается цена">
        <TariffsBlock />
      </Section>
      <Section id="napravleniya" tone="surface" title="Популярные направления">
        <DirectionsList />
      </Section>
      <Section id="poputno" title="Попутная перевозка при гибких датах">
        <SharedBlock />
      </Section>
      <Section id="etapy" tone="surface" title="Этапы и оплата">
        <StepsAndPayment />
      </Section>
      <Section id="faq" title="Вопросы о межгороде">
        <Faq items={FAQ_ITEMS.slice(0, 5)} />
      </Section>
    </>
  );
}
