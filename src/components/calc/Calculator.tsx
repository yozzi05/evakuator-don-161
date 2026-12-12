'use client';

import { apiFetch } from '@/lib/api-client';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { GeoPoint, RouteResult } from '@/lib/geo';
import {
  calcCity, calcIntercity, CITY_CATEGORIES, CITY_GROUPS, CONDITIONS, findCategory, formatRub, INFO_FLAGS,
  INTERCITY, MAX_BLOCKED_WHEELS, NO_EXTRAS, SURCHARGES, type Extras, type Quote,
} from '@/lib/pricing';
import { QUICK_FAR, QUICK_NEAR } from '@/lib/directions';
import { ROSTOV_POINT, SITE } from '@/lib/site';
import { formatDuration } from '@/lib/format';
import { useOrder } from '@/components/order/OrderProvider';
import PlaceInput, { type PlaceInputHandle } from './PlaceInput';

const RouteMap = dynamic(() => import('./RouteMap'), { ssr: false });

type Mode = 'intercity' | 'city';
type RouteState = { status: 'idle' } | { status: 'ok'; key: string; route: RouteResult } | { status: 'error'; key: string; reason: string };

const pairKey = (a: GeoPoint | null, b: GeoPoint | null) => (a && b ? `${a.lat},${a.lon};${b.lat},${b.lon}` : '');

const STORE_KEY = 'evak161-calc';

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

function pointsProblem(from: GeoPoint | null, to: GeoPoint | null): string | null {
  if (!from) return 'Укажите, откуда забрать машину';
  if (!to) return 'Укажите, куда доставить машину';
  if (haversine(from, to) < 0.3) return 'Точки совпадают — укажите разные места';
  if (from.settlement && from.settlement.toLowerCase() === to.settlement.toLowerCase() && from.inRegion === to.inRegion) {
    return 'same-settlement';
  }
  return null;
}

