'use client';

import { forwardRef, useEffect, useId, useImperativeHandle, useRef, useState } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { CITY_CATEGORIES, CITY_GROUPS, findCategory, formatRub } from '@/lib/pricing';
import { ArrowLeft, ChevronDown } from '@/components/icons';
import { revealBelow } from './PlaceInput';

export interface CategoryFieldHandle {
  focus: () => void;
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

/** Выбор типа транспорта с ценой «от»: выпадающий список на десктопе, полноэкранный — на телефоне. */
const CategoryField = forwardRef<CategoryFieldHandle, { value: string; onChange: (id: string) => void; invalid?: boolean }>(function CategoryField({ value, onChange, invalid }, ref) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const btnRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const phone = useIsPhone();
  const current = findCategory(value);

  useImperativeHandle(ref, () => ({ focus: () => btnRef.current?.focus() }));

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => { if (!phone && !rootRef.current?.contains(e.target as Node)) setOpen(false); };
    const onEsc = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); btnRef.current?.focus(); } };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onEsc);
    if (phone) document.documentElement.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onEsc);
      document.documentElement.style.overflow = '';
    };
  }, [open, phone]);

  function show() {
    flushSync(() => setOpen(true));
    if (!phone) {
      searchRef.current?.focus({ preventScroll: true });
      revealBelow(btnRef.current, 420);
    }
  }

  function pick(cid: string) {
    onChange(cid);
    setOpen(false);
    setQ('');
    btnRef.current?.focus();
  }

  const cats = CITY_CATEGORIES.filter((c) => !q || c.label.toLowerCase().includes(q.trim().toLowerCase()));
  const listbox = (
    <div role="listbox" aria-label="Тип транспорта" id={`${id}-list`}>
      {CITY_GROUPS.map((g) => {
        const list = cats.filter((c) => c.group === g);
        if (!list.length) return null;
        return (
          <div key={g} role="group" aria-label={g}>
            <p className="px-4 pt-4 pb-1 text-[13px] font-medium text-muted">{g}</p>
            {list.map((c) => (
              <button
                key={c.id}
                type="button"
                role="option"
                aria-selected={c.id === value}
                onClick={() => pick(c.id)}
                className={`flex min-h-12 w-full items-center justify-between gap-4 px-4 py-2 text-left hover:bg-surface ${c.id === value ? 'bg-surface font-semibold' : ''}`}
              >
                <span>{c.label}</span>
                <span className="t-num shrink-0 text-[15px] whitespace-nowrap text-muted">{c.price ? `от ${formatRub(c.price)}` : 'договорная'}</span>
              </button>
            ))}
          </div>
        );
      })}
      {!cats.length && <p className="px-4 py-4 text-muted">Не нашли такой техники. Позвоните — подскажем.</p>}
    </div>
  );

  const search = (
    <input
      ref={searchRef}
      className="input"
      placeholder="Найти: кроссовер, Газель, трактор…"
      value={q}
      onChange={(e) => setQ(e.target.value)}
      aria-label="Поиск по типам транспорта"
      aria-controls={`${id}-list`}
    />
  );

  return (
    <div ref={rootRef} className="relative min-w-0">
      <span className="pointer-events-none absolute top-[11px] left-4 text-[13px] leading-none font-medium text-muted">Тип транспорта</span>
      <button
        ref={btnRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-describedby={invalid ? `${id}-err` : undefined}
        onClick={() => (open ? setOpen(false) : show())}
        className="flex h-[64px] w-full items-center justify-between gap-3 pt-[22px] pr-4 pl-4 text-left text-[17px] font-medium"
      >
        <span className={`truncate ${current ? '' : 'font-normal text-[#8b8f94]'}`}>{current ? current.label : 'Выберите из списка'}</span>
        <span className="flex shrink-0 items-center gap-2 -translate-y-[11px]">
          {current && <span className="t-num text-[15px] font-normal whitespace-nowrap text-muted">{current.price ? `от ${formatRub(current.price)}` : 'договорная'}</span>}
          <ChevronDown className={`transition-transform ${open ? 'rotate-180' : ''}`} />
        </span>
      </button>

      {invalid && <span id={`${id}-err`} className="sr-only">Выберите тип транспорта</span>}
      {!phone && open && (
        <div className="absolute top-[calc(100%+8px)] left-0 z-30 w-[max(100%,420px)] rounded-[var(--radius-ctl)] border border-line bg-white shadow-[0_12px_32px_-12px_rgb(25_26_28/0.25)]">
          <div className="border-b border-line p-3">{search}</div>
          <div className="max-h-[340px] overflow-y-auto pb-2">{listbox}</div>
        </div>
      )}

      {phone && open && typeof document !== 'undefined' &&
        createPortal(
          <div role="dialog" aria-modal="true" aria-label="Тип транспорта" className="fixed inset-0 z-[60] flex flex-col bg-white">
            <div className="flex items-center gap-1 border-b border-line px-2 pt-[env(safe-area-inset-top)]">
              <button type="button" className="flex size-12 shrink-0 items-center justify-center" aria-label="Назад" onClick={() => setOpen(false)}>
                <ArrowLeft />
              </button>
              <p className="text-[17px] font-semibold">Тип транспорта</p>
            </div>
            <div className="border-b border-line px-4 py-3">{search}</div>
            <div className="flex-1 overflow-y-auto overscroll-contain pb-[env(safe-area-inset-bottom)]">{listbox}</div>
          </div>,
          document.body,
        )}
    </div>
  );
});

export default CategoryField;
