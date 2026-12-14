'use client';

import { apiFetch, STATIC_EXPORT } from '@/lib/api-client';
import { leadText } from '@/lib/lead-text';
import { goal, GOALS } from '@/lib/metrika';
import Link from 'next/link';
import { ChatIcon, PhoneIcon } from '@/components/icons';
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { CONDITIONS, M4_DIRECTIONS, PHOTO_LIMITS, WAIT_OPTIONS, type LeadInput } from '@/lib/lead-schema';
import { CITY_CATEGORIES, CITY_GROUPS, findCategory, formatRub, HEAVY_MASS_T } from '@/lib/pricing';
import { SITE } from '@/lib/site';
import { todayIso, uid } from '@/lib/format';
import type { OrderRequest } from './OrderProvider';

const DRAFT_KEY = 'evak161-order-draft';

interface Draft {
  phone: string;
  name: string;
  model: string;
  transport: string;
  condition: string;
  asap: boolean;
  date: string;
  fromAddress: string;
  toAddress: string;
  comment: string;
  massOver5t: boolean;
  massT: string;
  dimensions: string;
  waitOption: string;
  waitFrom: string;
  waitTo: string;
  consent: boolean;
}

const EMPTY: Draft = {
  phone: '', name: '', model: '', transport: '', condition: '', asap: true, date: '', fromAddress: '', toAddress: '',
  comment: '', massOver5t: false, massT: '', dimensions: '', waitOption: '', waitFrom: '', waitTo: '', consent: false,
};

type Result =
  | { kind: 'accepted' | 'duplicate'; message?: string }
  | { kind: 'demo'; message: string }
  | { kind: 'max'; text: string }
  | { kind: 'error'; message: string; field?: string };

function loadDraft(): Draft {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    return raw ? { ...EMPTY, ...JSON.parse(raw), consent: false } : EMPTY;
  } catch {
    return EMPTY;
  }
}

