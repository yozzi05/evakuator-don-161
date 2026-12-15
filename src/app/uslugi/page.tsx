import Link from 'next/link';
import PageHeader from '@/components/PageHeader';
import { CallStrip } from '@/components/sections';
import { ArrowRight } from '@/components/icons';
import { pageMeta } from '@/lib/seo';
import { formatRub, INTERCITY } from '@/lib/pricing';
import { SERVICES as VEHICLES } from '@/lib/services';

export const metadata = pageMeta({
  title: 'Услуги эвакуатора в Ростове-на-Дону и межгород',
  description: 'Межгородская перевозка автомобилей из Ростова-на-Дону, попутная перевозка, эвакуатор по Ростову и области, помощь на трассе М-4 «Дон». Диспетчер 24/7.',
  path: '/uslugi/',
});

const SERVICES = [
  { href: '/uslugi/mezhgorod/', title: 'Межгород', text: `Из Ростова и области в другие города и обратно. ${INTERCITY.perKm}\u00a0₽/км в одну сторону, погрузка от ${formatRub(INTERCITY.loading)}.` },
  { href: '/uslugi/poputnaya-perevozka/', title: 'Попутная перевозка', text: 'Если дата не принципиальна, подберём эвакуатор, который уже едет в вашу сторону.' },
  { href: '/rayony/', title: 'По Ростову', text: 'В сервис, на стоянку или по вашему адресу. От 1\u00a0790\u00a0₽.' },
  { href: '/uslugi/m4-don/', title: 'Помощь на М-4 «Дон»', text: 'Отправьте километр трассы или геопозицию — диспетчер перезвонит.' },
  ...VEHICLES.map((v) => ({ href: `/uslugi/${v.slug}/`, title: v.nav, text: v.intro })),
];

export default function Page() {
  return (
    <>
      <PageHeader crumbs={[{ href: '/uslugi/', label: 'Услуги' }]} title="Услуги эвакуатора в Ростове-на-Дону" intro="Перевозим из Ростова и области в другие города и обратно, работаем по городу и на трассе М-4." />
      <div className="wrap pb-16">
        <ul className="rule border-y border-line">
          {SERVICES.map((s) => (
            <li key={s.href}>
              <Link href={s.href} className="group grid gap-1 py-6 md:grid-cols-[320px_minmax(0,1fr)_24px] md:items-baseline md:gap-8">
                <span className="text-[22px] font-semibold tracking-[-0.01em]">{s.title}</span>
                <span className="text-ink-2">{s.text}</span>
                <ArrowRight className="hidden text-muted transition-transform group-hover:translate-x-1 group-hover:text-ink md:block" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <CallStrip />
    </>
  );
}
