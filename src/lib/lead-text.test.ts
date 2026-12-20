import { describe, expect, it } from 'vitest';
import type { OrderRequest } from '@/components/order/OrderProvider';
import type { GeoPoint } from './geo';
import { orderText } from './lead-text';
import { calcIntercity } from './pricing';

const point = (label: string): GeoPoint => ({ id: label, label, sublabel: '', lat: 47, lon: 39, kind: 'city', inRegion: false, settlement: label });
const empty = { vehicle: '', condition: '', date: '', wait: '' };
const route = (service: 'individual' | 'shared'): OrderRequest => ({
  service,
  calc: {
    mode: 'intercity',
    from: point('Ростов-на-Дону'),
    to: point('Краснодар'),
    distanceKm: 273,
    extras: { complexLoading: false, blockedWheels: 2, transshipment: false, flags: [] },
    quote: calcIntercity(273, { blockedWheels: 2 }),
  },
});

describe('сообщение диспетчеру', () => {
  it('готово без единого заполненного поля', () => {
    const t = orderText(route('individual'), empty);
    expect(t).toContain('Маршрут: Ростов-на-Дону — Краснодар, 273 км');
    expect(t).toContain('Расчёт на сайте: от 18 370 ₽');
    expect(t).toContain('Заблокировано колёс: 2');
    expect(t).toContain('Когда: как можно скорее');
    expect(t).not.toMatch(/Машина|Состояние|undefined|null/);
  });
  it('добавляет уточнения', () => {
    const t = orderText(route('individual'), { ...empty, vehicle: ' Kia Rio ', condition: 'no-start', date: '2026-12-25' });
    expect(t).toContain('Машина: Kia Rio');
    expect(t).toContain('Состояние: Не заводится');
    expect(t).toContain('Когда: 25.12.2026');
  });
  it('попутка и трасса', () => {
    expect(orderText(route('shared'), { ...empty, wait: 'week' })).toContain('Могу подождать: До недели');
    const help = orderText({ service: 'help', m4: { km: '', direction: 'unknown', landmark: '', coords: { lat: 47.3, lon: 39.8 } } }, empty);
    expect(help).toContain('47.30000, 39.80000');
  });
});
