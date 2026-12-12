import { createHash } from 'node:crypto';
import { CONDITIONS, M4_DIRECTIONS, PHOTO_LIMITS, WAIT_OPTIONS, type Lead } from './lead-schema';
import { calcCity, calcIntercity, CITY_CATEGORIES, findCategory, formatRub, HEAVY_MASS_T, type Quote } from './pricing';
import { route } from './geo';
import { esc } from './telegram';

// ---------- файлы ----------
export async function checkPhoto(file: File): Promise<string | null> {
  if (file.size === 0) return 'Пустой файл';
  if (file.size > PHOTO_LIMITS.maxBytes) return `Файл «${file.name}» больше 8 МБ`;
  if (!PHOTO_LIMITS.types.includes(file.type)) return `Файл «${file.name}»: нужен JPG, PNG, WEBP или HEIC`;
  const head = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  const ascii = (a: number, b: number) => String.fromCharCode(...head.slice(a, b));
  const ok =
    (head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff) ||
    (head[0] === 0x89 && ascii(1, 4) === 'PNG') ||
    (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') ||
    (ascii(4, 8) === 'ftyp' && /hei|mif|msf|avif/.test(ascii(8, 12)));
  return ok ? null : `Файл «${file.name}» не похож на изображение`;
}

// ---------- защита от дублей и частых запросов ----------
const seen = new Map<string, number>();
const DUP_WINDOW = 10 * 60 * 1000;
export function isDuplicate(lead: Lead): boolean {
  const now = Date.now();
  for (const [k, t] of seen) if (now - t > DUP_WINDOW) seen.delete(k);
  const content = createHash('sha256')
    .update([lead.phone, lead.kind, lead.service, lead.from?.label, lead.to?.label, lead.categoryId, lead.m4?.km].join('|'))
    .digest('hex');
  const keys = ['id:' + lead.idempotencyKey, 'c:' + content];
  const dup = keys.some((k) => seen.has(k));
  if (!dup) keys.forEach((k) => seen.set(k, now));
  return dup;
}
export function forgetLead(lead: Lead) {
  // при неудачной отправке клиент должен иметь возможность повторить
  seen.delete('id:' + lead.idempotencyKey);
  const content = createHash('sha256')
    .update([lead.phone, lead.kind, lead.service, lead.from?.label, lead.to?.label, lead.categoryId, lead.m4?.km].join('|'))
    .digest('hex');
  seen.delete('c:' + content);
}

const hits = new Map<string, number[]>();
export function rateLimited(ip: string, limit = 6, windowMs = 10 * 60 * 1000) {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < windowMs);
  list.push(now);
  hits.set(ip, list);
  return list.length > limit;
}

// ---------- повторная проверка цены ----------
export interface Verified {
  quote: Quote | null;
  distanceKm?: number;
  distanceNote?: string;
  priceMismatch: boolean;
}

export async function verifyPrice(lead: Lead): Promise<Verified> {
  if (lead.kind === 'm4') return { quote: null, priceMismatch: false };
  if (lead.kind === 'city') {
    const quote = calcCity(lead.categoryId!, lead.extras);
    return { quote, priceMismatch: (lead.clientTotal ?? null) !== quote.total };
  }
  let km = lead.distanceKm!;
  let distanceNote = lead.distanceSource === 'manual' ? 'по расстоянию клиента' : 'по маршруту';
  if (lead.distanceSource === 'route' && lead.from && lead.to) {
    try {
      const r = await route(lead.from, lead.to);
      if (Math.abs(r.distanceKm - km) / r.distanceKm > 0.03) {
        distanceNote = `по маршруту (сервер: ${r.distanceKm} км, клиент прислал ${km} км)`;
        km = r.distanceKm;
      }
    } catch {
      distanceNote = 'по маршруту клиента (сервер не смог перепроверить)';
    }
  }
  const quote = calcIntercity(km, lead.extras);
  return { quote, distanceKm: quote.distanceKm, distanceNote, priceMismatch: (lead.clientTotal ?? null) !== quote.total };
}

// ---------- сообщение диспетчеру ----------
const label = <T extends { id: string; label: string }>(list: readonly T[], id?: string) => list.find((x) => x.id === id)?.label ?? id ?? '—';
const ruDate = (d?: string) => (d ? d.split('-').reverse().join('.') : '—');

