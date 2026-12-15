import PageHeader from '@/components/PageHeader';
import { DirectionsTable } from '@/components/home-client';
import { CallStrip } from '@/components/sections';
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
        title="Направления эвакуатора из Ростова"
        intro="Цена по дорожному маршруту от центра до центра города. Другой город можно ввести в калькуляторе на главной."
      />
      <div className="wrap pb-16 md:pb-20">
        <DirectionsTable />
      </div>
      <CallStrip />
    </>
  );
}
