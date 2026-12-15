import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { CITY_CATEGORIES, CITY_FROM, CITY_GROUPS, CONDITIONS, formatRub, INTERCITY, SURCHARGES } from '@/lib/pricing';
import { PHOTOS } from '@/lib/photos';
import { SITE } from '@/lib/site';
import { T } from '@/lib/typo';
import JsonLd from './JsonLd';
import { ArrowRight, PhoneIcon } from './icons';
import { SendLocationButton, SharedButton } from './home-client';

/** Раздел: заголовок слева, необязательный текст и действие справа, содержимое ниже. */
export function Section({
  id, title, intro, aside, children, tone = 'white', className = '',
}: { id?: string; title: string; intro?: ReactNode; aside?: ReactNode; children: ReactNode; tone?: 'white' | 'surface'; className?: string }) {
  return (
    <section id={id} className={`py-14 md:py-20 lg:py-24 ${tone === 'surface' ? 'bg-surface' : ''} ${className}`} aria-labelledby={id ? `${id}-h` : undefined}>
      <div className="wrap">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between md:gap-10">
          <div className="max-w-[760px]">
            <h2 id={id ? `${id}-h` : undefined} className="t-h2"><T>{title}</T></h2>
            {intro && <div className="t-lead mt-3 md:mt-4">{intro}</div>}
          </div>
          {aside && <div className="shrink-0">{aside}</div>}
        </div>
        <div className="mt-8 md:mt-10">{children}</div>
      </div>
    </section>
  );
}

/* ---------- попутный эвакуатор: графитовая секция с фото ---------- */

export function SharedSection({ withButton = true }: { withButton?: boolean }) {
  const p = PHOTOS.minibus;
  return (
    <section id="poputno" aria-labelledby="poputno-h" className="on-dark bg-dark text-white">
      <div className="wrap grid items-center gap-8 py-14 md:py-20 lg:grid-cols-12 lg:gap-14 lg:py-24">
        <div className="lg:col-span-5">
          <h2 id="poputno-h" className="t-h2 text-white">Попутный эвакуатор</h2>
          <p className="mt-4 max-w-[30em] text-[17px] leading-relaxed text-white/75 lg:text-[18px]">
            Если дата перевозки не принципиальна, подберём эвакуатор, который уже едет в вашем направлении. Это может быть дешевле.
          </p>
          {withButton && (
            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
              <SharedButton />
              <Link href="/uslugi/poputnaya-perevozka/" className="link inline-flex min-h-11 items-center text-white/80 hover:text-white">Как это работает</Link>
            </div>
          )}
        </div>
        <div className="lg:col-span-7">
          <Image src={p.src} alt={p.alt} width={p.w} height={p.h} sizes="(min-width:1024px) 58vw, 100vw" className="aspect-[4/3] h-auto w-full rounded-[var(--radius-photo)] object-cover md:aspect-[16/10]" style={{ objectPosition: p.position }} />
        </div>
      </div>
    </section>
  );
}

/* ---------- Ростов и трасса М-4: два сценария ---------- */

export function CityAndHighway() {
  return (
    <section id="pomosh" aria-label="Ростов и трасса М-4" className="py-14 md:py-20 lg:py-24">
      <div className="wrap grid gap-12 md:grid-cols-2 md:gap-0">
        <div className="md:pr-10 lg:pr-16">
          <h2 className="t-h2">По Ростову</h2>
          <p className="t-num mt-5 text-[30px] leading-none font-semibold tracking-[-0.03em] lg:text-[36px]">от&nbsp;{formatRub(CITY_FROM)}</p>
          <p className="mt-5 max-w-[30em] text-ink-2">Доставим автомобиль в сервис, на стоянку или по вашему адресу.</p>
          <p className="t-small mt-2">Подача — 15–20 минут, если есть свободная машина. Только по Ростову.</p>
          <Link href="/rayony/" className="btn-primary mt-8">Вызвать эвакуатор</Link>
        </div>
        <div className="border-t border-line pt-12 md:border-t-0 md:border-l md:pt-0 md:pl-10 lg:pl-16">
          <h2 className="t-h2">Трасса М-4 «Дон»</h2>
          <p className="mt-5 max-w-[30em] text-ink-2">Укажите километр трассы или отправьте своё местоположение диспетчеру.</p>
          <div className="mt-8"><SendLocationButton /></div>
          <Link href="/uslugi/m4-don/" className="link mt-2 inline-flex min-h-10 items-center text-[15px] text-muted">Указать километр и ориентир</Link>
        </div>
      </div>
    </section>
  );
}

