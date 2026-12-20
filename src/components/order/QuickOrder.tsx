'use client';

import Link from 'next/link';
import { useEffect, useId, useRef, useState } from 'react';
import { ChatIcon, PhoneIcon } from '@/components/icons';
import { todayIso } from '@/lib/format';
import { CONDITIONS, WAIT_OPTIONS } from '@/lib/lead-schema';
import { orderText, type OrderDetails } from '@/lib/lead-text';
import { goal, GOALS } from '@/lib/metrika';
import { SITE } from '@/lib/site';
import OrderSummary from './OrderSummary';
import type { OrderRequest } from './OrderProvider';

// «Другое» и «Свои даты» требуют пояснений — их проще сказать диспетчеру
const CONDITION_CHIPS = CONDITIONS.filter((c) => c.id !== 'other');
const WAIT_CHIPS = WAIT_OPTIONS.filter((w) => w.id !== 'custom');

/**
 * Заказ на сайте без сервера: один экран, ни одного обязательного поля.
 * Телефон не спрашиваем — человек звонит или пишет в MAX сам.
 */
export default function QuickOrder({ request, onClose }: { request: OrderRequest; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [d, setD] = useState<OrderDetails>({ vehicle: '', condition: '', date: '', wait: '' });
  const [sent, setSent] = useState<'copied' | 'manual' | null>(null);
  const shared = request.service === 'shared';
  const help = request.service === 'help';
  const text = orderText(request, d);
  const set = (p: Partial<OrderDetails>) => setD((v) => ({ ...v, ...p }));

  useEffect(() => {
    const dlg = ref.current;
    if (dlg && !dlg.open) dlg.showModal();
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = '';
    };
  }, []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setSent('copied');
    } catch {
      setSent('manual');
    }
  }

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      aria-labelledby={`${id}-t`}
      className="m-0 mt-auto h-fit max-h-[100dvh] w-full max-w-none overflow-hidden rounded-t-[var(--radius-block)] bg-white p-0 text-ink sm:m-auto sm:max-h-[min(92dvh,900px)] sm:max-w-[560px] sm:rounded-[var(--radius-block)] sm:shadow-[0_24px_64px_-24px_rgb(25_26_28/0.45)]"
    >
      <div className="flex max-h-[inherit] flex-col">
        <header className="flex items-center justify-between gap-4 border-b border-line px-4 py-3 sm:px-6">
          <h2 id={`${id}-t`} className="text-[19px] font-semibold tracking-[-0.01em] sm:text-[22px]">
            {help ? 'Помощь на трассе' : shared ? 'Попутный эвакуатор' : 'Заказать эвакуатор'}
          </h2>
          <button type="button" onClick={onClose} className="btn -mr-2 min-h-12 min-w-12 px-0 text-muted hover:text-ink" aria-label="Закрыть">
            <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          </button>
        </header>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-4 py-5 sm:px-6">
          <OrderSummary request={request} />

          {sent ? (
            <div role="status">
              <p className="text-[17px] font-semibold">{sent === 'copied' ? 'Вставьте текст в чат MAX и отправьте' : 'Скопируйте текст и отправьте в MAX'}</p>
              <p className="mt-1.5 text-[15px] text-ink-2">
                {sent === 'copied' ? 'Текст уже скопирован. Диспетчер ответит в чате и подтвердит цену.' : 'Автоматически скопировать не получилось. Нажмите на текст, чтобы выделить его.'}
              </p>
              <textarea readOnly value={text} rows={6} aria-label="Текст сообщения" className="input mt-3 min-h-36 py-3 text-[15px]" onFocus={(e) => e.currentTarget.select()} />
            </div>
          ) : (
            <>
              <p className="text-[15px] text-ink-2">Поля ниже можно не заполнять: диспетчер всё уточнит сам.</p>
              <label className="block">
                <span className="field-label">Какая машина</span>
                <input className="input" autoComplete="off" maxLength={80} placeholder="например, Kia Rio" value={d.vehicle} onChange={(e) => set({ vehicle: e.target.value })} />
              </label>
              <Chips label="Состояние" options={CONDITION_CHIPS} value={d.condition} onChange={(condition) => set({ condition })} />
              {shared && <Chips label="Сколько можете подождать" options={WAIT_CHIPS} value={d.wait} onChange={(wait) => set({ wait })} />}
              {!shared && !help && (
                <label className="block">
                  <span className="field-label">Дата, если не срочно</span>
                  <input type="date" className="input" min={todayIso()} value={d.date} onChange={(e) => set({ date: e.target.value })} />
                </label>
              )}
            </>
          )}
        </div>

        <footer className="border-t border-line bg-white px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] sm:px-6">
          <a href={SITE.phoneHref} className="btn-primary w-full">
            <PhoneIcon size={20} />
            <span>Позвонить</span>
            <span className="tel font-medium">{SITE.phoneDisplay}</span>
          </a>
          <a
            href={SITE.maxHref}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-dark mt-2 w-full"
            onClick={() => {
              copy();
              goal(GOALS.orderSend, { service: request.service, via: 'max' });
            }}
          >
            <ChatIcon size={20} />
            {sent ? 'Открыть MAX ещё раз' : 'Отправить в MAX'}
          </a>
          <p className="mt-2 text-center text-[13px] text-muted">
            Текст заказа скопируется, вставьте его в чат. <Link href="/privacy/" target="_blank" className="underline">Как обрабатываем данные</Link>
          </p>
        </footer>
      </div>
    </dialog>
  );
}

function Chips({ label, options, value, onChange }: { label: string; options: readonly { id: string; label: string }[]; value: string; onChange: (id: string) => void }) {
  return (
    <div role="group" aria-label={label}>
      <span className="field-label">{label}</span>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button key={o.id} type="button" className="opt" aria-pressed={value === o.id} onClick={() => onChange(value === o.id ? '' : o.id)}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}