function useIsDesktop() {
  const [v, setV] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const on = () => setV(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return v;
}

export default function Calculator({ heading, media, initialMode = 'intercity', initialFrom, initialTo, autoCalc }: Props) {
  const { setSnapshot, openOrder } = useOrder();
  const [mode, setMode] = useState<Mode>(initialMode);
  const [from, setFrom] = useState<GeoPoint | null>(initialFrom ?? ROSTOV_POINT);
  const [to, setTo] = useState<GeoPoint | null>(initialTo ?? null);
  const [routeState, setRouteState] = useState<RouteState>({ status: 'idle' });
  const [manualKm, setManualKm] = useState('');
  const [useManual, setUseManual] = useState(false);
  const [extras, setExtras] = useState<Extras>(NO_EXTRAS);
  const [categoryId, setCategoryId] = useState<string>('');
  const [catQuery, setCatQuery] = useState('');
  const [calculated, setCalculated] = useState(!!(autoCalc && initialFrom && initialTo));
  const [problem, setProblem] = useState<string | null>(null);
  const [mapOpen, setMapOpen] = useState(false);
  const isDesktop = useIsDesktop();
  const [nonce, setNonce] = useState(0);
  const fromRef = useRef<PlaceInputHandle>(null);
  const toRef = useRef<PlaceInputHandle>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const restored = useRef(false);

  // восстановление после возврата на страницу
  useEffect(() => {
    if (restored.current) return;
    restored.current = true;
    if (initialTo) return;
    try {
      // восстановление из хранилища браузера возможно только после гидратации
      const s = JSON.parse(sessionStorage.getItem(STORE_KEY) || 'null');
      if (!s) return;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- синхронизация с sessionStorage
      setMode(s.mode ?? 'intercity');
      if (s.from) setFrom(s.from);
      if (s.to) setTo(s.to);
      if (s.extras) setExtras({ ...NO_EXTRAS, ...s.extras });
      if (s.categoryId) setCategoryId(s.categoryId);
      if (s.manualKm) setManualKm(s.manualKm);
      if (s.useManual) setUseManual(true);
      if (s.calculated) setCalculated(true);
    } catch {}
  }, [initialTo]);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORE_KEY, JSON.stringify({ mode, from, to, extras, categoryId, manualKm, useManual, calculated }));
    } catch {}
  }, [mode, from, to, extras, categoryId, manualKm, useManual, calculated]);


  // проблема с точками вычисляется из текущего ввода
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
  // ожидание ответа для текущей пары точек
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

  async function onCalculate() {
    if (mode === 'city') {
      if (!categoryId) {
        setProblem('Выберите тип транспорта');
        return;
      }
      setProblem(null);
      setCalculated(true);
      requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }));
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
    requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }));
  }

  function swap() {
    setFrom(to);
    setTo(from);
  }

  function editRoute() {
    toRef.current?.focus();
    document.getElementById('calc')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  const route = rs.status === 'ok' ? rs.route : null;
  const showMap = mode === 'intercity' && !useManual && !!route && !!from && !!to && !shownProblem;
  const cityOnly = from && to && (from.kind === 'city' || to.kind === 'city');
  const outside = from && to && !from.inRegion && !to.inRegion;
  const cats = CITY_CATEGORIES.filter((c) => !catQuery || c.label.toLowerCase().includes(catQuery.trim().toLowerCase()));

  const mapEl = showMap ? <RouteMap geometry={route!.geometry} from={from!} to={to!} className="h-full min-h-[320px] w-full" /> : null;

  return (
    <section id="calc" className="border-b border-line bg-white">
      <div className="wrap grid gap-6 pt-6 pb-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-10 lg:pt-10 lg:pb-14">
        <div className="min-w-0">
          {heading}

          <div className="mt-5 rounded-2xl border border-line p-4 sm:p-5">
            <div role="tablist" aria-label="Тип перевозки" className="grid grid-cols-2 rounded-xl bg-surface p-1">
              {(['intercity', 'city'] as const).map((m) => (
                <button
                  key={m}
                  role="tab"
                  type="button"
                  aria-selected={mode === m}
                  onClick={() => { setMode(m); setProblem(null); setCalculated(false); }}
                  className={`min-h-11 rounded-lg text-[15px] font-semibold transition-colors ${mode === m ? 'bg-white text-ink shadow-sm' : 'text-muted hover:text-ink'}`}
                >
                  {m === 'intercity' ? 'Межгород' : 'По Ростову'}
                </button>
              ))}
            </div>

            {mode === 'intercity' ? (
              <div className="mt-4">
                <div className="flex items-center gap-2">
                  <div className="grid min-w-0 flex-1 gap-3">
                    <PlaceInput ref={fromRef} label="Откуда" value={from} onChange={pickFrom} placeholder="Город или адрес" invalid={shownProblem === 'Укажите, откуда забрать машину'} />
                    <PlaceInput ref={toRef} label="Куда" value={to} onChange={pickTo} placeholder="Город или адрес" invalid={shownProblem === 'Укажите, куда доставить машину'} />
                  </div>
                  <button
                    type="button"
                    onClick={swap}
                    aria-label="Поменять «Откуда» и «Куда» местами"
                    className="mt-7 flex size-12 shrink-0 items-center justify-center rounded-full border border-line bg-white text-ink hover:border-ink"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden><path d="M7 4v16M7 20l-3-3M7 20l3-3M17 20V4M17 4l-3 3M17 4l3 3" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  </button>
                </div>
                <div className="mt-3 space-y-2">
                  <div className="chip-row" role="group" aria-label="Быстрый выбор: рядом с Ростовом">
                    {QUICK_NEAR.map((p) => (
                      <button key={p.id} type="button" className="chip" aria-pressed={to?.id === p.id} onClick={() => pickTo(p)}>{p.label}</button>
                    ))}
                  </div>
                  <div className="chip-row items-center" role="group" aria-label="Примеры дальних направлений">
                    <span className="shrink-0 text-sm text-muted">Дальние, например:</span>
                    {QUICK_FAR.map((p) => (
                      <button key={p.id} type="button" className="chip" aria-pressed={to?.id === p.id} onClick={() => pickTo(p)}>{p.label}</button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-4">
                <label className="field-label" htmlFor="cat-q">Тип транспорта</label>
                <input id="cat-q" className="input" placeholder="Поиск: кроссовер, Газель, трактор…" value={catQuery} onChange={(e) => setCatQuery(e.target.value)} />
                <div role="radiogroup" aria-label="Тип транспорта" className="mt-2 max-h-72 overflow-y-auto rounded-xl border border-line">
                  {CITY_GROUPS.map((g) => {
                    const list = cats.filter((c) => c.group === g);
                    if (!list.length) return null;
                    return (
                      <div key={g}>
                        <p className="sticky top-0 bg-surface px-3.5 py-1.5 text-xs font-semibold tracking-wide text-muted uppercase">{g}</p>
                        {list.map((c) => (
                          <label key={c.id} className="flex min-h-12 cursor-pointer items-center justify-between gap-3 border-t border-line px-3.5 first-of-type:border-t-0 hover:bg-surface">
                            <span className="flex items-center gap-3">
                              <input type="radio" name="city-cat" className="size-5 shrink-0 accent-ink" checked={categoryId === c.id} onChange={() => { setCategoryId(c.id); setProblem(null); }} />
                              {c.label}
                            </span>
                            <span className="shrink-0 text-[15px] text-muted">{c.price ? `от ${formatRub(c.price)}` : 'договорная'}</span>
                          </label>
                        ))}
                      </div>
                    );
                  })}
                  {!cats.length && <p className="px-3.5 py-3 text-muted">Не нашли. Позвоните — подскажем.</p>}
                </div>
                {findCategory(categoryId)?.note && <p className="mt-2 text-sm text-muted">{findCategory(categoryId)!.note}</p>}
              </div>
            )}

            {shownProblem && shownProblem !== 'same-settlement' && <p role="alert" className="mt-3 text-[15px] font-medium text-danger">{shownProblem}</p>}
            {shownProblem === 'same-settlement' && (
              <div role="alert" className="mt-3 rounded-xl bg-surface p-3 text-[15px]">
                Обе точки в одном населённом пункте, а межгородской тариф действует между разными.{' '}
                {from?.settlement === 'Ростов-на-Дону' ? (
                  <button type="button" className="font-semibold underline" onClick={() => { setMode('city'); setProblem(null); setCalculated(false); }}>Посчитать по Ростову</button>
                ) : (
                  <>Стоимость подскажет диспетчер: <a className="font-semibold underline" href={SITE.phoneHref}>{SITE.phoneDisplay}</a></>
                )}
              </div>
            )}

            <button type="button" onClick={onCalculate} className="btn-primary mt-4 w-full" disabled={routeLoading}>
              {routeLoading ? 'Строим маршрут…' : 'Рассчитать стоимость'}
            </button>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-[15px]">
              <a href={SITE.phoneHref} className="inline-flex min-h-11 items-center gap-2 font-semibold">
                <PhoneIcon /> {SITE.phoneDisplay}
              </a>
              <Link href="/uslugi/m4-don/" className="inline-flex min-h-11 items-center font-medium text-accent-hover underline underline-offset-4">Сломались на трассе?</Link>
            </div>
          </div>

          {/* ---------- результат ---------- */}
          <div ref={resultRef} aria-live="polite" className="scroll-mt-24">
            {mode === 'intercity' && calculated && !shownProblem && rs.status === 'error' && !useManual && (
              <div className="mt-4 rounded-2xl border border-line p-4 sm:p-5">
                <p className="font-semibold">Не удалось построить маршрут</p>
                <p className="mt-1 text-[15px] text-ink-2">
                  {rs.status === 'error' && rs.reason === 'same' ? 'Точки слишком близко.' : 'Сервис маршрутов сейчас недоступен.'} Если знаете расстояние, посчитаем по нему — или позвоните диспетчеру.
                </p>
                <ManualKm value={manualKm} onChange={setManualKm} onApply={() => setUseManual(true)} />
              </div>
            )}

            {quote && (
              <div className="mt-4 rounded-2xl border-2 border-ink p-4 sm:p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <p className="text-[15px] text-muted">
                    {mode === 'intercity'
                      ? <>{from?.label} → {to?.label}{route && !useManual ? `, ≈ ${formatDuration(route.durationMin)} в пути` : ''}</>
                      : findCategory(categoryId)?.label}
                  </p>
                  <button type="button" onClick={mode === 'intercity' ? editRoute : () => document.getElementById('cat-q')?.focus()} className="min-h-11 text-[15px] font-medium underline underline-offset-4">
                    {mode === 'intercity' ? 'Изменить маршрут' : 'Изменить тип'}
                  </button>
                </div>
                <p className="mt-1 text-[40px] leading-none font-bold tracking-tight sm:text-[46px]">
                  {quote.total === null ? 'Договорная' : <>от {formatRub(quote.total)}</>}
                </p>
                {useManual && <p className="mt-1 text-sm font-medium text-accent-hover">Рассчитано по вашему расстоянию</p>}
                {quote.total !== null && (
                  <dl className="divided mt-4 text-[15px]">
                    {quote.lines.map((l) => (
                      <div key={l.label} className="flex justify-between gap-4 py-2">
                        <dt className="text-ink-2">{l.label}</dt>
                        <dd className="shrink-0 font-medium">{l.from ? 'от ' : ''}{formatRub(l.amount)}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                {quote.total === null && <p className="mt-2 text-[15px] text-ink-2">Для этой техники цена по городу договорная — диспетчер назовёт её по телефону.</p>}

                <Extras extras={extras} setExtras={setExtras} />

                {mode === 'intercity' && cityOnly && !useManual && (
                  <p className="mt-3 text-sm text-muted">Указан город без адреса — расстояние посчитано до центра. Точные адреса уточнят километраж.</p>
                )}
                {mode === 'intercity' && (
                  <p className="mt-2 text-sm text-muted">Для техники тяжелее 5 т расчёт тот же — диспетчер подберёт платформу по массе и габаритам.</p>
                )}
                {outside && (
                  <div className="mt-3 rounded-xl bg-accent-soft p-3 text-[15px]">
                    Обе точки за пределами Ростовской области. Мы базируемся в Ростове — возможность такой перевозки уточните у диспетчера:{' '}
                    <a href={SITE.phoneHref} className="font-semibold underline">{SITE.phoneDisplay}</a>
                  </div>
                )}
                <p className="mt-3 text-sm text-muted">Итоговую стоимость диспетчер подтверждает до выезда.</p>

                <div className="mt-4 grid gap-2.5">
                  <button type="button" className="btn-primary w-full" onClick={() => openOrder({ service: 'individual', calc: snapshotFor() })}>
                    Заказать перевозку
                  </button>
                  {mode === 'intercity' && (
                    <>
                      <button type="button" className="btn-outline w-full" onClick={() => openOrder({ service: 'shared', calc: snapshotFor() })}>
                        Подобрать попутный эвакуатор
                      </button>
                      <p className="text-sm text-muted">Если даты гибкие, подберём машину, которая уже едет в вашу сторону, — так бывает дешевле. Цена индивидуальна.</p>
                    </>
                  )}
                </div>
              </div>
            )}

            {mode === 'intercity' && quote && !useManual && (
              <button type="button" onClick={() => setUseManual(true)} className="mt-2 min-h-11 text-sm text-muted underline underline-offset-4">
                Посчитать по известному расстоянию
              </button>
            )}
            {mode === 'intercity' && useManual && calculated && !shownProblem && (
              <div className="mt-4 rounded-2xl border border-line p-4 sm:p-5">
                <ManualKm value={manualKm} onChange={setManualKm} onApply={() => setUseManual(true)} />
                <button type="button" onClick={() => setUseManual(false)} className="mt-2 min-h-11 text-sm underline">Вернуться к расчёту по маршруту</button>
              </div>
            )}
          </div>
        </div>

        {/* ---------- фото или карта ---------- */}
        <div className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          {showMap ? (
            isDesktop ? (
              <div className="h-[min(78vh,640px)]">{mapEl}</div>
            ) : (
              <div>
                <button type="button" className="btn-outline w-full" aria-expanded={mapOpen} onClick={() => setMapOpen((v) => !v)}>
                  {mapOpen ? 'Скрыть карту' : 'Показать маршрут на карте'}
                </button>
                {mapOpen && <div className="mt-3 h-[360px]">{mapEl}</div>}
              </div>
            )
          ) : (
            <div className="aspect-[16/9] overflow-hidden rounded-[var(--radius-card)] bg-surface lg:aspect-[4/3.4]">{media}</div>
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

function ManualKm({ value, onChange, onApply }: { value: string; onChange: (v: string) => void; onApply: () => void }) {
  const n = Number(value);
  return (
    <div className="mt-3 flex flex-wrap items-end gap-3">
      <label className="min-w-[140px] flex-1">
        <span className="field-label">Расстояние в одну сторону, км</span>
        <input className="input" inputMode="numeric" value={value} onChange={(e) => onChange(e.target.value.replace(/[^\d.,]/g, '').replace(',', '.'))} />
      </label>
      <button type="button" className="btn-dark" disabled={!(n > 0)} onClick={onApply}>Посчитать</button>
      <a href={SITE.phoneHref} className="btn-outline">Позвонить</a>
    </div>
  );
}

function Extras({ extras, setExtras }: { extras: Extras; setExtras: (e: Extras) => void }) {
  const count = (extras.complexLoading ? 1 : 0) + (extras.blockedWheels ? 1 : 0) + (extras.transshipment ? 1 : 0) + extras.flags.length;
  return (
    <details className="group mt-4 rounded-xl border border-line" open={count > 0}>
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between px-4 text-[15px] font-medium">
        <span>Доплаты и особенности{count ? ` · ${count}` : ''}</span>
        <svg className="transition-transform group-open:rotate-180" width="18" height="18" viewBox="0 0 24 24" aria-hidden><path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" fill="none" /></svg>
      </summary>
      <div className="divided border-t border-line px-4 text-[15px]">
        <label className="flex min-h-12 cursor-pointer items-center justify-between gap-3 py-2">
          <span className="flex items-center gap-3">
            <input type="checkbox" className="size-5 shrink-0 accent-ink" checked={extras.complexLoading} onChange={(e) => setExtras({ ...extras, complexLoading: e.target.checked })} />
            {SURCHARGES.complexLoading.label}
          </span>
          <span className="shrink-0 text-muted">от {formatRub(SURCHARGES.complexLoading.amount)}</span>
        </label>
        <div className="flex min-h-12 items-center justify-between gap-3 py-2">
          <span id="wheels-l">Заблокированные колёса <span className="text-muted">· {formatRub(SURCHARGES.blockedWheel.amount)} за каждое</span></span>
          <div className="flex shrink-0 items-center" role="group" aria-labelledby="wheels-l">
            <button type="button" className="btn size-11 rounded-full border border-line px-0" aria-label="Меньше" disabled={!extras.blockedWheels} onClick={() => setExtras({ ...extras, blockedWheels: extras.blockedWheels - 1 })}>−</button>
            <output className="w-8 text-center font-semibold" aria-live="polite">{extras.blockedWheels}</output>
            <button type="button" className="btn size-11 rounded-full border border-line px-0" aria-label="Больше" disabled={extras.blockedWheels >= MAX_BLOCKED_WHEELS} onClick={() => setExtras({ ...extras, blockedWheels: extras.blockedWheels + 1 })}>+</button>
          </div>
        </div>
        <label className="flex min-h-12 cursor-pointer items-center justify-between gap-3 py-2">
          <span className="flex items-center gap-3">
            <input type="checkbox" className="size-5 shrink-0 accent-ink" checked={extras.transshipment} onChange={(e) => setExtras({ ...extras, transshipment: e.target.checked })} />
            <span>{SURCHARGES.transshipment.label} <span className="text-muted">— только по запросу</span></span>
          </span>
          <span className="shrink-0 text-muted">от {formatRub(SURCHARGES.transshipment.amount)}</span>
        </label>
        <div className="py-3">
          <p className="mb-2 text-muted">Передадим диспетчеру, без наценки в расчёте:</p>
          <div className="flex flex-wrap gap-2">
            {INFO_FLAGS.map((f) => {
              const on = extras.flags.includes(f.id);
              return (
                <button key={f.id} type="button" className="chip" aria-pressed={on} onClick={() => setExtras({ ...extras, flags: on ? extras.flags.filter((x) => x !== f.id) : [...extras.flags, f.id] })}>
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>
        <p className="py-3 text-sm text-muted">
          Не входят в расчёт: простой — {formatRub(CONDITIONS.idlePerHour)}/час, ложный вызов — {CONDITIONS.falseCallShare * 100}% стоимости заказа.
        </p>
      </div>
    </details>
  );
}

function PhoneIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden className="text-accent-hover">
      <path fill="currentColor" d="M6.6 10.8a15.1 15.1 0 006.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 013 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z" />
    </svg>
  );
}

export { PhoneIcon };
export const PRICE_LINE = `${INTERCITY.perKm} ₽/км в одну сторону + погрузка от ${formatRub(INTERCITY.loading)}`;