/* ---------- как проходит перевозка ---------- */

export function StepsAndPayment() {
  const steps = [
    ['Расчёт', 'На сайте или по телефону, круглосуточно.'],
    ['Подтверждение', 'Диспетчер уточняет детали и называет цену до выезда.'],
    ['Погрузка', 'Водитель грузит и закрепляет машину на платформе.'],
    ['Доставка', 'Вы принимаете машину и оплачиваете.'],
  ];
  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <ol className="grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:col-span-8 lg:grid-cols-4">
        {steps.map(([t, d], i) => (
          <li key={t} className="border-t border-ink pt-4">
            <p className="t-num text-[14px] text-muted">{i + 1}</p>
            <p className="mt-1 text-[18px] font-semibold">{t}</p>
            <p className="mt-1.5 text-[15px] text-ink-2">{d}</p>
          </li>
        ))}
      </ol>
      <div className="border-t border-line pt-4 lg:col-span-4">
        <p className="text-[14px] text-muted">Оплата</p>
        <p className="mt-1 text-[18px] font-semibold">Наличными, картой или по безналу</p>
        <p className="mt-1.5 text-[15px] text-ink-2">Документы об оплате — по запросу. Для компаний — договор и закрывающие документы.</p>
      </div>
    </div>
  );
}

/* ---------- полный прайс ---------- */

export function TariffsBlock({ full }: { full?: boolean }) {
  const cats = full ? CITY_CATEGORIES : CITY_CATEGORIES.filter((c) => ['car-light', 'car-heavy', 'crossover', 'suv', 'minibus', 'gazel-van', 'truck-7', 'semi'].includes(c.id));
  return (
    <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
      <div className="lg:col-span-5">
        <h3 className="t-h3">Межгород</h3>
        <p className="mt-3 text-ink-2">Один тариф для любого транспорта — от мотоцикла до фуры, в том числе между городами области.</p>
        <dl className="rule mt-5 border-y border-line">
          <Row k="Километр пути в одну сторону" v={`${INTERCITY.perKm} ₽`} />
          <Row k="Погрузка" v={`от ${formatRub(INTERCITY.loading)}`} />
          <Row k="100 км пути" v={`от ${formatRub(100 * INTERCITY.perKm + INTERCITY.loading)}`} />
          <Row k="500 км пути" v={`от ${formatRub(500 * INTERCITY.perKm + INTERCITY.loading)}`} />
          <Row k="Минимальная сумма, обратный пробег" v="нет" />
        </dl>
        <p className="t-small mt-3">Свыше 5 т считаем так же, платформу подбираем по массе и габаритам.</p>
      </div>
      <div className="lg:col-span-7">
        <h3 className="t-h3">По Ростову</h3>
        <p className="mt-3 text-ink-2">Цена по типу транспорта, без километража и отдельной погрузки.</p>
        {full ? (
          CITY_GROUPS.map((g) => (
            <div key={g} className="mt-6">
              <p className="text-[14px] font-medium text-muted">{g}</p>
              <dl className="rule mt-1 border-y border-line">
                {CITY_CATEGORIES.filter((c) => c.group === g).map((c) => <Row key={c.id} k={c.label} v={c.price ? `от ${formatRub(c.price)}` : 'договорная'} />)}
              </dl>
            </div>
          ))
        ) : (
          <dl className="rule mt-5 border-y border-line">
            {cats.map((c) => <Row key={c.id} k={c.label} v={c.price ? `от ${formatRub(c.price)}` : 'договорная'} />)}
          </dl>
        )}
      </div>
      {full && (
        <div className="grid gap-12 lg:col-span-12 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7 lg:col-start-6">
            <h3 className="t-h3">Доплаты</h3>
            <dl className="rule mt-5 border-y border-line">
              <Row k="Сложная погрузка: гараж, кювет" v={`от ${formatRub(SURCHARGES.complexLoading.amount)}`} />
              <Row k="Заблокированное колесо" v={`${formatRub(SURCHARGES.blockedWheel.amount)} за каждое`} />
              <Row k="Перегрузка на автовоз, фуру или пьедестал" v={`от ${formatRub(SURCHARGES.transshipment.amount)}`} />
              <Row k="После ДТП, заблокирован руль, повреждена подвеска, сложный подъезд" v="без доплаты" />
              <Row k="Простой" v={`${formatRub(CONDITIONS.idlePerHour)} в час`} />
              <Row k="Ложный вызов" v={`${CONDITIONS.falseCallShare * 100}% стоимости`} />
            </dl>
            <p className="t-small mt-3">Простой и ложный вызов в расчёт на сайте не входят. Легковой ровно 1,5 т и грузовик на границе 3,5 т — категорию уточнит диспетчер. Окончательную цену он подтверждает до выезда.</p>
          </div>
        </div>
      )}
    </div>
  );
}

