'use client';

import { apiFetch } from '@/lib/api-client';
import { forwardRef, useEffect, useId, useImperativeHandle, useRef, useState } from 'react';
import { createPortal, flushSync } from 'react-dom';
import type { GeoPoint } from '@/lib/geo';
import { ArrowLeft, CloseIcon, PinIcon } from '@/components/icons';

export interface PlaceInputHandle {
  focus: () => void;
  /** Если пользователь ввёл текст, но не выбрал вариант — взять первый результат. */
  resolve: () => Promise<GeoPoint | null>;
}

interface Props {
  label: string;
  value: GeoPoint | null;
  onChange: (p: GeoPoint | null) => void;
  placeholder?: string;
  invalid?: boolean;
  /** Быстрый выбор, когда поле пустое. */
  suggestions?: GeoPoint[];
  suggestionsTitle?: string;
  className?: string;
}

/** Освободить место под выпадающим списком: подвинуть страницу, если поле у нижнего края. */
export function revealBelow(el: HTMLElement | null, need = 380) {
  if (!el) return;
  const r = el.getBoundingClientRect();
  const lack = r.bottom + need - window.innerHeight;
  if (lack > 0) window.scrollBy({ top: Math.min(lack, r.top - 90), behavior: 'smooth' });
}

async function search(q: string, signal?: AbortSignal): Promise<GeoPoint[]> {
  const res = await apiFetch(`/api/geocode/?q=${encodeURIComponent(q)}`, { signal });
  if (!res.ok) throw new Error('geocode');
  return ((await res.json()) as { results: GeoPoint[] }).results;
}

