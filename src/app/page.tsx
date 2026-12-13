import Link from 'next/link';
import Calculator from '@/components/calc/Calculator';
import HeroHeading from '@/components/HeroHeading';
import HeroPhoto from '@/components/HeroPhoto';
import { DirectionsTable, Gallery, TariffsPreview } from '@/components/home-client';
import { BusinessBlock, CityAndHighway, Faq, Section, SharedSection, StepsAndPayment } from '@/components/sections';
import { GALLERY_HOME } from '@/lib/gallery';
import { pageMeta } from '@/lib/seo';
import { SITE } from '@/lib/site';
import { PhoneIcon } from '@/components/icons';

export const metadata = {
  ...pageMeta({
    title: 'Эвакуатор по Ростову и между городами — 60 ₽/км',
    description:
      'Перевозка автомобилей и спецтехники на эвакуаторе из Ростова-на-Дону и области в другие города и обратно. 60 ₽/км в одну сторону, погрузка от 1 490 ₽. По Ростову — от 1 790 ₽. Круглосуточно.',
    path: '/',
  }),
  title: { absolute: 'Эвакуатор по Ростову и между городами — 60 ₽/км | Эвакуатор-Дон-161' },
};

export default function Home() {
  return (
    <>
      <Calculator
        heading={
          <HeroHeading
            title="Эвакуатор по Ростову и между городами"
            subtitle="Перевезём автомобиль из Ростова и области в другой город или обратно."
            extra={
              <a href={SITE.phoneHref} className="btn-primary mt-4 h-[48px] w-full sm:mt-6 sm:h-[52px] sm:w-auto lg:mt-8">
                <PhoneIcon size={20} />
                <span>Позвонить</span>
                <span className="tel font-medium max-[359px]:hidden">{SITE.phoneDisplay}</span>
              </a>
            }
          />
        }
        media={<HeroPhoto photo="mercedes" />}
      />

      <Section id="napravleniya" title="Популярные направления" aside={<Link href="/napravleniya/" className="link text-[15px] text-ink-2">Все направления</Link>}>
        <DirectionsTable />
      </Section>

      <SharedSection />

      <CityAndHighway />

      <Section id="tehnika" tone="surface" title="Что перевозим" intro="Легковые, грузовые, мототехнику и спецтехнику. На фото — наши рейсы.">
        <Gallery items={GALLERY_HOME} />
      </Section>

      <Section id="tarify" title="Тарифы" aside={<Link href="/ceny/" className="link text-[15px] text-ink-2">Все тарифы</Link>}>
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8"><TariffsPreview /></div>
          <div className="lg:col-span-3 lg:col-start-10">
            <p className="text-[15px] text-ink-2">Доплаты — только за сложную погрузку, заблокированные колёса и перегрузку. ДТП и сложный подъезд не меняют цену.</p>
            <Link href="/ceny/" className="btn-outline mt-5">Все тарифы</Link>
          </div>
        </div>
      </Section>

      <Section id="etapy" tone="surface" title="Как проходит перевозка">
        <StepsAndPayment />
      </Section>

      <Section id="biznesu" title="Для бизнеса">
        <BusinessBlock />
      </Section>

      <Section id="faq" tone="surface" title="Частые вопросы">
        <Faq />
      </Section>
    </>
  );
}