/** Цены по Ростову для выбранных групп транспорта. */
export function CategoryPrices({ groups }: { groups: string[] }) {
  return (
    <div className={groups.length > 1 ? 'grid gap-10 md:grid-cols-2 lg:gap-14' : 'max-w-[820px]'}>
      {groups.map((g) => (
        <div key={g}>
          <h3 className="text-[14px] font-medium text-muted">{g}</h3>
          <dl className="rule mt-1 border-y border-line">
            {CITY_CATEGORIES.filter((c) => c.group === g).map((c) => <Row key={c.id} k={c.label} v={c.price ? `от ${formatRub(c.price)}` : 'договорная'} />)}
          </dl>
        </div>
      ))}
    </div>
  );
}

/** Таблица «параметр — значение». */
export function PriceList({ rows }: { rows: [string, string][] }) {
  return <dl className="rule max-w-[820px] border-y border-line">{rows.map(([k, v]) => <Row key={k} k={k} v={v} />)}</dl>;
}

/** Микроразметка услуги с ценой «от». */
export function ServiceJsonLd({ name, description, path, priceFrom, area }: { name: string; description: string; path: string; priceFrom: number; area: string[] }) {
  return (
    <JsonLd
      data={{
        '@context': 'https://schema.org',
        '@type': 'Service',
        name,
        description,
        serviceType: 'Эвакуация автомобилей',
        url: SITE.url + path,
        areaServed: area,
        provider: { '@id': `${SITE.url}/#organization` },
        offers: { '@type': 'Offer', priceCurrency: 'RUB', priceSpecification: { '@type': 'PriceSpecification', priceCurrency: 'RUB', minPrice: priceFrom } },
      }}
    />
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-baseline justify-between gap-6 py-3.5">
      <dt className="min-w-0 text-ink-2">{k}</dt>
      <dd className="t-num shrink-0 text-right font-semibold whitespace-nowrap">{v}</dd>
    </div>
  );
}

export function BusinessBlock() {
  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <ul className="rule border-y border-line text-[18px] font-medium lg:col-span-6">
        {['Автосервисы', 'Автосалоны', 'Страховые компании', 'Таксопарки'].map((x) => <li key={x} className="py-4">{x}</li>)}
      </ul>
      <div className="lg:col-span-5 lg:col-start-8">
        <p className="text-ink-2">Работаем по договору, оплата безналичным расчётом, закрывающие документы.</p>
        <p className="mt-3 text-ink-2">Условия обсудим по телефону: <a href={SITE.phoneHref} className="tel link font-semibold text-ink">{SITE.phoneDisplay}</a></p>
      </div>
    </div>
  );
}

