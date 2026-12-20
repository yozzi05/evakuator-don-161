import { M4_DIRECTIONS } from '@/lib/lead-schema';
import { findCategory, formatRub } from '@/lib/pricing';
import type { OrderRequest } from './OrderProvider';

/** Маршрут и цена в окне заказа. */
export default function OrderSummary({ request }: { request: OrderRequest }) {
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
