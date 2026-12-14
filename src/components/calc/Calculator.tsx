'use client';

import { apiFetch } from '@/lib/api-client';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { GeoPoint, RouteResult } from '@/lib/geo';
import {
  calcCity, calcIntercity, CONDITIONS, findCategory, formatRub, INFO_FLAGS,
  MAX_BLOCKED_WHEELS, NO_EXTRAS, SURCHARGES, type Extras, type Quote,
} from '@/lib/pricing';
import { POPULAR_TO, QUICK_NEAR } from '@/lib/directions';
import { ROSTOV_POINT, SITE } from '@/lib/site';
import { formatDuration } from '@/lib/format';
import { useOrder } from '@/components/order/OrderProvider';
import { ChevronDown, SwapHIcon, SwapIcon } from '@/components/icons';
import { T } from '@/lib/typo';
import { goal, GOALS } from '@/lib/metrika';
import PlaceInput, { type PlaceInputHandle } from './PlaceInput';
import CategoryField, { type CategoryFieldHandle } from './CategoryField';

const RouteMap = dynamic(() => import('./RouteMap'), { ssr: false });

type Mode = 'intercity' | 'city';
type RouteState = { status: 'idle' } | { status: 'ok'; key: string; route: RouteResult } | { status: 'error'; key: string; reason: string };

const pairKey = (a: GeoPoint | null, b: GeoPoint | null) => (a && b ? `${a.lat},${a.lon};${b.lat},${b.lon}` : '');
const STORE_KEY = 'evak161-calc';
const FROM_SUGGESTIONS = [ROSTOV_POINT, ...QUICK_NEAR];

/** Событие «сфокусировать поле „Куда“» — для кнопок вне калькулятора. */
export const FOCUS_TO_EVENT = 'evak161:focus-to';

interface Props {
  heading: ReactNode;
  media: ReactNode;
  initialMode?: Mode;
  initialFrom?: GeoPoint;
  initialTo?: GeoPoint;
  autoCalc?: boolean;
}

function haversine(a: GeoPoint, b: GeoPoint) {
  const R = 6371, r = Math.PI / 180;
  const s = Math.sin(((b.lat - a.lat) * r) / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lon - a.lon) * r) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

const MSG_FROM = 'Укажите, откуда забрать машину';
const MSG_TO = 'Укажите, куда доставить машину';

function pointsProblem(from: GeoPoint | null, to: GeoPoint | null): string | null {
  if (!from) return MSG_FROM;
  if (!to) return MSG_TO;
  if (haversine(from, to) < 0.3) return 'Точки совпадают — укажите разные места';
  if (from.settlement && from.settlement.toLowerCase() === to.settlement.toLowerCase() && from.inRegion === to.inRegion) return 'same-settlement';
  return null;
}

