import PageHeader from '@/components/PageHeader';
import { CallStrip, DirectionsList } from '@/components/sections';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  title: 'Направления эвакуатора из Ростова-на-Дону',
  description: 'Эвакуатор из Ростова-на-Дону в Краснодар, Москву, Волгоград, Новочеркасск, Аксай, Батайск, Азов, Чалтырь и обратно. Расчёт стоимости по маршруту.',
  path: '/napravleniya/',
});

export default function Page() {
  return (
    <>
      <PageHeader
        crumbs={[{ href: '/napravleniya/', label: 'Направления' }]}
        title="Направления"
        intro="Выберите направление — калькулятор сразу посчитает стоимость по дорожному маршруту. Любой другой город можно ввести в калькуляторе на главной."
      />
      <div className="wrap">
        <DirectionsList />
      </div>
      <CallStrip />
    </>
  );
}