export default function OrderDialog({ request, onClose }: { request: OrderRequest; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const idemRef = useRef(uid());
  const id = useId();
  const [d, setD] = useState<Draft>(() => {
    const base = typeof window === 'undefined' ? EMPTY : loadDraft();
    if (request.service !== 'help' && request.calc.mode === 'city' && request.calc.categoryId) {
      return { ...base, transport: request.calc.categoryId };
    }
    if (request.service === 'help' && !base.condition) return { ...base, condition: 'no-start' };
    return base;
  });
  const [photos, setPhotos] = useState<File[]>([]);
  const [photoError, setPhotoError] = useState('');
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  useEffect(() => {
    const dlg = ref.current;
    if (dlg && !dlg.open) dlg.showModal();
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = '';
    };
  }, []);

  // ввод не теряется при закрытии, ошибке или возврате
  useEffect(() => {
    try {
      const { consent: _c, ...rest } = d;
      void _c;
      localStorage.setItem(DRAFT_KEY, JSON.stringify(rest));
    } catch {}
  }, [d]);

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((p) => ({ ...p, [k]: v }));

  const calc = request.service !== 'help' ? request.calc : null;
  const shared = request.service === 'shared';
  const cat = findCategory(d.transport);
  const askMass = d.massOver5t || !!cat?.heavy;
  const title = request.service === 'help' ? 'Помощь на трассе' : shared ? 'Подобрать попутный эвакуатор' : 'Оформить перевозку';

  function addPhotos(list: FileList | null) {
    setPhotoError('');
    if (!list) return;
    const next = [...photos];
    for (const f of Array.from(list)) {
      if (next.length >= PHOTO_LIMITS.maxFiles) {
        setPhotoError(`Можно приложить до ${PHOTO_LIMITS.maxFiles} фото`);
        break;
      }
      if (!f.type.startsWith('image/')) {
        setPhotoError(`«${f.name}» — не изображение`);
        continue;
      }
      if (f.size > PHOTO_LIMITS.maxBytes) {
        setPhotoError(`«${f.name}» больше 8 МБ`);
        continue;
      }
      next.push(f);
    }
    setPhotos(next);
  }

  function focusField(name?: string) {
    if (!name) return;
    const el = formRef.current?.querySelector<HTMLElement>(`[data-field="${name.split('.')[0]}"]`);
    el?.focus();
    el?.scrollIntoView({ block: 'center' });
  }

  function clientCheck(): { message: string; field: string } | null {
    const digits = d.phone.replace(/\D/g, '');
    if (!(digits.length === 11 && /^[78]/.test(digits)) && !(digits.length === 10 && digits[0] === '9'))
      return { field: 'phone', message: 'Укажите телефон: +7 900 000-00-00' };
    if (!d.transport) return { field: 'transport', message: 'Выберите тип транспорта' };
    if (!d.condition) return { field: 'condition', message: 'Укажите состояние транспорта' };
    if (!d.asap && !d.date) return { field: 'date', message: 'Укажите дату или «Как можно скорее»' };
    if (shared && !d.waitOption) return { field: 'wait', message: 'Выберите, сколько можете подождать' };
    if (shared && d.waitOption === 'custom' && (!d.waitFrom || !d.waitTo || d.waitTo < d.waitFrom))
      return { field: 'wait', message: 'Укажите корректный диапазон дат' };
    if (!d.consent) return { field: 'consent', message: 'Отметьте согласие на обработку персональных данных' };
    return null;
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    const err = clientCheck();
    if (err) {
      setResult({ kind: 'error', ...err });
      focusField(err.field);
      return;
    }
    const digits = d.phone.replace(/\D/g, '');
    const phone = digits.length === 10 ? '+7' + digits : '+7' + digits.slice(1);
    const payload: LeadInput = {
      kind: request.service === 'help' ? 'm4' : calc!.mode,
      service: request.service,
      idempotencyKey: idemRef.current,
      phone,
      name: d.name,
      model: d.model,
      transport: d.transport,
      condition: d.condition,
      asap: d.asap,
      date: d.asap ? '' : d.date,
      fromAddress: d.fromAddress,
      toAddress: d.toAddress,
      comment: d.comment,
      massOver5t: d.massOver5t,
      massT: askMass ? d.massT : '',
      dimensions: askMass ? d.dimensions : '',
      consent: true,
      website: (formRef.current?.elements.namedItem('website') as HTMLInputElement | null)?.value ?? '',
    };
    if (calc) {
      Object.assign(payload, {
        from: calc.from ?? undefined,
        to: calc.to ?? undefined,
        distanceKm: calc.distanceKm,
        distanceSource: calc.distanceSource,
        categoryId: calc.categoryId,
        extras: calc.extras,
        clientTotal: calc.quote.total,
      });
      if (shared) payload.wait = { option: d.waitOption, ...(d.waitOption === 'custom' ? { dateFrom: d.waitFrom, dateTo: d.waitTo } : {}) };
    } else if (request.service === 'help') {
      payload.m4 = request.m4;
    }

    // без сервера (GitHub Pages) заявка уходит диспетчеру через MAX готовым текстом
    if (STATIC_EXPORT) {
      setResult({ kind: 'max', text: leadText(payload, { total: calc?.quote.total, photos: photos.length }) });
      return;
    }

    const fd = new FormData();
    fd.set('payload', JSON.stringify(payload));
    photos.forEach((p) => fd.append('photos', p));
    setSending(true);
    setResult(null);
    try {
      const res = await apiFetch('/api/lead/', { method: 'POST', body: fd });
      const data = (await res.json().catch(() => ({}))) as { status?: string; message?: string; field?: string };
      if (data.status === 'accepted' || data.status === 'duplicate') {
        localStorage.removeItem(DRAFT_KEY);
        if (data.status === 'accepted') goal(GOALS.orderSend, { service: request.service, via: 'form' });
        setResult({ kind: data.status, message: data.message });
      } else if (data.status === 'demo') {
        setResult({ kind: 'demo', message: data.message ?? 'Деморежим' });
      } else {
        setResult({ kind: 'error', message: data.message ?? 'Не удалось отправить заявку', field: data.field });
        focusField(data.field);
      }
    } catch {
      setResult({ kind: 'error', message: 'Нет связи с сервером. Данные сохранены — попробуйте ещё раз или позвоните.' });
    } finally {
      setSending(false);
    }
  }

  const done = result && result.kind !== 'error';
  const errFor = (f: string) => (result?.kind === 'error' && result.field?.split('.')[0] === f ? result.message : '');

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      aria-labelledby={`${id}-t`}
      className="m-0 h-[100dvh] max-h-none w-full max-w-none overflow-hidden bg-white p-0 text-ink sm:m-auto sm:h-fit sm:max-h-[min(92dvh,900px)] sm:max-w-[600px] sm:rounded-[var(--radius-block)] sm:shadow-[0_24px_64px_-24px_rgb(25_26_28/0.45)]"
    >
      <div className="flex h-full max-h-[inherit] flex-col">
        <header className="flex items-center justify-between gap-4 border-b border-line px-4 py-3 sm:px-6">
          <h2 id={`${id}-t`} className="text-[19px] font-semibold tracking-[-0.01em] sm:text-[22px]">{result?.kind === 'max' ? 'Последний шаг' : done ? 'Заявка' : title}</h2>
          <button type="button" onClick={onClose} className="btn -mr-2 min-h-12 min-w-12 px-0 text-muted hover:text-ink" aria-label="Закрыть">
            <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          </button>
        </header>

        {result?.kind === 'max' ? (
          <MaxHandoff text={result.text} service={request.service} onSent={() => localStorage.removeItem(DRAFT_KEY)} />
        ) : done ? (
          <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
            {result.kind === 'demo' ? (
              <>
                <p className="mb-2 text-lg font-semibold">Заявка не отправлена</p>
                <p className="t-lead mb-5">{result.message} Введённые данные сохранены в этом браузере.</p>
              </>
            ) : (
              <>
                <p className="mb-2 text-lg font-semibold text-ok">{result.kind === 'duplicate' ? 'Эта заявка уже у диспетчера' : 'Заявка принята'}</p>
                <p className="t-lead mb-5">Диспетчер перезвонит, уточнит детали и подтвердит итоговую стоимость до выезда.</p>
              </>
            )}
            <a href={SITE.phoneHref} className="btn-dark w-full"><PhoneIcon size={18} /><span className="tel">{SITE.phoneDisplay}</span></a>
            <button type="button" onClick={onClose} className="btn-outline mt-3 w-full">Закрыть</button>
          </div>
        ) : (
          <form ref={formRef} onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 space-y-5 overflow-y-auto overscroll-contain px-4 py-5 sm:px-6">
              <Summary request={request} />

              {shared && (
                <fieldset data-field="wait" tabIndex={-1} className="border-y border-line py-4">
                  <legend className="sr-only">Срок ожидания</legend>
                  <p className="font-semibold">Сколько можете подождать?</p>
                  <p className="mt-1 text-[15px] text-ink-2">
                    Цену назовёт диспетчер после подбора. Если подходящего рейса не будет, предложим обычную перевозку.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="Срок ожидания">
                    {WAIT_OPTIONS.map((w) => (
                      <button key={w.id} type="button" role="radio" aria-checked={d.waitOption === w.id} className="opt" onClick={() => set('waitOption', w.id)}>
                        {w.label}
                      </button>
                    ))}
                  </div>
                  {d.waitOption === 'custom' && (
                    <div className="mt-3 grid grid-cols-2 gap-3">
                      <label><span className="field-label">С</span><input type="date" className="input" min={todayIso()} value={d.waitFrom} onChange={(e) => set('waitFrom', e.target.value)} /></label>
                      <label><span className="field-label">По</span><input type="date" className="input" min={d.waitFrom || todayIso()} value={d.waitTo} onChange={(e) => set('waitTo', e.target.value)} /></label>
                    </div>
                  )}
                  <FieldError msg={errFor('wait')} />
                </fieldset>
              )}

              <label className="block">
                <span className="field-label">Телефон <Req /></span>
                <input data-field="phone" type="tel" inputMode="tel" autoComplete="tel" className="input" placeholder="+7 900 000-00-00" value={d.phone} onChange={(e) => set('phone', e.target.value)} aria-invalid={!!errFor('phone')} />
                <FieldError msg={errFor('phone')} />
              </label>

              <label className="block">
                <span className="field-label">Транспорт <Req /></span>
                <select data-field="transport" className="input" value={d.transport} onChange={(e) => set('transport', e.target.value)} aria-invalid={!!errFor('transport')}>
                  <option value="">Выберите тип</option>
                  {CITY_GROUPS.map((g) => (
                    <optgroup key={g} label={g}>
                      {CITY_CATEGORIES.filter((c) => c.group === g).map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                    </optgroup>
                  ))}
                </select>
                {cat?.note && <p className="mt-1.5 text-sm text-muted">{cat.note}</p>}
                <FieldError msg={errFor('transport')} />
              </label>

              <fieldset data-field="condition" tabIndex={-1}>
                <legend className="field-label">Состояние <Req /></legend>
                <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Состояние">
                  {CONDITIONS.map((c) => (
                    <button key={c.id} type="button" role="radio" aria-checked={d.condition === c.id} className="opt" onClick={() => set('condition', c.id)}>{c.label}</button>
                  ))}
                </div>
                <FieldError msg={errFor('condition')} />
              </fieldset>

              <div>
                <label className="flex min-h-12 cursor-pointer items-center gap-3">
                  <input type="checkbox" className="size-5 shrink-0 accent-[#191a1c]" checked={d.massOver5t} onChange={(e) => set('massOver5t', e.target.checked)} />
                  <span>Масса свыше {HEAVY_MASS_T} т</span>
                </label>
                {askMass && (
                  <div className="mt-2 grid gap-3 border-l-2 border-line pl-4 sm:grid-cols-2">
                    <p className="text-sm text-ink-2 sm:col-span-2">Цена не меняется — по массе и габаритам диспетчер подберёт платформу.</p>
                    <label><span className="field-label">Масса, т</span><input className="input" inputMode="decimal" value={d.massT} onChange={(e) => set('massT', e.target.value)} /></label>
                    <label><span className="field-label">Габариты (Д×Ш×В)</span><input className="input" placeholder="например, 7×2,5×3 м" value={d.dimensions} onChange={(e) => set('dimensions', e.target.value)} /></label>
                  </div>
                )}
              </div>

              <fieldset data-field="date" tabIndex={-1}>
                <legend className="field-label">Когда <Req /></legend>
                <div className="flex flex-wrap items-center gap-2">
                  <button type="button" className="opt" aria-pressed={d.asap} onClick={() => set('asap', true)}>Как можно скорее</button>
                  <button type="button" className="opt" aria-pressed={!d.asap} onClick={() => set('asap', false)}>Выбрать дату</button>
                </div>
                {!d.asap && <input type="date" aria-label="Дата перевозки" className="input mt-3" min={todayIso()} value={d.date} onChange={(e) => set('date', e.target.value)} />}
                <FieldError msg={errFor('date')} />
              </fieldset>

              <details className="group border-y border-line" open={!!(d.name || d.model || d.fromAddress || d.toAddress || d.comment || photos.length)}>
                <summary className="flex min-h-13 cursor-pointer list-none items-center justify-between font-medium [&::-webkit-details-marker]:hidden">
                  Дополнительно: имя, модель, адреса, фото
                  <svg className="transition-transform group-open:rotate-180" width="18" height="18" viewBox="0 0 24 24" aria-hidden><path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" fill="none" /></svg>
                </summary>
                <div className="space-y-4 border-t border-line py-4">
                  <label className="block"><span className="field-label">Имя</span><input className="input" autoComplete="given-name" value={d.name} onChange={(e) => set('name', e.target.value)} /></label>
                  <label className="block"><span className="field-label">Марка и модель</span><input className="input" placeholder="например, Kia Rio" value={d.model} onChange={(e) => set('model', e.target.value)} /></label>
                  {request.service !== 'help' && (
                    <>
                      <label className="block"><span className="field-label">Точный адрес подачи</span><input className="input" autoComplete="off" value={d.fromAddress} onChange={(e) => set('fromAddress', e.target.value)} /></label>
                      <label className="block"><span className="field-label">Точный адрес доставки</span><input className="input" autoComplete="off" value={d.toAddress} onChange={(e) => set('toAddress', e.target.value)} /></label>
                    </>
                  )}
                  <div data-field="photos" tabIndex={-1}>
                    <span className="field-label">Фото транспорта (до {PHOTO_LIMITS.maxFiles}, JPG/PNG/HEIC до 8 МБ)</span>
                    <label className="btn-outline w-full cursor-pointer">
                      <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { addPhotos(e.target.files); e.target.value = ''; }} />
                      Добавить фото
                    </label>
                    {photos.length > 0 && (
                      <ul className="rule mt-2 text-[15px]">
                        {photos.map((p, i) => (
                          <li key={i} className="flex items-center justify-between gap-3 py-1.5">
                            <span className="truncate">{p.name}</span>
                            <button type="button" className="btn min-h-11 px-3 text-muted hover:text-danger" onClick={() => setPhotos(photos.filter((_, j) => j !== i))}>Убрать</button>
                          </li>
                        ))}
                      </ul>
                    )}
                    <FieldError msg={photoError || errFor('photos')} />
                  </div>
                  <label className="block"><span className="field-label">Комментарий</span><textarea className="input min-h-24 py-3" rows={3} value={d.comment} onChange={(e) => set('comment', e.target.value)} /></label>
                </div>
              </details>

              <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />

              <label className="flex cursor-pointer items-start gap-3" data-field="consent" tabIndex={-1}>
                <input type="checkbox" className="mt-0.5 size-5 shrink-0 accent-[#191a1c]" checked={d.consent} onChange={(e) => set('consent', e.target.checked)} aria-invalid={!!errFor('consent')} />
                <span className="text-[15px] text-ink-2">
                  Даю <Link href="/soglasie-na-obrabotku-personalnyh-dannyh/" target="_blank" className="underline">согласие на обработку персональных данных</Link> и принимаю условия{' '}
                  <Link href="/privacy/" target="_blank" className="underline">политики обработки персональных данных</Link>.
                </span>
              </label>
              <FieldError msg={errFor('consent')} />

              {result?.kind === 'error' && !result.field && (
                <div role="alert" className="border-l-2 border-danger pl-4 text-[15px]">
                  {result.message} <a href={SITE.phoneHref} className="tel font-semibold underline">{SITE.phoneDisplay}</a>
                </div>
              )}
            </div>
            <footer className="border-t border-line bg-white px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] sm:px-6">
              <button type="submit" className="btn-primary w-full" disabled={sending}>
                {sending ? 'Отправляем…' : shared ? 'Подобрать попутный эвакуатор' : request.service === 'help' ? 'Вызвать помощь' : 'Отправить заявку'}
              </button>
              <p className="mt-2 text-center text-sm text-muted">или позвоните: <a href={SITE.phoneHref} className="tel font-semibold text-ink underline">{SITE.phoneDisplay}</a></p>
            </footer>
          </form>
        )}
      </div>
    </dialog>
  );
}

