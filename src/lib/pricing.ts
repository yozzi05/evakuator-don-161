// Прайс владельца. Единственный источник для калькулятора, страниц и серверной проверки.
//
// Межгород (все категории, включая тяжёлую технику и фуры, между разными
// населёнными пунктами, в том числе внутри области):
//   от = дорожные км в одну сторону × 60 + 1490 погрузка + выбранные доплаты.
//   Нет минимальной суммы, обратного пробега, городской ставки и коэффициентов.
// По Ростову: цена категории «от» + выбранные доплаты, без 1490 и километража.

export const INTERCITY = { perKm: 60, loading: 1490 } as const;
export const HEAVY_MASS_T = 5; // свыше — диспетчер подбирает платформу

export const CONDITIONS = {
  idlePerHour: 1500, // простой, ₽/час — в расчёт не включается
  falseCallShare: 0.5, // ложный вызов — 50% стоимости заказа
} as const;

// ---------- доплаты ----------
export const SURCHARGES = {
  complexLoading: { label: 'Сложная погрузка (гараж, кювет)', amount: 500, from: true },
  blockedWheel: { label: 'Заблокированное колесо', amount: 250, from: false },
  transshipment: { label: 'Перегрузка на автовоз, фуру или пьедестал', amount: 1490, from: true },
} as const;

export const MAX_BLOCKED_WHEELS = 8;

/** Передаются диспетчеру без наценки. */
export const INFO_FLAGS = [
  { id: 'dtp', label: 'После ДТП' },
  { id: 'steering', label: 'Заблокирован руль или коробка' },
  { id: 'suspension', label: 'Повреждена подвеска' },
  { id: 'access', label: 'Ограниченный подъезд' },
] as const;
export type InfoFlagId = (typeof INFO_FLAGS)[number]['id'];

export interface Extras {
  complexLoading: boolean;
  blockedWheels: number;
  transshipment: boolean;
  flags: InfoFlagId[];
}
export type ExtrasInput = Partial<Omit<Extras, 'flags'>> & { flags?: readonly string[] };
export const NO_EXTRAS: Extras = { complexLoading: false, blockedWheels: 0, transshipment: false, flags: [] };

// ---------- городские категории ----------
export interface CityCategory {
  id: string;
  label: string;
  group: string;
  price: number | null; // null — договорная
  note?: string;
  heavy?: boolean; // запросить массу и габариты
}

export const CITY_GROUPS = [
  'Легковые', 'Мототехника', 'Коммерческий транспорт', 'Грузовой и пассажирский',
  'Спецтехника', 'Другое',
] as const;

export const CITY_CATEGORIES: CityCategory[] = [
  { id: 'car-light', group: 'Легковые', label: 'Легковой до 1,5 т', price: 1790, note: 'Ровно 1,5 т — категорию уточнит диспетчер' },
  { id: 'car-heavy', group: 'Легковые', label: 'Легковой от 1,5 т', price: 1990, note: 'Ровно 1,5 т — категорию уточнит диспетчер' },
  { id: 'crossover', group: 'Легковые', label: 'Кроссовер', price: 1990 },
  { id: 'suv', group: 'Легковые', label: 'Внедорожник', price: 2190 },
  { id: 'moto', group: 'Мототехника', label: 'Мотоцикл', price: 1790 },
  { id: 'atv', group: 'Мототехника', label: 'Квадроцикл', price: 1790 },
  { id: 'snowmobile', group: 'Мототехника', label: 'Снегоход', price: 1790 },
  { id: 'minibus', group: 'Коммерческий транспорт', label: 'Микроавтобус', price: 2290 },
  { id: 'gazel-tent', group: 'Коммерческий транспорт', label: 'Газель с тентом', price: 2290 },
  { id: 'gazel-van', group: 'Коммерческий транспорт', label: 'Газель цельнометаллическая', price: 2590 },
  { id: 'truck-35', group: 'Коммерческий транспорт', label: 'Грузовик до 3,5 т', price: 2590, note: 'На границе 3,5 т категорию уточнит диспетчер' },
  { id: 'truck-7', group: 'Грузовой и пассажирский', label: 'Грузовик от 3,5 до 7 т', price: 2990, note: 'На границе 3,5 т категорию уточнит диспетчер', heavy: true },
  { id: 'semi', group: 'Грузовой и пассажирский', label: 'Фура', price: null, heavy: true },
  { id: 'tractor-unit', group: 'Грузовой и пассажирский', label: 'Тягач', price: null, heavy: true },
  { id: 'trailer', group: 'Грузовой и пассажирский', label: 'Прицеп', price: null, heavy: true },
  { id: 'bus', group: 'Грузовой и пассажирский', label: 'Автобус', price: null, heavy: true },
  { id: 'forklift', group: 'Спецтехника', label: 'Вилочный погрузчик', price: 2490, heavy: true },
  { id: 'mini-excavator', group: 'Спецтехника', label: 'Мини-экскаватор', price: 2490, heavy: true },
  { id: 'mini-backhoe', group: 'Спецтехника', label: 'Мини-экскаватор-погрузчик', price: 2490, heavy: true },
  { id: 'wheel-tractor', group: 'Спецтехника', label: 'Колёсный трактор', price: 2690, heavy: true },
  { id: 'crawler-tractor', group: 'Спецтехника', label: 'Гусеничный трактор', price: 2690, heavy: true },
  { id: 'mtz', group: 'Спецтехника', label: 'МТЗ', price: 2690, heavy: true },
  { id: 'roller', group: 'Спецтехника', label: 'Каток до 7 т', price: 2690, heavy: true },
  { id: 'cabin', group: 'Другое', label: 'Перевозка бытовки', price: 3590, heavy: true },
  { id: 'manipulator', group: 'Другое', label: 'Эвакуатор-манипулятор', price: 3690 },
];

