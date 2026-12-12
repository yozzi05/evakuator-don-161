import { describe, expect, it } from 'vitest';
import { calcCity, calcIntercity, CITY_CATEGORIES, formatRub, PricingError } from './pricing';

describe('межгород: контрольные расчёты владельца', () => {
  it('1 км = 1550', () => expect(calcIntercity(1).total).toBe(1550));
  it('100 км = 7490', () => expect(calcIntercity(100).total).toBe(7490));
  it('500 км = 31490 (одинаково для мотоцикла и фуры — категория не участвует)', () => {
    expect(calcIntercity(500).total).toBe(31490);
  });
  it('500 км с двумя заблокированными колёсами = 31990', () => {
    expect(calcIntercity(500, { blockedWheels: 2 }).total).toBe(31990);
  });
  it('расстояние не удваивается', () => {
    expect(calcIntercity(300).lines[0].amount).toBe(18000);
  });
  it('сложная погрузка и перегрузка добавляются однократно', () => {
    expect(calcIntercity(100, { complexLoading: true, transshipment: true }).total).toBe(7490 + 500 + 1490);
  });
  it('флаги ДТП/руль/подвеска/подъезд — без наценки', () => {
    const q = calcIntercity(100, { flags: ['dtp', 'steering', 'suspension', 'access'] });
    expect(q.total).toBe(7490);
    expect(q.infoFlags).toHaveLength(4);
  });
  it('ноль, минус и мусор отклоняются', () => {
    expect(() => calcIntercity(0)).toThrow(PricingError);
    expect(() => calcIntercity(-5)).toThrow(PricingError);
    expect(() => calcIntercity('abc')).toThrow(PricingError);
  });
  it('доли километра округляются, но не ниже 1 км', () => {
    expect(calcIntercity(0.3).distanceKm).toBe(1);
    expect(calcIntercity(99.6).distanceKm).toBe(100);
  });
  it('неверное число колёс отклоняется', () => {
    expect(() => calcIntercity(10, { blockedWheels: -1 })).toThrow(PricingError);
    expect(() => calcIntercity(10, { blockedWheels: 99 })).toThrow(PricingError);
  });
});

describe('по Ростову', () => {
  it('внедорожник с четырьмя заблокированными колёсами = 3190', () => {
    expect(calcCity('suv', { blockedWheels: 4 }).total).toBe(3190);
  });
  it('без 1490 и километража', () => {
    const q = calcCity('car-light');
    expect(q.total).toBe(1790);
    expect(q.lines).toHaveLength(1);
  });
  it('фура, тягач, прицеп, автобус — договорная', () => {
    for (const id of ['semi', 'tractor-unit', 'trailer', 'bus']) expect(calcCity(id).total).toBeNull();
  });
  it('прайс категорий совпадает с владельцем', () => {
    const p = Object.fromEntries(CITY_CATEGORIES.map((c) => [c.id, c.price]));
    expect(p).toMatchObject({
      'car-light': 1790, moto: 1790, atv: 1790, snowmobile: 1790, 'car-heavy': 1990, crossover: 1990,
      suv: 2190, minibus: 2290, 'gazel-tent': 2290, 'gazel-van': 2590, 'truck-35': 2590, 'truck-7': 2990,
      forklift: 2490, 'mini-excavator': 2490, 'mini-backhoe': 2490, 'wheel-tractor': 2690,
      'crawler-tractor': 2690, mtz: 2690, roller: 2690, cabin: 3590, manipulator: 3690,
    });
  });
  it('неизвестная категория — ошибка', () => expect(() => calcCity('x')).toThrow(PricingError));
});

it('формат рублей', () => expect(formatRub(31490)).toBe('31 490 ₽'));