function Req() {
  return <span className="text-danger" aria-hidden>*</span>;
}

function FieldError({ msg }: { msg?: string }) {
  if (!msg) return null;
  return <p role="alert" className="mt-1.5 text-sm font-medium text-danger">{msg}</p>;
}

function Summary({ request }: { request: OrderRequest }) {
  if (request.service === 'help') {
    const m = request.m4;
    return (
      <dl className="rule border-y border-line text-[15px]">
        <Row k="Трасса" v={`М-4 «Дон»${m.km ? `, ${m.km} км` : ''}`} />
        <Row k="Направление" v={M4_DIRECTIONS.find((x) => x.id === m.direction)?.label ?? '—'} />
        {m.landmark && <Row k="Ориентир" v={m.landmark} />}
        <Row k="Координаты" v={m.coords ? `${m.coords.lat.toFixed(5)}, ${m.coords.lon.toFixed(5)}` : 'не переданы'} />
      </dl>
    );
  }
  const c = request.calc;
  const total = c.quote.total === null ? 'договорная' : `от ${formatRub(c.quote.total)}`;
  return (
    <dl className="rule border-y border-line text-[15px]">
      {c.mode === 'intercity' ? (
        <Row k="Маршрут" v={`${c.from?.label} — ${c.to?.label}, ${c.distanceKm} км${c.distanceSource === 'manual' ? ' (по вашему расстоянию)' : ''}`} />
      ) : (
        <Row k="По Ростову" v={findCategory(c.categoryId)?.label ?? ''} />
      )}
      <Row k={request.service === 'shared' ? 'Обычная цена' : 'Стоимость'} v={request.service === 'shared' ? `${total} — попутная индивидуально` : total} />
    </dl>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-4 py-2.5">
      <dt className="text-muted">{k}</dt>
      <dd className="text-right font-medium">{v}</dd>
    </div>
  );
}

