import { describe, expect, it, vi } from 'vitest';
import { leadSchema } from './lead-schema';
import { checkPhoto, formatLead, isDuplicate, verifyPrice } from './lead-server';

vi.mock('./geo', () => ({ route: vi.fn(async () => ({ distanceKm: 500, durationMin: 400, geometry: [] })) }));

const base = {
  kind: 'intercity', service: 'individual', idempotencyKey: 'abcdefgh1', phone: '+7 (900) 111-22-33',
  transport: 'semi', condition: 'runs', asap: true, consent: true,
  from: { label: 'Ростов-на-Дону', lat: 47.22, lon: 39.71, inRegion: true },
  to: { label: 'Краснодар', lat: 45.03, lon: 38.97, inRegion: false },
  distanceKm: 500, distanceSource: 'route', extras: { blockedWheels: 2 }, clientTotal: 31990,
};

describe('схема заявки', () => {
  it('принимает корректную заявку и нормализует телефон', () => {
    const r = leadSchema.parse(base);
    expect(r.phone).toBe('+79001112233');
  });
  it('без согласия — отказ', () => {
    expect(leadSchema.safeParse({ ...base, consent: false }).success).toBe(false);
  });
  it('попутная без срока ожидания — отказ', () => {
    expect(leadSchema.safeParse({ ...base, service: 'shared' }).success).toBe(false);
    expect(leadSchema.safeParse({ ...base, service: 'shared', wait: { option: 'week' } }).success).toBe(true);
  });
  it('свои даты: конец раньше начала — отказ', () => {
    const w = { option: 'custom', dateFrom: '2026-12-20', dateTo: '2026-12-10' };
    expect(leadSchema.safeParse({ ...base, service: 'shared', wait: w }).success).toBe(false);
  });
  it('без даты и без «как можно скорее» — отказ', () => {
    expect(leadSchema.safeParse({ ...base, asap: false }).success).toBe(false);
  });
  it('М-4 без адреса назначения допустима', () => {
    const r = leadSchema.safeParse({ kind: 'm4', service: 'help', idempotencyKey: 'abcdefgh2', phone: '89001112233', transport: 'car-light', condition: 'no-start', asap: true, consent: true, m4: { km: '1052', direction: 'to-moscow' } });
    expect(r.success).toBe(true);
  });
  it('ловушка для ботов', () => {
    expect(leadSchema.safeParse({ ...base, website: 'spam' }).success).toBe(false);
  });
});

describe('серверная проверка цены', () => {
  it('пересчитывает межгород и подтверждает цену клиента', async () => {
    const v = await verifyPrice(leadSchema.parse(base));
    expect(v.quote?.total).toBe(31990);
    expect(v.priceMismatch).toBe(false);
  });
  it('подменённая цена клиента обнаруживается', async () => {
    const v = await verifyPrice(leadSchema.parse({ ...base, clientTotal: 100 }));
    expect(v.priceMismatch).toBe(true);
    expect(v.quote?.total).toBe(31990);
  });
  it('подменённый километраж заменяется серверным маршрутом', async () => {
    const v = await verifyPrice(leadSchema.parse({ ...base, distanceKm: 50 }));
    expect(v.distanceKm).toBe(500);
  });
  it('город: внедорожник + 4 колеса = 3190', async () => {
    const v = await verifyPrice(leadSchema.parse({ ...base, kind: 'city', categoryId: 'suv', extras: { blockedWheels: 4 }, clientTotal: 3190 }));
    expect(v.quote?.total).toBe(3190);
  });
});

describe('сообщение диспетчеру', () => {
  it('попутная заявка содержит обычную цену и срок ожидания', async () => {
    const lead = leadSchema.parse({ ...base, service: 'shared', wait: { option: '3-5' }, model: '<b>Volvo</b>' });
    const text = formatLead(lead, await verifyPrice(lead), 0);
    expect(text).toContain('Обычная цена (ориентир)');
    expect(text).toContain('3–5 дней');
    expect(text).toContain('&lt;b&gt;Volvo');
    expect(text).toContain('подобрать платформу');
  });
});

describe('дубли', () => {
  it('повтор той же заявки распознаётся', () => {
    const lead = leadSchema.parse({ ...base, idempotencyKey: 'dup-key-001' });
    expect(isDuplicate(lead)).toBe(false);
    expect(isDuplicate(lead)).toBe(true);
  });
});

describe('проверка фото', () => {
  it('JPEG по сигнатуре проходит, подделка — нет', async () => {
    const jpg = new File([new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0])], 'a.jpg', { type: 'image/jpeg' });
    const fake = new File([new TextEncoder().encode('<?php echo 1; ?>')], 'b.jpg', { type: 'image/jpeg' });
    expect(await checkPhoto(jpg)).toBeNull();
    expect(await checkPhoto(fake)).toMatch(/не похож/);
  });
});