export function formatLead(lead: Lead, v: Verified, photos: number): string {
  const L: string[] = [];
  const title =
    lead.kind === 'm4' ? '🆘 Помощь на трассе М-4' : lead.service === 'shared' ? '🔁 Попутная перевозка' : lead.kind === 'city' ? '🏙 По Ростову' : '🚚 Межгород';
  L.push(`<b>${title}</b>`);
  if (lead.from) L.push(`Откуда: ${esc(lead.from.label)}${lead.from.sublabel ? `, ${esc(lead.from.sublabel)}` : ''} (${lead.from.lat.toFixed(5)}, ${lead.from.lon.toFixed(5)})`);
  if (lead.to) L.push(`Куда: ${esc(lead.to.label)}${lead.to.sublabel ? `, ${esc(lead.to.sublabel)}` : ''} (${lead.to.lat.toFixed(5)}, ${lead.to.lon.toFixed(5)})`);
  if (lead.from && lead.to && !lead.from.inRegion && !lead.to.inRegion) L.push('⚠️ Обе точки вне Ростовской области — уточнить возможность');
  if (v.distanceKm) L.push(`Расстояние: ${v.distanceKm} км в одну сторону, ${esc(v.distanceNote ?? '')}`);
  if (lead.m4) {
    L.push(`Километр: ${esc(lead.m4.km || '—')}; направление: ${label(M4_DIRECTIONS, lead.m4.direction)}`);
    if (lead.m4.landmark) L.push(`Ориентир/АЗС: ${esc(lead.m4.landmark)}`);
    if (lead.m4.coords) {
      const { lat, lon, accuracy } = lead.m4.coords;
      L.push(`Координаты (с согласия): ${lat.toFixed(5)}, ${lon.toFixed(5)}${accuracy ? ` ±${Math.round(accuracy)} м` : ''} https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=16/${lat}/${lon}`);
    }
  }
  const cat = findCategory(lead.transport);
  L.push(`Транспорт: ${esc(cat?.label ?? lead.transport)}${lead.model ? `, ${esc(lead.model)}` : ''}`);
  L.push(`Состояние: ${label(CONDITIONS, lead.condition)}`);
  if (lead.massOver5t || cat?.heavy) L.push(`Масса: ${esc(lead.massT || 'не указана')}${lead.massOver5t ? ` (свыше ${HEAVY_MASS_T} т)` : ''}; габариты: ${esc(lead.dimensions || 'не указаны')} — подобрать платформу`);

  if (v.quote) {
    const total = v.quote.total === null ? 'договорная' : `от ${formatRub(v.quote.total)}`;
    L.push(`<b>${lead.service === 'shared' ? 'Обычная цена (ориентир)' : 'Цена'}: ${total}</b>`);
    v.quote.lines.forEach((l) => L.push(`  • ${esc(l.label)}: ${l.from ? 'от ' : ''}${formatRub(l.amount)}`));
    if (v.priceMismatch) L.push('ℹ️ Цена на сайте у клиента отличалась — показана перепроверенная сервером');
  }
  if (lead.extras.flags.length) {
    const flags = lead.extras.flags.map((f) => ({ dtp: 'после ДТП', steering: 'заблокирован руль/коробка', suspension: 'повреждена подвеска', access: 'ограниченный подъезд' })[f as 'dtp'] ?? f);
    L.push(`Особенности (без наценки): ${flags.join(', ')}`);
  }
  if (lead.service === 'shared' && lead.wait) {
    L.push(`Готов ждать: ${lead.wait.option === 'custom' ? `с ${ruDate(lead.wait.dateFrom)} по ${ruDate(lead.wait.dateTo)}` : label(WAIT_OPTIONS, lead.wait.option)}`);
  }
  L.push(`Когда: ${lead.asap ? 'как можно скорее' : ruDate(lead.date || undefined)}`);
  if (lead.fromAddress) L.push(`Точный адрес подачи: ${esc(lead.fromAddress)}`);
  if (lead.toAddress) L.push(`Точный адрес доставки: ${esc(lead.toAddress)}`);
  if (lead.comment) L.push(`Комментарий: ${esc(lead.comment)}`);
  L.push('');
  L.push(`Клиент: ${esc(lead.name || 'без имени')}, <b>${esc(lead.phone)}</b>`);
  if (photos) L.push(`Фото: ${photos} шт. (следующим сообщением)`);
  return L.join('\n');
}

export const KNOWN_TRANSPORT = new Set(CITY_CATEGORIES.map((c) => c.id));
