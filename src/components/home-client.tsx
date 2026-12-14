'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRef, useState } from 'react';
import { DIRECTIONS } from '@/lib/directions';
import type { GalleryItem } from '@/lib/gallery';
import { calcIntercity, CITY_CATEGORIES, formatRub, INTERCITY } from '@/lib/pricing';
import { SITE } from '@/lib/site';
import { goal, GOALS } from '@/lib/metrika';
import { useOrder } from './order/OrderProvider';
import { FOCUS_TO_EVENT } from './calc/Calculator';
import { ArrowLeft, ArrowRight, LocateIcon, PhoneIcon } from './icons';

const km = (n: number) => `${new Intl.NumberFormat('ru-RU').format(Math.round(n)).replace(/\s/g, ' ')} км`;

/* ---------- популярные направления ---------- */

export function DirectionsTable() {
  const [back, setBack] = useState(false);
  return (
    <div>
      <div role="tablist" aria-label="Направление перевозки" className="tabs">
        <button type="button" role="tab" aria-selected={!back} className="tab" onClick={() => setBack(false)}>Из Ростова</button>
        <button type="button" role="tab" aria-selected={back} className="tab" onClick={() => setBack(true)}>В Ростов</button>
      </div>
      <div className="hidden grid-cols-[minmax(0,1fr)_140px_180px_32px] gap-6 pt-6 pb-3 text-[14px] text-muted md:grid">
        <span>{back ? 'Откуда' : 'Куда'}</span>
        <span className="text-right">Расстояние</span>
        <span className="text-right">Цена</span>
        <span />
      </div>
      <ul className="rule border-y border-line max-md:mt-2">
        {DIRECTIONS.map((d) => {
          const dist = back ? d.km.back : d.km.there;
          const price = dist ? calcIntercity(dist).total : null;
          return (
            <li key={d.slug}>
              <Link
                href={`/napravleniya/${d.slug}/${back ? '?obratno=1' : ''}`}
                className="group grid min-h-[72px] grid-cols-[minmax(0,1fr)_auto_24px] items-center gap-x-4 py-3 md:grid-cols-[minmax(0,1fr)_140px_180px_32px] md:gap-6"
              >
                <span className="min-w-0">
                  <span className="block text-[19px] leading-tight font-semibold tracking-[-0.01em] md:text-[22px]">{d.place.label}</span>
                  <span className="t-num mt-1 block text-[14px] text-muted md:hidden">{dist ? km(dist) : d.place.sublabel}</span>
                </span>
                <span className="t-num hidden text-right text-muted md:block">{dist ? km(dist) : '—'}</span>
                <span className="t-num text-right text-[17px] font-semibold whitespace-nowrap md:text-[18px]">
                  {price ? <>от&nbsp;{formatRub(price)}</> : <span className="link font-medium">Рассчитать</span>}
                </span>
                <ArrowRight className="justify-self-end text-muted transition-transform group-hover:translate-x-1 group-hover:text-ink" />
              </Link>
            </li>
          );
        })}
      </ul>
      <p className="t-small mt-4">Расстояние по дорогам от центра до центра города. С точными адресами цена уточнится в калькуляторе.</p>
    </div>
  );
}

/* ---------- попутный эвакуатор ---------- */

export function SharedButton({ className = '' }: { className?: string }) {
  const { snapshot, openOrder, setWantShared } = useOrder();
  return (
    <button
      type="button"
      className={`btn-primary ${className}`}
      onClick={() => {
        if (snapshot?.mode === 'intercity') openOrder({ service: 'shared', calc: snapshot });
        else {
          setWantShared(true);
          window.dispatchEvent(new Event(FOCUS_TO_EVENT));
        }
      }}
    >
      Подобрать рейс
    </button>
  );
}

/* ---------- М-4: геопозиция в одно нажатие ---------- */

export function SendLocationButton() {
  const { openOrder } = useOrder();
  const [state, setState] = useState<'idle' | 'asking' | 'denied' | 'error'>('idle');
  function locate() {
    if (!('geolocation' in navigator)) return setState('error');
    setState('asking');
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setState('idle');
        goal(GOALS.geo);
        openOrder({ service: 'help', m4: { km: '', direction: 'unknown', landmark: '', coords: { lat: p.coords.latitude, lon: p.coords.longitude, accuracy: p.coords.accuracy } } });
      },
      (e) => setState(e.code === e.PERMISSION_DENIED ? 'denied' : 'error'),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 },
    );
  }
  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <button type="button" onClick={locate} className="btn-primary" disabled={state === 'asking'}>
          <LocateIcon />
          {state === 'asking' ? 'Определяем…' : 'Отправить геопозицию'}
        </button>
        <a href={SITE.phoneHref} className="link inline-flex min-h-11 items-center gap-2 font-medium">
          <PhoneIcon size={18} /> Позвонить
        </a>
      </div>
      <p className="t-small mt-3" aria-live="polite">
        {state === 'denied' && <>Доступ к геопозиции закрыт. <Link href="/uslugi/m4-don/" className="link">Укажите километр вручную</Link>.</>}
        {state === 'error' && <>Не получилось определить место. <Link href="/uslugi/m4-don/" className="link">Укажите километр вручную</Link>.</>}
      </p>
    </div>
  );
}

/* ---------- галерея ---------- */


