import { CONDITIONS, M4_DIRECTIONS, WAIT_OPTIONS, type LeadInput } from './lead-schema';
import { findCategory, formatRub } from './pricing';

const nb = (s: string) => s.replace(/ /g, ' ');
const dateRu = (iso: string) => (iso ? iso.split('-').reverse().join('.') : '');

/** Заявка обычным текстом — для передачи диспетчеру в мессенджер. */
export function leadText(p: LeadInput, extra: { total?: number | null; photos?: number } = {}): string {
  const L: string[] = [];
  const service = p.service === 'help' ? 'Помощь на трассе М-4' : p.service === 'shared' ? 'Попутный эвакуатор' : 'Перевозка';
  L.push(`Заявка с сайта эвакуатор-дон.рф — ${service}`);
  if (p.kind === 'intercity' && p.from && p.to) {
    L.push(`Маршрут: ${p.from.label} — ${p.to.label}${p.distanceKm ? `, ${Math.round(p.distanceKm)} км` : ''}`);
  } else if (p.kind === 'city') {
    L.push(`По Ростову: ${findCategory(p.categoryId)?.label ?? ''}`);
  }
  if (extra.total !== undefined) L.push(`Расчёт на сайте: ${extra.total === null ? 'договорная' : nb(`от ${formatRub(extra.total)}`)}`);
  if (p.m4) {
    const m = p.m4;
    L.push(`Трасса М-4${m.km ? `, ${m.km} км` : ''}, ${M4_DIRECTIONS.find((x) => x.id === m.direction)?.label ?? ''}`);
    if (m.landmark) L.push(`Ориентир: ${m.landmark}`);
    if (m.coords) L.push(`Координаты: ${m.coords.lat.toFixed(5)}, ${m.coords.lon.toFixed(5)} — https://yandex.ru/maps/?pt=${m.coords.lon},${m.coords.lat}&z=16`);
  }
  if (p.wait) {
    const w = WAIT_OPTIONS.find((x) => x.id === p.wait!.option)?.label ?? '';
    L.push(`Готов ждать: ${p.wait.option === 'custom' ? `${dateRu(p.wait.dateFrom ?? '')} — ${dateRu(p.wait.dateTo ?? '')}` : w}`);
  }
  L.push(`Телефон: ${p.phone}`);
  if (p.name) L.push(`Имя: ${p.name}`);
  L.push(`Транспорт: ${findCategory(p.transport)?.label ?? p.transport}${p.model ? `, ${p.model}` : ''}`);
  L.push(`Состояние: ${CONDITIONS.find((c) => c.id === p.condition)?.label ?? p.condition}`);
  if (p.massOver5t) L.push(`Масса свыше 5 т${p.massT ? `: ${p.massT} т` : ''}${p.dimensions ? `, габариты ${p.dimensions}` : ''}`);
  L.push(`Когда: ${p.asap ? 'как можно скорее' : dateRu(p.date ?? '')}`);
  if (p.fromAddress) L.push(`Адрес подачи: ${p.fromAddress}`);
  if (p.toAddress) L.push(`Адрес доставки: ${p.toAddress}`);
  if (p.comment) L.push(`Комментарий: ${p.comment}`);
  if (extra.photos) L.push(`Фото: ${extra.photos} шт. — пришлю в чат`);
  return L.join('\n');
}