function useIsPhone() {
  const [v, setV] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const on = () => setV(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return v;
}

const PlaceInput = forwardRef<PlaceInputHandle, Props>(function PlaceInput(
  { label, value, onChange, placeholder, invalid, suggestions = [], suggestionsTitle = 'Популярные направления', className = '' },
  ref,
) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const sheetInputRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState(value?.label ?? '');
  const [items, setItems] = useState<GeoPoint[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [status, setStatus] = useState<'idle' | 'loading' | 'error' | 'empty'>('idle');
  const abortRef = useRef<AbortController | null>(null);
  const [typed, setTyped] = useState(false);
  const phone = useIsPhone();

  // синхронизация при внешнем изменении (обмен точек, выбор направления)
  const [prevValue, setPrevValue] = useState(value);
  if (value !== prevValue) {
    setPrevValue(value);
    // value = null из-за ввода текста — набранное не трогаем
    if (value || !typed) {
      setText(value?.label ?? '');
      setTyped(false);
    }
  }

  useEffect(() => {
    if (!typed) return;
    const q = text.trim();
    if (q.length < 2) return;
    const t = setTimeout(async () => {
      abortRef.current?.abort();
      const ac = new AbortController();
      abortRef.current = ac;
      setStatus('loading');
      try {
        const r = await search(q, ac.signal);
        if (ac.signal.aborted) return; // устаревший ответ
        setItems(r);
        setActive(r.length ? 0 : -1);
        setStatus(r.length ? 'idle' : 'empty');
      } catch {
        if (!ac.signal.aborted) setStatus('error');
      }
    }, 300);
    return () => clearTimeout(t);
  }, [text, typed]);

  // полноэкранный поиск на телефоне: без прокрутки страницы под ним
  useEffect(() => {
    if (!(open && phone)) return;
    const html = document.documentElement;
    html.style.overflow = 'hidden';
    return () => {
      html.style.overflow = '';
    };
  }, [open, phone]);

  const searching = typed && text.trim().length >= 2;
  const list: GeoPoint[] = searching ? items : suggestions;
  const showSuggestions = !searching && suggestions.length > 0;

  function pick(p: GeoPoint) {
    setTyped(false);
    setText(p.label);
    setOpen(false);
    setItems([]);
    setStatus('idle');
    onChange(p);
  }

  function openSheet() {
    // flushSync: поле в листе получает фокус в том же касании — так открывается клавиатура на iOS
    flushSync(() => setOpen(true));
    sheetInputRef.current?.focus();
    sheetInputRef.current?.select();
  }

  useImperativeHandle(ref, () => ({
    focus: () => (phone ? openSheet() : inputRef.current?.focus()),
    resolve: async () => {
      if (value && value.label === text) return value;
      const q = text.trim();
      if (q.length < 2) return null;
      try {
        const r = items.length ? items : await search(q);
        if (r[0]) {
          pick(r[0]);
          return r[0];
        }
      } catch {}
      return null;
    },
  }));

  function onType(v: string) {
    setTyped(true);
    if (v.trim().length < 2) { setItems([]); setStatus('idle'); }
    setText(v);
    setOpen(true);
    if (value) onChange(null);
  }

  function onKey(e: React.KeyboardEvent) {
    if (!open || !list.length) {
      if (e.key === 'ArrowDown') setOpen(true);
      return;
    }
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => (a + 1) % list.length); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => (a - 1 + list.length) % list.length); }
    else if (e.key === 'Enter' && active >= 0) { e.preventDefault(); pick(list[active]); }
    else if (e.key === 'Escape') setOpen(false);
  }

  const listId = `${id}-list`;
  const options = (
    <>
      {showSuggestions && <p className="px-4 pt-3 pb-1 text-[13px] font-medium text-muted">{suggestionsTitle}</p>}
      <ul id={listId} role="listbox" aria-label={showSuggestions ? suggestionsTitle : 'Результаты поиска'}>
        {list.map((p, i) => (
          <li
            key={p.id}
            id={`${id}-o${i}`}
            role="option"
            aria-selected={i === active}
            onMouseDown={(e) => { e.preventDefault(); pick(p); }}
            onMouseEnter={() => setActive(i)}
            className={`flex min-h-[52px] cursor-pointer items-center gap-3 px-4 py-2 ${i === active ? 'bg-surface' : ''}`}
          >
            <PinIcon className="shrink-0 text-muted" />
            <span className="min-w-0">
              <span className="block font-medium">{p.label}</span>
              {p.sublabel && <span className="block truncate text-[14px] text-muted">{p.sublabel}</span>}
            </span>
          </li>
        ))}
      </ul>
      {searching && status === 'loading' && !items.length && <p className="px-4 py-3 text-muted">Ищем…</p>}
      {searching && status === 'empty' && <p className="px-4 py-3 text-muted">Ничего не нашли. Попробуйте добавить область или улицу.</p>}
      {status === 'error' && <p className="px-4 py-3 text-muted">Поиск адресов сейчас недоступен. Позвоните — диспетчер посчитает по телефону.</p>}
    </>
  );
  const hasPanel = list.length > 0 || (searching && status !== 'idle') || status === 'error';

  return (
    <div className={`relative min-w-0 ${className}`}>
      <label htmlFor={`${id}-in`} className="pointer-events-none absolute top-[11px] left-4 text-[13px] leading-none font-medium text-muted">
        {label}
      </label>
      <input
        ref={inputRef}
        id={`${id}-in`}
        className={`block h-[64px] w-full min-w-0 bg-transparent pt-[22px] pl-4 text-[17px] font-medium outline-none placeholder:font-normal placeholder:text-[#8b8f94] ${phone ? 'cursor-pointer pr-16 caret-transparent' : 'pr-11'}`}
        role="combobox"
        aria-expanded={open && hasPanel}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={open && active >= 0 && !phone ? `${id}-o${active}` : undefined}
        aria-invalid={invalid || undefined}
        autoComplete="off"
        enterKeyHint="search"
        placeholder={placeholder}
        value={text}
        readOnly={phone}
        onClick={() => (phone ? openSheet() : setOpen(true))}
        onChange={(e) => onType(e.target.value)}
        onFocus={() => { if (!phone) { setOpen(true); setActive(-1); revealBelow(inputRef.current); } }}
        onBlur={() => { if (!phone) setTimeout(() => setOpen(false), 120); }}
        onKeyDown={(e) => {
          if (phone && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openSheet(); return; }
          onKey(e);
        }}
      />
      {text && !phone && (
        <button
          type="button"
          aria-label={`Очистить поле «${label}»`}
          className="absolute top-1/2 right-1.5 flex size-10 -translate-y-1/2 items-center justify-center rounded-lg text-muted hover:text-ink"
          onClick={() => { setText(''); setItems([]); onChange(null); setTyped(false); if (phone) openSheet(); else inputRef.current?.focus(); }}
        >
          <CloseIcon size={18} />
        </button>
      )}
      <p className="sr-only" aria-live="polite">
        {status === 'loading' ? 'Ищем…' : status === 'empty' ? 'Ничего не найдено' : open && searching && items.length ? `Найдено вариантов: ${items.length}` : ''}
      </p>

      {/* десктоп и планшет: выпадающий список под полем */}
      {!phone && open && hasPanel && (
        <div className="absolute top-[calc(100%+8px)] left-0 z-30 max-h-[360px] w-[max(100%,360px)] overflow-y-auto rounded-[var(--radius-ctl)] border border-line bg-white py-1 shadow-[0_12px_32px_-12px_rgb(25_26_28/0.25)]">
          {options}
        </div>
      )}

      {/* телефон: полноэкранный поиск */}
      {phone && open && typeof document !== 'undefined' &&
        createPortal(
          <div role="dialog" aria-modal="true" aria-label={label} className="fixed inset-0 z-[60] flex flex-col bg-white">
            <div className="flex items-center gap-1 border-b border-line px-2 pt-[env(safe-area-inset-top)]">
              <button type="button" className="flex size-12 shrink-0 items-center justify-center" aria-label="Назад" onClick={() => setOpen(false)}>
                <ArrowLeft />
              </button>
              <div className="relative min-w-0 flex-1">
                <span className="absolute top-[9px] left-0 text-[12px] leading-none font-medium text-muted">{label}</span>
                <input
                  ref={sheetInputRef}
                  className="block h-[60px] w-full bg-transparent pt-[16px] pr-10 text-[17px] font-medium outline-none placeholder:font-normal placeholder:text-[#8b8f94]"
                  role="combobox"
                  aria-expanded={hasPanel}
                  aria-controls={listId}
                  aria-autocomplete="list"
                  autoComplete="off"
                  enterKeyHint="search"
                  inputMode="search"
                  placeholder={placeholder}
                  value={text}
                  onChange={(e) => onType(e.target.value)}
                  onKeyDown={onKey}
                />
                {text && (
                  <button
                    type="button"
                    aria-label="Очистить"
                    className="absolute top-1/2 right-0 flex size-10 -translate-y-1/2 items-center justify-center text-muted"
                    onClick={() => { setText(''); setItems([]); setTyped(false); sheetInputRef.current?.focus(); }}
                  >
                    <CloseIcon size={18} />
                  </button>
                )}
              </div>
            </div>
            <div className="flex-1 overflow-y-auto overscroll-contain pb-[env(safe-area-inset-bottom)]">{options}</div>
          </div>,
          document.body,
        )}
    </div>
  );
});

export default PlaceInput;