export const FAQ_ITEMS: [string, string][] = [
  ['Как считается межгород?', `Километры по дороге в одну сторону × ${INTERCITY.perKm} ₽, плюс погрузка от ${formatRub(INTERCITY.loading)} и доплаты, если они есть. Обратный пробег не берём, минимальной суммы нет.`],
  ['Для грузовиков тариф тот же?', 'Да, межгород считается одинаково для любой техники. Если масса больше 5 т, диспетчер подберёт платформу.'],
  ['Почему цена «от»?', 'Погрузка стоит от 1 490 ₽, а сложные условия видны только на месте. Итоговую сумму диспетчер называет до выезда.'],
  ['Можно из другого города в Ростов?', 'Да. Если обе точки за пределами Ростовской области, уточните у диспетчера.'],
  ['Что такое попутная перевозка?', 'Когда даты гибкие, ищем эвакуатор, который уже едет в вашу сторону. Цену называет диспетчер; если подходящей машины нет, предложим обычную перевозку.'],
  ['Как быстро приедет эвакуатор?', 'По Ростову — обычно за 15–20 минут, если есть свободная машина. По области и межгороду время назовёт диспетчер.'],
];

export function Faq({ items = FAQ_ITEMS }: { items?: [string, string][] }) {
  return (
    <>
      <div className="rule max-w-[880px] border-y border-line">
        {items.map(([q, a]) => (
          <details key={q} className="group">
            <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-4 text-[18px] font-semibold [&::-webkit-details-marker]:hidden">
              {q}
              <svg className="shrink-0 transition-transform group-open:rotate-45" width="20" height="20" viewBox="0 0 24 24" aria-hidden><path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
            </summary>
            <p className="max-w-[680px] pb-5 text-ink-2"><T>{a}</T></p>
          </details>
        ))}
      </div>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }} />
    </>
  );
}

export function ContactsBlock() {
  return (
    <dl className="rule max-w-[760px] border-y border-line text-[17px]">
      <div className="flex flex-col gap-1 py-5 sm:flex-row sm:gap-8"><dt className="w-44 shrink-0 text-muted">Диспетчер</dt><dd><a href={SITE.phoneHref} className="tel text-[24px] font-semibold tracking-[-0.01em]">{SITE.phoneDisplay}</a><span className="block text-[15px] text-muted">Круглосуточно</span></dd></div>
      <div className="flex flex-col gap-1 py-5 sm:flex-row sm:gap-8"><dt className="w-44 shrink-0 text-muted">Адрес</dt><dd><T>{SITE.address}</T></dd></div>
      <div className="flex flex-col gap-1 py-5 sm:flex-row sm:gap-8"><dt className="w-44 shrink-0 text-muted">Оплата</dt><dd>Наличными, картой, безналичным расчётом</dd></div>
    </dl>
  );
}

/** Тихая строка с телефоном в конце внутренних страниц. */
export function CallStrip({ text = 'Остались вопросы? Диспетчер ответит круглосуточно.' }: { text?: string }) {
  return (
    <div className="wrap pb-16 md:pb-24">
      <div className="flex flex-col gap-4 border-t border-line pt-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[18px] font-medium">{text}</p>
        <a href={SITE.phoneHref} className="btn-dark shrink-0"><PhoneIcon size={18} /><span className="tel">{SITE.phoneDisplay}</span></a>
      </div>
    </div>
  );
}

/** Список направлений для внутренних страниц. */
export function DirectionLinks({ items }: { items: { href: string; label: string; note?: string }[] }) {
  return (
    <ul className="rule border-y border-line">
      {items.map((d) => (
        <li key={d.href}>
          <Link href={d.href} className="group flex min-h-16 items-center justify-between gap-4 py-3">
            <span className="min-w-0">
              <span className="block text-[18px] font-semibold">{d.label}</span>
              {d.note && <span className="block text-[14px] text-muted">{d.note}</span>}
            </span>
            <ArrowRight className="shrink-0 text-muted transition-transform group-hover:translate-x-1 group-hover:text-ink" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