export function findCategory(id: string | undefined | null) {
  return CITY_CATEGORIES.find((c) => c.id === id);
}

// ---------- расчёт ----------
export interface PriceLine {
  label: string;
  amount: number;
  from?: boolean;
}

export interface Quote {
  mode: 'intercity' | 'city';
  total: number | null; // null — договорная цена
  lines: PriceLine[];
  infoFlags: string[]; // без наценки
  distanceKm?: number;
  categoryId?: string;
}

export class PricingError extends Error {}

function sanitizeExtras(e: ExtrasInput | undefined): Extras {
  const wheels = Math.trunc(Number(e?.blockedWheels ?? 0));
  if (!Number.isFinite(wheels) || wheels < 0 || wheels > MAX_BLOCKED_WHEELS) {
    throw new PricingError('Неверное число заблокированных колёс');
  }
  const flags = (e?.flags ?? []).filter((f): f is InfoFlagId => INFO_FLAGS.some((x) => x.id === f));
  return { complexLoading: !!e?.complexLoading, blockedWheels: wheels, transshipment: !!e?.transshipment, flags };
}

function extrasLines(e: Extras): PriceLine[] {
  const lines: PriceLine[] = [];
  if (e.complexLoading) lines.push({ ...SURCHARGES.complexLoading });
  if (e.blockedWheels > 0) {
    lines.push({
      label: `Заблокированные колёса: ${e.blockedWheels} × ${SURCHARGES.blockedWheel.amount} ₽`,
      amount: e.blockedWheels * SURCHARGES.blockedWheel.amount,
    });
  }
  if (e.transshipment) lines.push({ ...SURCHARGES.transshipment });
  return lines;
}

function flagLabels(e: Extras) {
  return e.flags.map((f) => INFO_FLAGS.find((x) => x.id === f)!.label);
}

export function normalizeKm(km: unknown): number {
  const n = Number(km);
  if (!Number.isFinite(n) || n <= 0) throw new PricingError('Расстояние должно быть больше нуля');
  if (n > 10000) throw new PricingError('Слишком большое расстояние');
  return Math.max(1, Math.round(n));
}

export function calcIntercity(km: unknown, extras?: ExtrasInput): Quote {
  const distanceKm = normalizeKm(km);
  const e = sanitizeExtras(extras);
  const lines: PriceLine[] = [
    { label: `${distanceKm} км × ${INTERCITY.perKm} ₽ в одну сторону`, amount: distanceKm * INTERCITY.perKm },
    { label: 'Погрузка', amount: INTERCITY.loading, from: true },
    ...extrasLines(e),
  ];
  return {
    mode: 'intercity',
    total: lines.reduce((s, l) => s + l.amount, 0),
    lines,
    infoFlags: flagLabels(e),
    distanceKm,
  };
}

export function calcCity(categoryId: string, extras?: ExtrasInput): Quote {
  const cat = findCategory(categoryId);
  if (!cat) throw new PricingError('Выберите тип транспорта');
  const e = sanitizeExtras(extras);
  if (cat.price === null) {
    return { mode: 'city', total: null, lines: [], infoFlags: flagLabels(e), categoryId: cat.id };
  }
  const lines: PriceLine[] = [{ label: cat.label, amount: cat.price, from: true }, ...extrasLines(e)];
  return {
    mode: 'city',
    total: lines.reduce((s, l) => s + l.amount, 0),
    lines,
    infoFlags: flagLabels(e),
    categoryId: cat.id,
  };
}

export function formatRub(n: number): string {
  return new Intl.NumberFormat('ru-RU').format(Math.round(n)).replace(/ /g, ' ') + ' ₽';
}

/** Минимальная городская цена (для страниц). */
export const CITY_FROM = Math.min(...CITY_CATEGORIES.flatMap((c) => (c.price ? [c.price] : [])));
