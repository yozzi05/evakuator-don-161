import Calculator from '@/components/calc/Calculator';
import HeroHeading from '@/components/HeroHeading';
import HeroPhoto from '@/components/HeroPhoto';
import {
  BusinessBlock, ContactsBlock, DirectionsList, Faq, Gallery, HelpBlock, Section, SharedBlock, StepsAndPayment, TariffsBlock,
} from '@/components/sections';
import { pageMeta } from '@/lib/seo';

export const metadata = {
  ...pageMeta({
    title: 'Эвакуатор из Ростова-на-Дону в другой город — 60 ₽/км',
    description:
      'Перевозка автомобилей и спецтехники на эвакуаторе из Ростова-на-Дону и области в другие города и обратно. 60 ₽/км в одну сторону + погрузка от 1 490 ₽. Диспетчер 24/7.',
    path: '/',
  }),
  title: { absolute: 'Эвакуатор из Ростова-на-Дону в другой город — 60 ₽/км | Эвакуатор-Дон-161' },
};

export default function Home() {
  return (
    <>
      <Calculator
        heading={
          <HeroHeading
            title="Эвакуатор из Ростова-на-Дону в другой город"
            subtitle="Заберём машину в Ростове или области. Можно заказать и обратную перевозку в регион."
          />
        }
        media={<HeroPhoto />}
      />

      <Section id="napravleniya" eyebrow="Направления" title="Из Ростова и обратно в регион" intro="Популярные направления. Цена считается по реальному маршруту в калькуляторе — выберите город, чтобы увидеть расчёт.">
        <DirectionsList />
      </Section>

      <Section id="poputno" tone="surface" eyebrow="Попутная перевозка" title="Гибкие даты — шанс сэкономить">
        <SharedBlock />
      </Section>

      <Section id="pomosh" eyebrow="Ростов и трасса" title="Помощь в Ростове и на М-4 «Дон»">
        <HelpBlock />
      </Section>

      <Section id="tehnika" tone="surface" eyebrow="Автопарк" title="Наша техника в работе">
        <Gallery />
      </Section>

      <Section id="etapy" title="Как проходит перевозка и оплата">
        <StepsAndPayment />
      </Section>

      <Section id="tarify" tone="surface" eyebrow="Цены" title="Тарифы">
        <TariffsBlock />
      </Section>

      <Section id="biznesu" title="Для бизнеса" intro="Для автосервисов, салонов, страховых компаний и таксопарков.">
        <BusinessBlock />
      </Section>

      <Section id="faq" tone="surface" title="Частые вопросы">
        <Faq />
      </Section>

      <Section id="kontakty" title="Контакты">
        <ContactsBlock />
      </Section>
    </>
  );
}
