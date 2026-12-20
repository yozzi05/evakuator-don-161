import type { OrderRequest } from '@/components/order/OrderProvider';
import { CONDITIONS, M4_DIRECTIONS, WAIT_OPTIONS } from './lead-schema';
import { findCategory, formatRub } from './pricing';

const dateRu = (iso: string) => iso.split('-').reverse().join('.');

/** Необязательные уточнения к заказу: всё, чего нет, диспетчер спросит сам. */
export interface OrderDetails {
  vehicle: string;
  condition: string;
  date: string; // пусто — как можно скорее
  wait: string;
}

/** Сообщение диспетчеру для MAX: человек отправляет его сам, от своего имени. */
export function orderText(r: OrderRequest, d: OrderDetails): string {
  const L: string[] = [];
  if (r.service === 'help') {
    const m = r.m4;
    L.push('Здравствуйте! Нужен эвакуатор на трассе М-4.');
    const direction = M4_DIRECTIONS.find((x) => x.id === m.direction)?.label;
    const place = [m.km && `${m.km} км`, direction].filter(Boolean).join(', ');
    if (place) L.push(`Место: ${place}`);
    if (m.landmark) L.push(`Ориентир: ${m.landmark}`);
    if (m.coords) L.push(`Координаты: ${m.coords.lat.toFixed(5)}, ${m.coords.lon.toFixed(5)} — https://yandex.ru/maps/?pt=${m.coords.lon},${m.coords.lat}&z=16`);
  } else {
    const c = r.calc;
    L.push(r.service === 'shared' ? 'Здравствуйте! Нужен попутный эвакуатор.' : 'Здравствуйте! Нужен эвакуатор.');
    if (c.mode === 'intercity') L.push(`Маршрут: ${c.from?.label} — ${c.to?.label}${c.distanceKm ? `, ${Math.round(c.distanceKm)} км` : ''}`);
    else L.push(`По Ростову: ${findCategory(c.categoryId)?.label ?? ''}`);
    L.push(`Расчёт на сайте: ${c.quote.total === null ? 'договорная' : `от ${formatRub(c.quote.total)}`}`);
    const wheels = c.extras.blockedWheels;
    if (wheels) L.push(`Заблокировано колёс: ${wheels}`);
    if (c.extras.complexLoading) L.push('Сложная погрузка');
  }
  if (d.vehicle.trim()) L.push(`Машина: ${d.vehicle.trim()}`);
  const condition = CONDITIONS.find((c) => c.id === d.condition);
  if (condition) L.push(`Состояние: ${condition.label}`);
  const wait = WAIT_OPTIONS.find((w) => w.id === d.wait);
  if (wait) L.push(`Могу подождать: ${wait.label}`);
  else if (r.service !== 'shared') L.push(`Когда: ${d.date ? dateRu(d.date) : 'как можно скорее'}`);
  return L.join('\n').replace(/[\u00a0\u202f]/g, ' ');
}
