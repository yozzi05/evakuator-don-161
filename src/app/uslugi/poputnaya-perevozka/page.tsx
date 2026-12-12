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

export default function Page() {
  return (
    <>
      <Breadcrumbs items={[{ href: '/uslugi/', label: 'Услуги' }, { href: '/uslugi/poputnaya-perevozka/', label: 'Попутная перевозка' }]} />
      <Calculator
        heading={
          <HeroHeading
            title="Попутная перевозка автомобиля"
            subtitle="Если даты гибкие, подберём эвакуатор, который уже едет в нужную сторону. Посчитайте маршрут и нажмите «Подобрать попутный эвакуатор»."
            priceLine={false}
          />
        }
        media={<HeroPhoto photo="suv" />}
      />
      <Section title="Как это работает">
        <ol className="divided max-w-[820px] border-y border-line">
          <li className="py-4"><b>1. Обычный расчёт.</b> Калькулятор показывает стандартную цену — она служит ориентиром.</li>
          <li className="py-4"><b>2. Срок ожидания.</b> Выберите, сколько готовы ждать: 1–2 дня, 3–5 дней, до недели, до двух недель или свои даты.</li>
          <li className="py-4"><b>3. Подбор.</b> Диспетчер ищет эвакуатор, который едет в нужном направлении, и называет индивидуальную цену.</li>
          <li className="py-4"><b>4. Решение за вами.</b> Если попутной машины в нужный срок нет, можно заказать обычную перевозку.</li>
        </ol>
      </Section>
      <Section tone="surface" title="Вопросы">
        <Faq
          items={[
            ['Насколько дешевле?', 'Зависит от направления и загрузки машины. Цену называет диспетчер после подбора — заранее размер скидки не обещаем.'],
            ['Гарантируете ли вы попутную машину?', 'Нет. Мы проверяем варианты в выбранный срок; если подходящего рейса нет, предложим обычную перевозку.'],
            ['Нужно ли заново вводить данные?', 'Нет. Маршрут, расстояние, доплаты и обычная цена автоматически попадают в заявку.'],
          ]}
        />
      </Section>
    </>
  );
}
