'use client';

import { apiFetch } from '@/lib/api-client';
import { forwardRef, useEffect, useId, useImperativeHandle, useRef, useState } from 'react';
import type { GeoPoint } from '@/lib/geo';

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
}

async function search(q: string, signal?: AbortSignal): Promise<GeoPoint[]> {
  const res = await apiFetch(`/api/geocode/?q=${encodeURIComponent(q)}`, { signal });
  if (!res.ok) throw new Error('geocode');
  return ((await res.json()) as { results: GeoPoint[] }).results;
}

const PlaceInput = forwardRef<PlaceInputHandle, Props>(function PlaceInput({ label, value, onChange, placeholder, invalid }, ref) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState(value?.label ?? '');
  const [items, setItems] = useState<GeoPoint[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [status, setStatus] = useState<'idle' | 'loading' | 'error' | 'empty'>('idle');
  const abortRef = useRef<AbortController | null>(null);
  const typedRef = useRef(false);

  // синхронизация при внешнем изменении (обмен точек, быстрые варианты)
  useEffect(() => {
    setText(value?.label ?? '');
    typedRef.current = false;
  }, [value]);

  useEffect(() => {
    if (!typedRef.current) return;
    const q = text.trim();
    if (q.length < 2) {
      setItems([]);
      setStatus('idle');
      return;
    }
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
        setOpen(true);
      } catch {
        if (!ac.signal.aborted) setStatus('error');
      }
    }, 300);
    return () => clearTimeout(t);
  }, [text]);

  function pick(p: GeoPoint) {
    typedRef.current = false;
    setText(p.label);
    setOpen(false);
    setItems([]);
    onChange(p);
  }

  useImperativeHandle(ref, () => ({
    focus: () => inputRef.current?.focus(),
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

  const listId = `${id}-list`;
  return (
    <div className="relative">
      <label htmlFor={`${id}-in`} className="field-label">{label}</label>
      <input
        ref={inputRef}
        id={`${id}-in`}
        className="input pr-10"
        role="combobox"
        aria-expanded={open && items.length > 0}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={open && active >= 0 ? `${id}-o${active}` : undefined}
        aria-invalid={invalid || undefined}
        autoComplete="off"
        enterKeyHint="search"
        placeholder={placeholder}
        value={text}
        onChange={(e) => {
          typedRef.current = true;
          setText(e.target.value);
          if (value) onChange(null);
        }}
        onFocus={() => items.length && setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={(e) => {
          if (!open || !items.length) return;
          if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => (a + 1) % items.length); }
          else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => (a - 1 + items.length) % items.length); }
          else if (e.key === 'Enter' && active >= 0) { e.preventDefault(); pick(items[active]); }
          else if (e.key === 'Escape') setOpen(false);
        }}
      />
      {text && (
        <button
          type="button"
          aria-label={`Очистить поле «${label}»`}
          className="absolute right-1 bottom-0 flex size-12 items-center justify-center text-muted hover:text-ink"
          onClick={() => { setText(''); setItems([]); onChange(null); inputRef.current?.focus(); }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
        </button>
      )}
      <p className="sr-only" aria-live="polite">
        {status === 'loading' ? 'Ищем…' : status === 'empty' ? 'Ничего не найдено' : open && items.length ? `Найдено вариантов: ${items.length}` : ''}
      </p>
      {open && (items.length > 0 || status === 'empty' || status === 'error') && (
        <ul id={listId} role="listbox" className="absolute z-30 mt-1 max-h-72 w-full overflow-y-auto rounded-xl border border-line bg-white py-1 shadow-lg">
          {items.map((p, i) => (
            <li
              key={p.id}
              id={`${id}-o${i}`}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => { e.preventDefault(); pick(p); }}
              onMouseEnter={() => setActive(i)}
              className={`cursor-pointer px-3.5 py-2.5 ${i === active ? 'bg-surface' : ''}`}
            >
              <span className="block font-medium">{p.label}</span>
              {p.sublabel && <span className="block text-sm text-muted">{p.sublabel}</span>}
            </li>
          ))}
          {status === 'empty' && <li className="px-3.5 py-2.5 text-muted">Ничего не нашли. Уточните город или адрес с регионом.</li>}
          {status === 'error' && <li className="px-3.5 py-2.5 text-muted">Поиск адресов временно недоступен.</li>}
        </ul>
      )}
      {status === 'error' && !open && <p className="mt-1.5 text-sm text-muted">Поиск адресов временно недоступен.</p>}
    </div>
  );
});

export default PlaceInput;
