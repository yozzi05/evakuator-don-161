import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { DIRECTIONS } from '@/lib/directions';
import { GALLERY } from '@/lib/gallery';
import { CITY_CATEGORIES, CITY_GROUPS, CONDITIONS, formatRub, INTERCITY, SURCHARGES } from '@/lib/pricing';
import { ROSTOV_DISTRICTS, SITE } from '@/lib/site';
import JsonLd from './JsonLd';

export function Section({ id, eyebrow, title, intro, children, tone = 'white' }: { id?: string; eyebrow?: string; title: string; intro?: ReactNode; children: ReactNode; tone?: 'white' | 'surface' }) {
  return (
    <section id={id} className={`py-12 sm:py-16 ${tone === 'surface' ? 'bg-surface' : ''}`} aria-labelledby={id ? `${id}-h` : undefined}>
      <div className="wrap">
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <h2 id={id ? `${id}-h` : undefined} className="h2 max-w-[760px]">{title}</h2>
        {intro && <div className="lead-text mt-3 max-w-[720px]">{intro}</div>}
        <div className="mt-7">{children}</div>
      </div>
    </section>
  );
}

const Arrow = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden className="shrink-0"><path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

export function DirectionsList({ limit }: { limit?: number }) {
  const list = limit ? DIRECTIONS.slice(0, limit) : DIRECTIONS;
  return (
    <ul className="divided border-y border-line">
      {list.map((d) => (
        <li key={d.slug} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-1">
          <Link href={`/napravleniya/${d.slug}/`} className="group flex min-h-12 min-w-0 flex-1 flex-wrap items-center gap-x-2.5 gap-y-0.5 py-2 text-[17px] font-semibold">
            <span className="inline-flex items-center gap-2">Ростов-на-Дону <Arrow /> {d.place.label}</span>
            <span className="text-sm font-normal text-muted">{d.place.inRegion ? 'область' : d.place.sublabel}</span>
          </Link>
          <Link href={`/napravleniya/${d.slug}/?obratno=1`} className="inline-flex min-h-12 items-center text-[15px] font-medium text-ink-2 underline underline-offset-4 hover:text-ink">
            Обратно {d.titleBack}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function SharedBlock() {
  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr] lg:items-start">
      <div className="lead-text space-y-3">
        <p>Если сроки не горят, можно подождать эвакуатор, который уже едет в нужном направлении. Такая перевозка может обойтись дешевле обычной.</p>
        <p>Посчитайте обычную стоимость в калькуляторе и нажмите «Подобрать попутный эвакуатор». Укажите, сколько готовы ждать: 1–2 дня, 3–5 дней, до недели, до двух недель или свои даты.</p>
      </div>
      <ul className="divided rounded-[var(--radius-card)] border border-line bg-white px-5 text-[15px]">
        <li className="py-3.5"><b>Цена индивидуальна.</b> Её назовёт диспетчер — заранее скидку не обещаем.</li>
        <li className="py-3.5"><b>Попутка не гарантирована.</b> Если подходящей машины нет, предложим обычную перевозку.</li>
        <li className="py-3.5"><b>Данные переносятся в заявку.</b> Маршрут и параметры заполнять заново не нужно.</li>
        <li className="py-4"><Link href="/uslugi/poputnaya-perevozka/" className="btn-outline w-full">Подробнее о попутной перевозке</Link></li>
      </ul>
    </div>
  );
}

export function HelpBlock() {
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="rounded-[var(--radius-card)] border border-line p-5 sm:p-6">
        <h3 className="text-xl font-bold">По Ростову-на-Дону</h3>
        <p className="mt-2 text-ink-2">Доставим машину в сервис, на шиномонтаж, стоянку или по указанному адресу. Цена по городу — от {formatRub(1790)} в зависимости от типа транспорта.</p>
        <p className="mt-3 text-sm text-muted">Ориентир подачи — 15–20 минут, только по Ростову и при наличии свободной машины.</p>
        <ul className="mt-4 flex flex-wrap gap-2" aria-label="Районы Ростова">
          {ROSTOV_DISTRICTS.map((d) => <li key={d} className="rounded-full bg-surface px-3 py-1.5 text-sm">{d}</li>)}
        </ul>
        <Link href="/rayony/" className="mt-5 inline-flex min-h-12 items-center font-semibold underline underline-offset-4">Ростов и область</Link>
      </div>
      <div className="rounded-[var(--radius-card)] bg-ink p-5 text-white sm:p-6">
        <h3 className="text-xl font-bold text-white">Сломались на трассе М-4 «Дон»?</h3>
        <p className="mt-2 text-white/80">Звоните сразу — форму заполнять не обязательно. Можно отправить место поломки: километр, направление и ориентир или координаты телефона.</p>
        <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
          <a href={SITE.phoneHref} className="btn-primary">Позвонить {SITE.phoneDisplay}</a>
          <Link href="/uslugi/m4-don/" className="btn border border-white/30 text-white hover:border-white">Отправить место</Link>
        </div>
      </div>
    </div>
  );
}

export function Gallery() {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-6">
      {GALLERY.map((g, i) => (
        <li key={g.src} className={i < 2 ? 'col-span-2 lg:col-span-3' : 'col-span-1 lg:col-span-2'}>
          <figure>
            <div className="overflow-hidden rounded-[var(--radius-card)] bg-surface">
              <Image src={g.src} alt={g.alt} width={g.w} height={g.h} sizes={i < 2 ? '(min-width:1024px) 600px, 100vw' : '(min-width:1024px) 400px, 50vw'} className="aspect-[4/3] h-auto w-full object-cover" />
            </div>
            <figcaption className="mt-2 text-sm text-muted">{g.caption}</figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}

export function StepsAndPayment() {
  const steps = [
    ['Расчёт', 'Посчитайте стоимость на сайте или позвоните диспетчеру — круглосуточно.'],
    ['Согласование', 'Диспетчер уточняет детали и подтверждает цену до выезда.'],
    ['Погрузка', 'Водитель грузит и закрепляет транспорт на платформе.'],
    ['Доставка и оплата', 'Привозим по адресу, вы принимаете машину и оплачиваете удобным способом.'],
  ];
  return (
    <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
      <ol className="divided border-y border-line">
        {steps.map(([t, d], i) => (
          <li key={t} className="flex gap-4 py-4">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent font-bold text-accent-ink">{i + 1}</span>
            <div><p className="font-semibold">{t}</p><p className="text-ink-2">{d}</p></div>
          </li>
        ))}
      </ol>
      <div>
        <h3 className="text-lg font-bold">Оплата</h3>
        <ul className="divided mt-2 border-y border-line">
          {['Наличными', 'Картой', 'Безналичным расчётом'].map((p) => <li key={p} className="py-3">{p}</li>)}
        </ul>
        <p className="mt-3 text-[15px] text-ink-2">Документы об оплате выдаём по запросу.</p>
      </div>
    </div>
  );
}

export function TariffsBlock({ full }: { full?: boolean }) {
  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div>
        <h3 className="text-xl font-bold">Межгород</h3>
        <p className="mt-2 text-ink-2">Для всех видов транспорта — от мотоцикла до фуры и спецтехники, в том числе между населёнными пунктами области.</p>
        <p className="mt-4 rounded-[var(--radius-card)] bg-surface p-4 text-lg font-semibold">
          км в одну сторону × {INTERCITY.perKm} ₽ + погрузка от {formatRub(INTERCITY.loading)} + выбранные доплаты
        </p>
        <ul className="divided mt-4 border-y border-line text-[15px]">
          <li className="py-3">Без минимальной суммы заказа</li>
          <li className="py-3">Без оплаты обратного пробега и коэффициентов</li>
          <li className="py-3">100 км — от {formatRub(100 * INTERCITY.perKm + INTERCITY.loading)}, 500 км — от {formatRub(500 * INTERCITY.perKm + INTERCITY.loading)}</li>
          <li className="py-3">Свыше 5 т — тот же расчёт; платформу подберём по массе и габаритам</li>
        </ul>
      </div>
      <div>
        <h3 className="text-xl font-bold">По Ростову</h3>
        <p className="mt-2 text-ink-2">Цена «от» по типу транспорта плюс выбранные доплаты — без километража и отдельной погрузки.</p>
        <dl className="divided mt-4 border-y border-line text-[15px]">
          {(full ? CITY_CATEGORIES : CITY_CATEGORIES.filter((c) => ['car-light', 'car-heavy', 'crossover', 'suv', 'minibus', 'gazel-van', 'truck-7', 'semi'].includes(c.id))).map((c) => (
            <div key={c.id} className="flex justify-between gap-4 py-2.5">
              <dt>{c.label}{full && <span className="block text-xs text-muted">{c.group}</span>}</dt>
              <dd className="shrink-0 font-semibold">{c.price ? `от ${formatRub(c.price)}` : 'договорная'}</dd>
            </div>
          ))}
        </dl>
        {!full && <Link href="/ceny/" className="mt-4 inline-flex min-h-12 items-center font-semibold underline underline-offset-4">Все цены и доплаты</Link>}
      </div>
      {full && (
        <div className="lg:col-span-2">
          <h3 className="text-xl font-bold">Доплаты</h3>
          <dl className="divided mt-3 border-y border-line text-[15px]">
            <Row k="Сложная погрузка в гараже или кювете" v={`от ${formatRub(SURCHARGES.complexLoading.amount)}, однократно`} />
            <Row k="Заблокированное колесо" v={`${formatRub(SURCHARGES.blockedWheel.amount)} за каждое`} />
            <Row k="Перегрузка на автовоз, фуру или пьедестал (по запросу)" v={`от ${formatRub(SURCHARGES.transshipment.amount)}`} />
            <Row k="ДТП, заблокированный руль или коробка, повреждение подвески, ограниченный подъезд" v="без наценки — передаём диспетчеру" />
          </dl>
          <h3 className="mt-8 text-xl font-bold">Условия</h3>
          <dl className="divided mt-3 border-y border-line text-[15px]">
            <Row k="Простой" v={`${formatRub(CONDITIONS.idlePerHour)} в час`} />
            <Row k="Ложный вызов" v={`${CONDITIONS.falseCallShare * 100}% стоимости заказа`} />
          </dl>
          <p className="mt-3 text-sm text-muted">Простой и ложный вызов в расчёт на сайте не включаются. Итоговую стоимость диспетчер подтверждает до выезда.</p>
          <p className="mt-2 text-sm text-muted">Для легкового ровно 1,5 т и грузовика на границе 3,5 т категорию уточняет диспетчер. Группы: {CITY_GROUPS.join(', ').toLowerCase()}.</p>
        </div>
      )}
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:gap-6">
      <dt className="text-ink-2">{k}</dt>
      <dd className="font-semibold sm:text-right">{v}</dd>
    </div>
  );
}

export function BusinessBlock() {
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
      <ul className="divided border-y border-line text-[17px]">
        {['Автосервисы', 'Автосалоны', 'Страховые компании', 'Таксопарки'].map((x) => <li key={x} className="py-3.5 font-medium">{x}</li>)}
      </ul>
      <div className="lead-text">
        <p>Работаем по договору, предоставляем закрывающие документы. Оплата безналичным расчётом.</p>
        <p className="mt-3">Чтобы обсудить условия, позвоните диспетчеру: <a href={SITE.phoneHref} className="font-semibold text-ink underline">{SITE.phoneDisplay}</a>.</p>
      </div>
    </div>
  );
}

export const FAQ_ITEMS: [string, string][] = [
  ['Как считается стоимость межгорода?', `Дорожное расстояние в одну сторону умножается на ${INTERCITY.perKm} ₽, к нему добавляется погрузка от ${formatRub(INTERCITY.loading)} и выбранные доплаты. Обратный пробег не оплачивается, минимальной суммы заказа нет.`],
  ['Тариф одинаковый для легковых и для грузовиков?', 'Да. Межгородской расчёт одинаков для всех категорий — от мотоцикла до фуры и спецтехники. Если масса больше 5 т, диспетчер подберёт подходящую платформу по массе и габаритам.'],
  ['Почему цена «от»?', 'Погрузка стоит от 1 490 ₽, а сложные условия погрузки уточняются на месте. Итоговую сумму диспетчер называет и подтверждает до выезда.'],
  ['Можно ли заказать перевозку из другого города в Ростов?', 'Да, обратная перевозка в Ростов и область возможна. Если обе точки находятся за пределами Ростовской области, возможность такой перевозки уточните у диспетчера.'],
  ['Что такое попутная перевозка?', 'Если даты гибкие, мы подбираем эвакуатор, который уже направляется в вашу сторону. Цена индивидуальна, наличие попутной машины не гарантируется.'],
  ['Как быстро приедет эвакуатор?', 'По Ростову ориентир подачи — 15–20 минут при наличии свободной машины. Для области и межгорода время согласует диспетчер.'],
  ['Какие способы оплаты?', 'Наличные, банковская карта и безналичный расчёт. Документы выдаём по запросу; для компаний — договор и закрывающие документы.'],
];

export function Faq({ items = FAQ_ITEMS }: { items?: [string, string][] }) {
  return (
    <>
      <div className="divided max-w-[860px] border-y border-line">
        {items.map(([q, a]) => (
          <details key={q} className="group">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-[17px] font-semibold">
              {q}
              <svg className="shrink-0 transition-transform group-open:rotate-45" width="20" height="20" viewBox="0 0 24 24" aria-hidden><path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
            </summary>
            <p className="pb-4 text-ink-2">{a}</p>
          </details>
        ))}
      </div>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }} />
    </>
  );
}

export function ContactsBlock() {
  return (
    <dl className="divided max-w-[720px] border-y border-line text-[17px]">
      <div className="flex flex-col gap-1 py-4 sm:flex-row sm:gap-8"><dt className="w-48 shrink-0 text-muted">Диспетчерская 24/7</dt><dd><a href={SITE.phoneHref} className="text-xl font-bold">{SITE.phoneDisplay}</a></dd></div>
      <div className="flex flex-col gap-1 py-4 sm:flex-row sm:gap-8"><dt className="w-48 shrink-0 text-muted">Адрес</dt><dd>{SITE.address}</dd></div>
      <div className="flex flex-col gap-1 py-4 sm:flex-row sm:gap-8"><dt className="w-48 shrink-0 text-muted">Режим работы</dt><dd>{SITE.hours}</dd></div>
      <div className="flex flex-col gap-1 py-4 sm:flex-row sm:gap-8"><dt className="w-48 shrink-0 text-muted">Оплата</dt><dd>Наличными, картой, безналичным расчётом</dd></div>
    </dl>
  );
}

export function CallStrip({ text = 'Остались вопросы? Диспетчер ответит круглосуточно.' }: { text?: string }) {
  return (
    <div className="wrap py-10">
      <div className="flex flex-col items-start justify-between gap-4 rounded-2xl bg-surface p-5 sm:flex-row sm:items-center sm:p-6">
        <p className="text-lg font-semibold">{text}</p>
        <a href={SITE.phoneHref} className="btn-primary shrink-0">Позвонить {SITE.phoneDisplay}</a>
      </div>
    </div>
  );
}