export default function Calculator({ heading, media, initialMode = 'intercity', initialFrom, initialTo, autoCalc }: Props) {
  const { setSnapshot, openOrder, wantShared, setWantShared } = useOrder();
  const [mode, setMode] = useState<Mode>(initialMode);
  const [from, setFrom] = useState<GeoPoint | null>(initialFrom ?? ROSTOV_POINT);
  const [to, setTo] = useState<GeoPoint | null>(initialTo ?? null);
  const [routeState, setRouteState] = useState<RouteState>({ status: 'idle' });
  const [manualKm, setManualKm] = useState('');
  const [useManual, setUseManual] = useState(false);
  const [extras, setExtras] = useState<Extras>(NO_EXTRAS);
  const [categoryId, setCategoryId] = useState<string>('');
  const [calculated, setCalculated] = useState(!!(autoCalc && initialFrom && initialTo));
  const [problem, setProblem] = useState<string | null>(null);
  const [nonce, setNonce] = useState(0);
  const fromRef = useRef<PlaceInputHandle>(null);
  const toRef = useRef<PlaceInputHandle>(null);
  const catRef = useRef<CategoryFieldHandle>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const restored = useRef(false);

  // восстановление после возврата на страницу
  useEffect(() => {
    if (restored.current) return;
    restored.current = true;
    if (initialTo) return;
    try {
      const s = JSON.parse(sessionStorage.getItem(STORE_KEY) || 'null');
      if (!s) return;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- синхронизация с sessionStorage после гидратации
      setMode(s.mode ?? initialMode);
      if (s.from) setFrom(s.from);
      if (s.to) setTo(s.to);
      if (s.extras) setExtras({ ...NO_EXTRAS, ...s.extras });
      if (s.categoryId) setCategoryId(s.categoryId);
      if (s.manualKm) setManualKm(s.manualKm);
      if (s.useManual) setUseManual(true);
      if (s.calculated) setCalculated(true);
    } catch {}
  }, [initialTo, initialMode]);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORE_KEY, JSON.stringify({ mode, from, to, extras, categoryId, manualKm, useManual, calculated }));
    } catch {}
  }, [mode, from, to, extras, categoryId, manualKm, useManual, calculated]);

  // «Подобрать рейс» из другой секции: перейти к полю «Куда»
  useEffect(() => {
    const on = () => {
      setMode('intercity');
      document.getElementById('calc')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(() => toRef.current?.focus(), 450);
    };
    window.addEventListener(FOCUS_TO_EVENT, on);
    return () => window.removeEventListener(FOCUS_TO_EVENT, on);
  }, []);

  const pointsIssue = mode === 'intercity' && calculated ? pointsProblem(from, to) : null;
  const shownProblem = pointsIssue ?? problem;
  // выбор точки снимает старое сообщение «укажите, откуда/куда»
  const pickFrom = (p: GeoPoint | null) => { setFrom(p); setProblem(null); };
  const pickTo = (p: GeoPoint | null) => { setTo(p); setProblem(null); };
  const currentKey = pairKey(from, to);
  // ответ маршрута учитывается, только если он относится к текущим точкам
  const rs: RouteState = useMemo(
    () => (routeState.status !== 'idle' && routeState.key === currentKey ? routeState : { status: 'idle' }),
    [routeState, currentKey],
  );
  const routeLoading = mode === 'intercity' && calculated && !useManual && !shownProblem && rs.status === 'idle';

  // пересчёт при изменении точек после первого расчёта
  useEffect(() => {
    if (mode !== 'intercity' || !calculated || useManual || pointsProblem(from, to) || !from || !to) return;
    const key = pairKey(from, to);
    let stale = false; // защита от устаревших ответов при быстрой смене точек
    apiFetch(`/api/route/?from=${from.lat},${from.lon}&to=${to.lat},${to.lon}`)
      .then(async (res) => {
        const data = await res.json();
        if (stale) return;
        if (!res.ok) setRouteState({ status: 'error', key, reason: data.error === 'same_points' ? 'same' : 'unavailable' });
        else setRouteState({ status: 'ok', key, route: data as RouteResult });
      })
      .catch(() => {
        if (!stale) setRouteState({ status: 'error', key, reason: 'unavailable' });
      });
    return () => {
      stale = true;
    };
  }, [from, to, calculated, mode, useManual, nonce]);

  const quote: Quote | null = useMemo(() => {
    try {
      if (mode === 'city') return calculated && categoryId ? calcCity(categoryId, extras) : null;
      if (!calculated || shownProblem) return null;
      if (useManual) return Number(manualKm) > 0 ? calcIntercity(manualKm, extras) : null;
      return rs.status === 'ok' ? calcIntercity(rs.route.distanceKm, extras) : null;
    } catch {
      return null;
    }
  }, [mode, calculated, categoryId, extras, shownProblem, useManual, manualKm, rs]);

  useEffect(() => {
    if (!quote) {
      setSnapshot(null);
      return;
    }
    setSnapshot({
      mode, from, to, extras, quote, categoryId: mode === 'city' ? categoryId : undefined,
      distanceKm: quote.distanceKm,
      distanceSource: mode === 'intercity' ? (useManual ? 'manual' : 'route') : undefined,
    });
  }, [quote, mode, from, to, extras, categoryId, useManual, setSnapshot]);

  // цель «калькулятор показал цену» — один раз на маршрут или тип транспорта
  const goalKey = useRef('');
  useEffect(() => {
    if (!quote) return;
    const key = mode === 'city' ? `city:${categoryId}` : `${currentKey}:${quote.distanceKm}`;
    if (goalKey.current === key) return;
    goalKey.current = key;
    goal(GOALS.calc, { mode, total: quote.total ?? 0 });
  }, [quote, mode, categoryId, currentKey]);

  function scrollToResult() {
    requestAnimationFrame(() => {
      const el = resultRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (r.top > window.innerHeight * 0.6 || r.top < 60) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  async function onCalculate() {
    if (mode === 'city') {
      if (!categoryId) {
        setProblem('Выберите тип транспорта');
        catRef.current?.focus();
        return;
      }
      setProblem(null);
      setCalculated(true);
      scrollToResult();
      return;
    }
    const a = from ?? (await fromRef.current?.resolve()) ?? null;
    const b = to ?? (await toRef.current?.resolve()) ?? null;
    const p = pointsProblem(a, b);
    setProblem(p);
    if (p) {
      if (!a) fromRef.current?.focus();
      else if (!b) toRef.current?.focus();
      return;
    }
    setUseManual(false);
    if (calculated && rs.status === 'error') {
      setRouteState({ status: 'idle' });
      setNonce((n) => n + 1);
    }
    setCalculated(true);
    scrollToResult();
  }

  function switchMode(m: Mode) {
    setMode(m);
    setProblem(null);
    setCalculated(false);
  }

  function startShared() {
    if (quote && mode === 'intercity') openOrder({ service: 'shared', calc: snapshotFor() });
    else {
      setWantShared(true);
      switchMode('intercity');
      toRef.current?.focus();
    }
  }

  const route = rs.status === 'ok' ? rs.route : null;
  const showMap = mode === 'intercity' && !useManual && !!route && !!from && !!to && !shownProblem;
  const cityOnly = from && to && (from.kind === 'city' || to.kind === 'city');
  const outside = from && to && !from.inRegion && !to.inRegion;
  const sharedFirst = wantShared && mode === 'intercity';

  return (
    <section id="calc" aria-label="Расчёт стоимости" className="pt-4 pb-12 sm:pt-6 lg:pt-10 lg:pb-16">
      <div className="wrap flex flex-col lg:grid lg:grid-cols-12 lg:gap-x-10 xl:gap-x-14">
        {/* заголовок и тариф */}
        <div className="order-1 min-w-0 lg:col-span-5 lg:row-start-1 lg:self-center">{heading}</div>

        {/* фото → карта маршрута после расчёта */}
        <div className="order-4 mt-10 min-w-0 lg:order-none lg:col-span-7 lg:col-start-6 lg:row-start-1 lg:mt-0">
          <div className="relative aspect-[16/10] overflow-hidden rounded-[var(--radius-photo)] bg-surface md:aspect-[16/9] lg:aspect-auto lg:h-[clamp(300px,calc(100svh-340px),580px)]">
            {showMap ? (
              <div key={currentKey} className="fade-in absolute inset-0">
                <RouteMap geometry={route!.geometry} from={from!} to={to!} className="h-full w-full" />
              </div>
            ) : (
              <div className="absolute inset-0">{media}</div>
            )}
          </div>
        </div>

        {/* форма */}
        <div className="order-2 mt-5 min-w-0 sm:mt-7 lg:order-none lg:col-span-12 lg:row-start-2 lg:mt-8">
          <div role="tablist" aria-label="Тип перевозки" className="tabs border-b-0">
            {(['intercity', 'city'] as const).map((m) => (
              <button key={m} role="tab" type="button" aria-selected={mode === m} onClick={() => switchMode(m)} className="tab">
                {m === 'intercity' ? 'Межгород' : 'По Ростову'}
              </button>
            ))}
          </div>

          <div className="mt-3 grid gap-3 md:grid-cols-[minmax(0,1fr)_auto] md:gap-3">
            {mode === 'intercity' ? (
              <div className={`relative grid rounded-[var(--radius-ctl)] border bg-white transition-colors focus-within:border-ink lg:grid-cols-2 ${shownProblem === MSG_FROM || shownProblem === MSG_TO ? 'border-danger' : 'border-[#cfd2d6]'}`}>
                <PlaceInput
                  ref={fromRef}
                  label="Откуда"
                  value={from}
                  onChange={pickFrom}
                  placeholder="Город или адрес"
                  invalid={shownProblem === MSG_FROM}
                  suggestions={FROM_SUGGESTIONS}
                  suggestionsTitle="Часто забираем отсюда"
                  className="lg:mr-6"
                />
                <PlaceInput
                  ref={toRef}
                  label="Куда"
                  value={to}
                  onChange={pickTo}
                  placeholder="Город или адрес"
                  invalid={shownProblem === MSG_TO}
                  suggestions={POPULAR_TO}
                  className="border-t border-line lg:ml-6 lg:border-t-0"
                />
                <span aria-hidden className="absolute inset-y-3 left-1/2 hidden w-px bg-line lg:block" />
                <button
                  type="button"
                  onClick={() => { setFrom(to); setTo(from); }}
                  aria-label="Поменять «Откуда» и «Куда» местами"
                  className="absolute top-1/2 right-3 z-10 flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-white text-ink transition-colors hover:border-ink md:right-14 lg:right-auto lg:left-1/2 lg:-translate-x-1/2"
                >
                  <span className="lg:hidden"><SwapIcon size={18} /></span>
                  <span className="hidden lg:block"><SwapHIcon size={18} /></span>
                </button>
              </div>
            ) : (
              <div className={`rounded-[var(--radius-ctl)] border bg-white transition-colors focus-within:border-ink ${shownProblem === 'Выберите тип транспорта' ? 'border-danger' : 'border-[#cfd2d6]'}`}>
                <CategoryField ref={catRef} value={categoryId} onChange={(id) => { setCategoryId(id); setProblem(null); }} invalid={shownProblem === 'Выберите тип транспорта'} />
              </div>
            )}

            <button id="calc-submit" type="button" onClick={onCalculate} className="btn-dark h-[56px] w-full text-[17px] md:h-auto md:min-h-[66px] md:w-auto md:px-9" disabled={routeLoading}>
              {routeLoading ? 'Считаем маршрут…' : 'Рассчитать стоимость'}
            </button>
          </div>

          {shownProblem && shownProblem !== 'same-settlement' && <p role="alert" className="mt-3 text-[15px] font-medium text-danger">{shownProblem}</p>}
          {shownProblem === 'same-settlement' && (
            <p role="alert" className="mt-3 text-[15px]">
              Обе точки в одном городе — межгородской тариф тут не подходит.{' '}
              {from?.settlement === 'Ростов-на-Дону' ? (
                <button type="button" className="link font-semibold" onClick={() => switchMode('city')}>Посчитать по Ростову</button>
              ) : (
                <>Цену подскажет диспетчер: <a className="tel link font-semibold" href={SITE.phoneHref}>{SITE.phoneDisplay}</a></>
              )}
            </p>
          )}

          <div className="mt-4 flex flex-wrap gap-x-7 gap-y-1 text-[15px]">
            {mode === 'intercity' && (
              <button type="button" onClick={startShared} className="link inline-flex min-h-10 items-center text-ink-2">Подобрать попутный эвакуатор</button>
            )}
            <Link href="/uslugi/m4-don/" className="link inline-flex min-h-10 items-center text-ink-2">Помощь на трассе М-4</Link>
          </div>
        </div>

        {/* результат */}
        <div ref={resultRef} aria-live="polite" className="order-3 min-w-0 scroll-mt-24 lg:order-none lg:col-span-12 lg:row-start-3">
          {mode === 'intercity' && calculated && !shownProblem && rs.status === 'error' && !useManual && (
            <div className="mt-8 border-t border-line pt-6">
              <p className="t-h3">Маршрут сейчас не строится</p>
              <p className="mt-2 max-w-[640px] text-ink-2">
                {rs.reason === 'same' ? 'Точки слишком близко друг к другу.' : 'Сервис маршрутов не ответил.'} Если знаете расстояние, посчитаем по нему — или позвоните диспетчеру.
              </p>
              <ManualKm value={manualKm} onChange={setManualKm} onApply={() => setUseManual(true)} />
            </div>
          )}

          {quote && (
            <div className="fade-in mt-8 grid gap-8 border-t border-line pt-7 lg:grid-cols-12 lg:gap-10">
              <div className="lg:col-span-7">
                <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                  <p className="text-[15px] text-muted">
                    {mode === 'intercity' ? (
                      <>
                        <T>{from?.label ?? ''}</T> — <T>{to?.label ?? ''}</T>
                        {quote.distanceKm ? <span className="nw">, {formatKm(quote.distanceKm)}</span> : null}
                        {route && !useManual ? <span className="nw">, ≈ {formatDuration(route.durationMin)}</span> : null}
                      </>
                    ) : (
                      findCategory(categoryId)?.label
                    )}
                  </p>
                  <button
                    type="button"
                    onClick={() => (mode === 'intercity' ? toRef.current?.focus() : catRef.current?.focus())}
                    className="link min-h-10 text-[15px]"
                  >
                    {mode === 'intercity' ? 'Изменить маршрут' : 'Изменить тип'}
                  </button>
                </div>
                <p className="t-num mt-2 text-[44px] leading-none font-semibold tracking-[-0.03em] lg:text-[56px]">
                  {quote.total === null ? 'Договорная' : <>от&nbsp;{formatRub(quote.total)}</>}
                </p>
                {useManual && <p className="mt-2 text-[15px] text-muted">Посчитано по расстоянию, которое вы указали.</p>}
                {quote.total !== null && (
                  <dl className="rule mt-6 border-y border-line text-[15px] lg:text-[16px]">
                    {quote.lines.map((l) => (
                      <div key={l.label} className="flex items-baseline justify-between gap-6 py-3">
                        <dt className="text-ink-2">{l.label}</dt>
                        <dd className="t-num shrink-0 font-medium whitespace-nowrap">{l.from ? 'от ' : ''}{formatRub(l.amount)}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                {quote.total === null && <p className="mt-3 text-ink-2">Для этой техники цену по городу называет диспетчер — она зависит от массы и габаритов.</p>}

                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  {sharedFirst ? (
                    <>
                      <button type="button" className="btn-primary" onClick={() => openOrder({ service: 'shared', calc: snapshotFor() })}>Подобрать попутный рейс</button>
                      <button type="button" className="btn-outline" onClick={() => openOrder({ service: 'individual', calc: snapshotFor() })}>Заказать сразу</button>
                    </>
                  ) : (
                    <>
                      <button type="button" className="btn-primary" onClick={() => openOrder({ service: 'individual', calc: snapshotFor() })}>Оформить заказ</button>
                      {mode === 'intercity' && (
                        <button type="button" className="btn-outline" onClick={() => openOrder({ service: 'shared', calc: snapshotFor() })}>Попутный эвакуатор</button>
                      )}
                    </>
                  )}
                </div>
              </div>

              <div className="lg:col-span-5">
                <ExtrasPanel extras={extras} setExtras={setExtras} />
                <ul className="mt-5 space-y-2 text-[14px] leading-relaxed text-muted">
                  {mode === 'intercity' && cityOnly && !useManual && <li>Расстояние посчитано от центра до центра города. С точными адресами километраж уточнится.</li>}
                  {mode === 'intercity' && <li>Технику тяжелее 5 т считаем так же — платформу диспетчер подберёт по массе и габаритам.</li>}
                  <li>Окончательную цену диспетчер подтвердит до выезда.</li>
                </ul>
                {outside && (
                  <p className="mt-4 border-l-2 border-accent pl-4 text-[15px]">
                    Обе точки за пределами Ростовской области. Мы работаем из Ростова — такую перевозку уточните у диспетчера:{' '}
                    <a href={SITE.phoneHref} className="tel link font-semibold">{SITE.phoneDisplay}</a>
                  </p>
                )}
                {mode === 'intercity' && !useManual && (
                  <button type="button" onClick={() => setUseManual(true)} className="link mt-4 min-h-10 text-[14px] text-muted">
                    Посчитать по своему расстоянию
                  </button>
                )}
                {mode === 'intercity' && useManual && (
                  <div className="mt-4">
                    <ManualKm value={manualKm} onChange={setManualKm} onApply={() => setUseManual(true)} />
                    <button type="button" onClick={() => setUseManual(false)} className="link mt-2 min-h-10 text-[14px]">Вернуться к расчёту по маршруту</button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );

  function snapshotFor() {
    return {
      mode, from, to, extras, quote: quote!, categoryId: mode === 'city' ? categoryId : undefined,
      distanceKm: quote!.distanceKm, distanceSource: mode === 'intercity' ? (useManual ? ('manual' as const) : ('route' as const)) : undefined,
    };
  }
}

function formatKm(km: number) {
  return `${new Intl.NumberFormat('ru-RU').format(Math.round(km)).replace(/\s/g, ' ')} км`;
}

function ManualKm({ value, onChange, onApply }: { value: string; onChange: (v: string) => void; onApply: () => void }) {
  const n = Number(value);
  return (
    <div className="mt-4 flex flex-wrap items-end gap-3">
      <label className="w-[200px]">
        <span className="field-label">Расстояние в одну сторону, км</span>
        <input className="input" inputMode="numeric" value={value} onChange={(e) => onChange(e.target.value.replace(/[^\d.,]/g, '').replace(',', '.'))} />
      </label>
      <button type="button" className="btn-dark" disabled={!(n > 0)} onClick={onApply}>Посчитать</button>
      <a href={SITE.phoneHref} className="btn-outline">Позвонить</a>
    </div>
  );
}

function ExtrasPanel({ extras, setExtras }: { extras: Extras; setExtras: (e: Extras) => void }) {
  const count = (extras.complexLoading ? 1 : 0) + (extras.blockedWheels ? 1 : 0) + (extras.transshipment ? 1 : 0) + extras.flags.length;
  return (
    <details className="group border-y border-line" open={count > 0}>
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 font-semibold [&::-webkit-details-marker]:hidden">
        <span>Доплаты и особенности{count ? <span className="ml-2 font-normal text-muted">выбрано: {count}</span> : null}</span>
        <ChevronDown className="shrink-0 transition-transform group-open:rotate-180" />
      </summary>
      <div className="rule border-t border-line text-[15px]">
        <label className="flex min-h-13 cursor-pointer items-center justify-between gap-4 py-3">
          <span className="flex items-center gap-3">
            <input type="checkbox" className="size-5 shrink-0 accent-[#191a1c]" checked={extras.complexLoading} onChange={(e) => setExtras({ ...extras, complexLoading: e.target.checked })} />
            Сложная погрузка: гараж, кювет
          </span>
          <span className="t-num shrink-0 whitespace-nowrap text-muted">от {formatRub(SURCHARGES.complexLoading.amount)}</span>
        </label>
        <div className="flex items-center justify-between gap-4 py-2">
          <span id="wheels-l">Заблокированные колёса <span className="nw text-muted">· {formatRub(SURCHARGES.blockedWheel.amount)} за каждое</span></span>
          <div className="flex shrink-0 items-center rounded-[var(--radius-ctl)] border border-line" role="group" aria-labelledby="wheels-l">
            <button type="button" className="flex size-11 items-center justify-center text-lg disabled:opacity-35" aria-label="Меньше" disabled={!extras.blockedWheels} onClick={() => setExtras({ ...extras, blockedWheels: extras.blockedWheels - 1 })}>−</button>
            <output className="t-num w-7 text-center font-semibold" aria-live="polite">{extras.blockedWheels}</output>
            <button type="button" className="flex size-11 items-center justify-center text-lg disabled:opacity-35" aria-label="Больше" disabled={extras.blockedWheels >= MAX_BLOCKED_WHEELS} onClick={() => setExtras({ ...extras, blockedWheels: extras.blockedWheels + 1 })}>+</button>
          </div>
        </div>
        <label className="flex cursor-pointer items-center justify-between gap-4 py-3">
          <span className="flex items-center gap-3">
            <input type="checkbox" className="size-5 shrink-0 accent-[#191a1c]" checked={extras.transshipment} onChange={(e) => setExtras({ ...extras, transshipment: e.target.checked })} />
            <span>Перегрузка на автовоз, фуру или пьедестал</span>
          </span>
          <span className="t-num shrink-0 whitespace-nowrap text-muted">от {formatRub(SURCHARGES.transshipment.amount)}</span>
        </label>
        <div className="py-4">
          <p className="mb-3 text-muted">Отметьте, если есть — цена не меняется, но водитель будет готов:</p>
          <div className="flex flex-wrap gap-2">
            {INFO_FLAGS.map((f) => {
              const on = extras.flags.includes(f.id);
              return (
                <button key={f.id} type="button" className="opt" aria-pressed={on} onClick={() => setExtras({ ...extras, flags: on ? extras.flags.filter((x) => x !== f.id) : [...extras.flags, f.id] })}>
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>
        <p className="py-3 text-[14px] text-muted">
          Отдельно оплачиваются простой — <span className="nw">{formatRub(CONDITIONS.idlePerHour)} в час</span> и ложный вызов — {CONDITIONS.falseCallShare * 100}% стоимости.
        </p>
      </div>
    </details>
  );
}