export function Gallery({ items }: { items: readonly GalleryItem[] }) {
  const [i, setI] = useState(0);
  const [slide, setSlide] = useState(0);
  const track = useRef<HTMLUListElement>(null);
  const n = items.length;
  const at = (k: number) => items[(i + k) % n];
  const big = at(0);

  return (
    <div>
      {/* десктоп и планшет: крупный кадр и два меньших */}
      <div className="hidden md:block">
        <div className="grid grid-cols-12 gap-4 lg:gap-5">
          <figure className="col-span-8">
            <div className="overflow-hidden rounded-[var(--radius-photo)] bg-surface">
              <Image key={big.src} src={big.src} alt={big.alt} width={big.w} height={big.h} sizes="(min-width:1440px) 900px, 66vw" className="aspect-[4/3] h-auto w-full object-cover" />
            </div>
          </figure>
          <div className="col-span-4 flex flex-col gap-4 lg:gap-5">
            {[1, 2].map((k) => {
              const it = at(k);
              return (
                <button
                  key={it.src}
                  type="button"
                  onClick={() => setI((i + k) % n)}
                  aria-label={`Показать крупно: ${it.caption}`}
                  className="group relative min-h-0 flex-1 overflow-hidden rounded-[var(--radius-photo)] bg-surface"
                >
                  <Image src={it.src} alt="" width={it.w} height={it.h} sizes="(min-width:1440px) 440px, 33vw" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]" />
                </button>
              );
            })}
          </div>
        </div>
        <div className="mt-5 flex items-center justify-between gap-6">
          <p className="text-[17px]"><span className="font-semibold">{big.caption}.</span> <span className="text-muted">{big.alt}</span></p>
          <div className="flex shrink-0 items-center gap-2">
            <span className="t-num mr-3 text-[15px] text-muted">{i + 1} / {n}</span>
            <button type="button" aria-label="Предыдущее фото" onClick={() => setI((i - 1 + n) % n)} className="flex size-11 items-center justify-center rounded-[var(--radius-ctl)] border border-line hover:border-ink"><ArrowLeft size={20} /></button>
            <button type="button" aria-label="Следующее фото" onClick={() => setI((i + 1) % n)} className="flex size-11 items-center justify-center rounded-[var(--radius-ctl)] border border-line hover:border-ink"><ArrowRight /></button>
          </div>
        </div>
      </div>

      {/* телефон: свайп-галерея */}
      <div className="md:hidden">
        <ul
          ref={track}
          className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 xs:-mx-5 xs:px-5"
          onScroll={(e) => {
            const el = e.currentTarget;
            const w = (el.firstElementChild as HTMLElement | null)?.offsetWidth ?? 1;
            setSlide(Math.min(n - 1, Math.round(el.scrollLeft / (w + 12))));
          }}
        >
          {items.map((it) => (
            <li key={it.src} className="w-[86%] shrink-0 snap-start">
              <figure>
                <Image src={it.src} alt={it.alt} width={it.w} height={it.h} sizes="86vw" className="aspect-[4/3] h-auto w-full rounded-[var(--radius-photo)] bg-surface object-cover" />
                <figcaption className="mt-3 text-[15px] font-medium">{it.caption}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
        <p className="t-num mt-2 text-[14px] text-muted" aria-live="polite">{slide + 1} / {n}</p>
      </div>
    </div>
  );
}

/* ---------- тарифы: короткий прайс с переключателем ---------- */

const PREVIEW_TABS = [
  { id: 'intercity', label: 'Межгород' },
  { id: 'cars', label: 'Легковые', groups: ['Легковые', 'Мототехника'] },
  { id: 'trucks', label: 'Грузовые', groups: ['Коммерческий транспорт', 'Грузовой и пассажирский'] },
  { id: 'special', label: 'Спецтехника', groups: ['Спецтехника', 'Другое'] },
] as const;

export function TariffsPreview() {
  const [tab, setTab] = useState<(typeof PREVIEW_TABS)[number]['id']>('intercity');
  const t = PREVIEW_TABS.find((x) => x.id === tab)!;
  const rows: [string, string][] =
    t.id === 'intercity'
      ? [
          ['Километр пути в одну сторону', `${INTERCITY.perKm} ₽`],
          ['Погрузка', `от ${formatRub(INTERCITY.loading)}`],
          ['100 км пути', `от ${formatRub(100 * INTERCITY.perKm + INTERCITY.loading)}`],
          ['500 км', `от ${formatRub(500 * INTERCITY.perKm + INTERCITY.loading)}`],
          ['Обратный пробег и минимальная сумма', 'не берём'],
        ]
      : CITY_CATEGORIES.filter((c) => (t.groups as readonly string[]).includes(c.group)).map((c) => [c.label, c.price ? `от ${formatRub(c.price)}` : 'договорная']);
  return (
    <div>
      <div role="tablist" aria-label="Категории тарифов" className="tabs no-scrollbar overflow-x-auto">
        {PREVIEW_TABS.map((x) => (
          <button key={x.id} type="button" role="tab" aria-selected={tab === x.id} className="tab" onClick={() => setTab(x.id)}>{x.label}</button>
        ))}
      </div>
      <p className="t-small mt-5">{t.id === 'intercity' ? 'Один тариф для любого транспорта — от мотоцикла до фуры и спецтехники.' : 'Цена по Ростову, без километража и отдельной погрузки.'}</p>
      <dl className="rule mt-3 border-y border-line">
        {rows.map(([k, v]) => (
          <div key={k} className="flex items-baseline justify-between gap-6 py-3.5">
            <dt className="min-w-0">{k}</dt>
            <dd className="t-num shrink-0 font-semibold whitespace-nowrap">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
