import Link from 'next/link';
import { SITE } from '@/lib/site';

const COLS = [
  {
    title: 'Услуги',
    links: [
      ['/uslugi/mezhgorod/', 'Межгород'],
      ['/uslugi/poputnaya-perevozka/', 'Попутная перевозка'],
      ['/uslugi/m4-don/', 'Помощь на М-4 «Дон»'],
      ['/rayony/', 'Ростов и область'],
      ['/napravleniya/', 'Направления'],
    ],
  },
  {
    title: 'Компания',
    links: [
      ['/ceny/', 'Цены'],
      ['/avtopark/', 'Автопарк'],
      ['/uslugi/', 'Все услуги'],
      ['/kontakty/', 'Контакты'],
    ],
  },
  {
    title: 'Документы',
    links: [
      ['/privacy/', 'Политика обработки персональных данных'],
      ['/soglasie-na-obrabotku-personalnyh-dannyh/', 'Согласие на обработку персональных данных'],
      ['/cookies/', 'Правила cookie'],
    ],
  },
] as const;

export default function Footer() {
  return (
    <footer className="mt-auto bg-ink pb-24 text-white/80 lg:pb-0">
      <div className="wrap grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1.2fr]">
        <div>
          <p className="text-lg font-bold text-white">{SITE.name}</p>
          <p className="mt-2 text-[15px]">Эвакуатор из Ростова-на-Дону и Ростовской области в другие города и обратно. По Ростову и на трассе М-4 «Дон».</p>
          <a href={SITE.phoneHref} className="mt-4 inline-flex min-h-12 items-center text-xl font-bold text-white">{SITE.phoneDisplay}</a>
          <p className="text-[15px]">{SITE.hours}</p>
          <p className="mt-2 text-[15px]">{SITE.address}</p>
        </div>
        {COLS.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <p className="mb-2 font-semibold text-white">{c.title}</p>
            <ul>
              {c.links.map(([href, label]) => (
                <li key={href}><Link href={href} className="inline-flex min-h-11 items-center text-[15px] hover:text-white">{label}</Link></li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-white/10">
        <p className="wrap py-4 text-sm text-white/60">Расчёт на сайте предварительный: итоговую стоимость диспетчер подтверждает до выезда.</p>
      </div>
    </footer>
  );
}
