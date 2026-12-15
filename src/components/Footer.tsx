import Link from 'next/link';
import { SITE } from '@/lib/site';
import { T } from '@/lib/typo';
import Logo from './Logo';

const COLS = [
  {
    title: 'Услуги',
    links: [
      ['/uslugi/mezhgorod/', 'Межгород'],
      ['/rayony/', 'По Ростову'],
      ['/uslugi/m4-don/', 'Помощь на М-4 «Дон»'],
      ['/uslugi/poputnaya-perevozka/', 'Попутная перевозка'],
      ['/uslugi/evakuaciya-posle-dtp/', 'После ДТП'],
      ['/uslugi/mototehnika/', 'Мотоциклы'],
      ['/uslugi/gazeli-i-kommercheskiy-transport/', 'Газели и грузовики'],
      ['/uslugi/spectehnika/', 'Спецтехника'],
    ],
  },
  {
    title: 'Компания',
    links: [
      ['/ceny/', 'Цены'],
      ['/napravleniya/', 'Направления'],
      ['/avtopark/', 'Автопарк'],
      ['/kontakty/', 'Контакты'],
    ],
  },
] as const;

const DOCS = [
  ['/privacy/', 'Политика обработки персональных данных'],
  ['/soglasie-na-obrabotku-personalnyh-dannyh/', 'Согласие на обработку данных'],
  ['/cookies/', 'Cookie'],
] as const;

export default function Footer() {
  return (
    <footer className="on-dark mt-auto bg-dark pb-[calc(84px+env(safe-area-inset-bottom))] text-white/75 lg:pb-0">
      <div className="wrap grid gap-10 pt-14 pb-10 md:grid-cols-12 md:pt-16">
        <div className="md:col-span-6 lg:col-span-5">
          <Logo onDark />
          <a href={SITE.phoneHref} className="tel mt-8 inline-block text-[28px] leading-none font-semibold tracking-[-0.02em] text-white md:text-[34px]">
            {SITE.phoneDisplay}
          </a>
          <p className="mt-2 text-[15px]">Круглосуточно</p>
          <p className="mt-5 max-w-[22em] text-[15px]"><T>{SITE.address}</T></p>
        </div>

        {/* десктоп и планшет: колонки */}
        {COLS.map((c, i) => (
          <nav key={c.title} aria-label={c.title} className={`hidden md:block md:col-span-3 ${i === 0 ? 'lg:col-start-7' : 'lg:col-start-10'}`}>
            <p className="text-[14px] text-white/50">{c.title}</p>
            <ul className="mt-3">
              {c.links.map(([href, label]) => (
                <li key={href}><Link href={href} className="inline-flex min-h-10 items-center text-[16px] text-white/85 hover:text-white">{label}</Link></li>
              ))}
            </ul>
          </nav>
        ))}

        {/* телефон: аккордеоны */}
        <div className="border-t border-white/12 md:hidden">
          {COLS.map((c) => (
            <details key={c.title} className="group border-b border-white/12">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between text-[17px] font-medium text-white [&::-webkit-details-marker]:hidden">
                {c.title}
                <svg className="shrink-0 transition-transform group-open:rotate-45" width="18" height="18" viewBox="0 0 24 24" aria-hidden><path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
              </summary>
              <ul className="pb-3">
                {c.links.map(([href, label]) => (
                  <li key={href}><Link href={href} className="flex min-h-11 items-center text-[16px] text-white/80">{label}</Link></li>
                ))}
              </ul>
            </details>
          ))}
        </div>
      </div>
      <div className="border-t border-white/12">
        <div className="wrap flex flex-col gap-3 py-6 text-[14px] text-white/55 lg:flex-row lg:items-center lg:justify-between">
          <p>Расчёт на сайте предварительный. Цену диспетчер подтверждает до выезда.</p>
          <ul className="flex flex-wrap gap-x-6 gap-y-1">
            {DOCS.map(([href, label]) => (
              <li key={href}><Link href={href} className="inline-flex min-h-9 items-center hover:text-white">{label}</Link></li>
            ))}
          </ul>
        </div>
        <p className="wrap pb-6 text-[13px] leading-relaxed text-white/45">
          Сайт использует cookie и сервис веб-аналитики Яндекс Метрика, чтобы понимать, как им пользуются, и улучшать работу.
          Продолжая пользоваться сайтом, вы соглашаетесь с этим. Отключить cookie можно в настройках браузера —{' '}
          <Link href="/cookies/" className="underline underline-offset-2 hover:text-white">подробнее</Link>.
        </p>
      </div>
    </footer>
  );
}