/** Передача готовой заявки в чат MAX: текст копируется, чат открывается в новой вкладке. */
function MaxHandoff({ text, service, onSent }: { text: string; service: string; onSent: () => void }) {
  const [copied, setCopied] = useState<boolean | null>(null);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }
  return (
    <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
      <p className="text-[17px] font-semibold">Отправьте заявку диспетчеру в MAX</p>
      <p className="mt-1.5 text-[15px] text-ink-2">
        Мы подготовили текст заявки. Нажмите кнопку — текст скопируется и откроется чат. Вставьте его в сообщение и отправьте: диспетчер ответит и подтвердит цену.
      </p>
      <a
        href={SITE.maxHref}
        target="_blank"
        rel="noopener noreferrer"
        className="btn-primary mt-5 w-full"
        onClick={() => {
          copy();
          onSent();
          goal(GOALS.orderSend, { service, via: 'max' });
        }}
      >
        <ChatIcon size={20} />
        Скопировать и открыть MAX
      </a>
      <p className="mt-2 min-h-5 text-[14px] text-muted" aria-live="polite">
        {copied === true && 'Текст скопирован — вставьте его в чат.'}
        {copied === false && 'Не удалось скопировать автоматически — выделите текст ниже и скопируйте.'}
      </p>
      <textarea readOnly value={text} rows={8} aria-label="Текст заявки" className="input mt-2 min-h-40 py-3 text-[15px]" onFocus={(e) => e.currentTarget.select()} />
      <button type="button" className="link mt-2 min-h-10 text-[15px]" onClick={copy}>Скопировать текст</button>
      <div className="mt-5 border-t border-line pt-5">
        <p className="text-[15px] text-ink-2">Нет MAX или срочно — позвоните, диспетчер на связи круглосуточно.</p>
        <a href={SITE.phoneHref} className="btn-dark mt-3 w-full"><PhoneIcon size={18} /><span className="tel">{SITE.phoneDisplay}</span></a>
      </div>
    </div>
  );
}
