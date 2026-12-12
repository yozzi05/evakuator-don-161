import Breadcrumbs from '@/components/Breadcrumbs';
import Calculator from '@/components/calc/Calculator';
import HeroHeading from '@/components/HeroHeading';
import HeroPhoto from '@/components/HeroPhoto';
import { Faq, Section } from '@/components/sections';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  title: 'Попутная перевозка автомобиля на эвакуаторе из Ростова',
  description: 'Попутный эвакуатор из Ростова-на-Дону и области в другие города и обратно при гибких датах. Цена индивидуальна, рассчитайте обычную стоимость и отправьте запрос.',
  path: '/uslugi/poputnaya-perevozka/',
  image: 'suv',
});

const STEPS = [
  ['Маршрут', 'Посчитайте обычную стоимость — это ориентир.'],
  ['Срок', 'Укажите, сколько готовы ждать: от пары дней до двух недель.'],
  ['Подбор', 'Диспетчер ищет эвакуатор, который едет в вашу сторону, и называет цену.'],
  ['Решение', 'Нет подходящего рейса — можно заказать обычную перевозку.'],
];

export default function Page() {
  return (
    <>
      <Breadcrumbs items={[{ href: '/uslugi/', label: 'Услуги' }, { href: '/uslugi/poputnaya-perevozka/', label: 'Попутная перевозка' }]} />
      <Calculator
        heading={
          <HeroHeading
            title="Попутный эвакуатор"
            subtitle="Если дата перевозки не принципиальна, подберём эвакуатор, который уже едет в вашем направлении. Это может быть дешевле."
            tariff={false}
          />
        }
        media={<HeroPhoto photo="suv" />}
      />
      <Section tone="surface" title="Как это работает">
        <ol className="grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(([t, d], i) => (
            <li key={t} className="border-t border-ink pt-4">
              <p className="t-num text-[14px] text-muted">{i + 1}</p>
              <p className="mt-1 text-[18px] font-semibold">{t}</p>
              <p className="mt-1.5 text-[15px] text-ink-2">{d}</p>
            </li>
          ))}
        </ol>
      </Section>
      <Section title="Вопросы">
        <Faq
          items={[
            ['Насколько дешевле?', 'Зависит от направления и загрузки машины. Цену диспетчер назовёт после подбора — скидку заранее не обещаем.'],
            ['Попутная машина точно найдётся?', 'Не всегда. Если подходящего рейса в ваш срок нет, предложим обычную перевозку.'],
            ['Сколько придётся ждать?', 'Вы сами выбираете срок: 1–2 дня, 3–5 дней, до недели, до двух недель или свои даты.'],
          ]}
        />
      </Section>
    </>
  );
}
