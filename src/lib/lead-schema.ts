import { z } from 'zod';
import { INFO_FLAGS, MAX_BLOCKED_WHEELS } from './pricing';

export const WAIT_OPTIONS = [
  { id: '1-2', label: '1–2 дня' },
  { id: '3-5', label: '3–5 дней' },
  { id: 'week', label: 'До недели' },
  { id: '2weeks', label: 'До двух недель' },
  { id: 'custom', label: 'Свои даты' },
] as const;

export const CONDITIONS = [
  { id: 'runs', label: 'На ходу' },
  { id: 'no-start', label: 'Не заводится' },
  { id: 'damaged', label: 'После ДТП или поломки' },
  { id: 'other', label: 'Другое — опишу в комментарии' },
] as const;

export const M4_DIRECTIONS = [
  { id: 'to-moscow', label: 'В сторону Москвы' },
  { id: 'to-krasnodar', label: 'В сторону Краснодара' },
  { id: 'unknown', label: 'Не знаю' },
] as const;

const point = z.object({
  label: z.string().trim().min(1).max(200),
  sublabel: z.string().max(200).optional().default(''),
  lat: z.number().min(-90).max(90),
  lon: z.number().min(-180).max(180),
  inRegion: z.boolean(),
  kind: z.enum(['city', 'address']).optional(),
});

const phone = z
  .string()
  .trim()
  .transform((v) => v.replace(/[^\d+]/g, ''))
  .refine((v) => /^(\+7|8|7)\d{10}$/.test(v), 'Укажите телефон в формате +7 900 000-00-00');

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const extrasSchema = z.object({
  complexLoading: z.boolean().default(false),
  blockedWheels: z.number().int().min(0).max(MAX_BLOCKED_WHEELS).default(0),
  transshipment: z.boolean().default(false),
  flags: z.array(z.enum(INFO_FLAGS.map((f) => f.id) as [string, ...string[]])).max(10).default([]),
});

export const leadSchema = z
  .object({
    kind: z.enum(['intercity', 'city', 'm4']),
    service: z.enum(['individual', 'shared', 'help']),
    idempotencyKey: z.string().min(8).max(64),
    from: point.optional(),
    to: point.optional(),
    distanceKm: z.number().positive().max(10000).optional(),
    distanceSource: z.enum(['route', 'manual']).optional(),
    categoryId: z.string().max(40).optional(),
    extras: extrasSchema.default({ complexLoading: false, blockedWheels: 0, transshipment: false, flags: [] }),
    clientTotal: z.number().nullable().optional(),

    phone,
    name: z.string().trim().max(80).optional().default(''),
    model: z.string().trim().max(120).optional().default(''),
    transport: z.string().max(40),
    condition: z.enum(CONDITIONS.map((c) => c.id) as [string, ...string[]]),
    asap: z.boolean(),
    date: isoDate.optional().or(z.literal('')),
    fromAddress: z.string().trim().max(300).optional().default(''),
    toAddress: z.string().trim().max(300).optional().default(''),
    comment: z.string().trim().max(1500).optional().default(''),
    massOver5t: z.boolean().optional().default(false),
    massT: z.string().trim().max(20).optional().default(''),
    dimensions: z.string().trim().max(120).optional().default(''),

    wait: z
      .object({ option: z.enum(WAIT_OPTIONS.map((w) => w.id) as [string, ...string[]]), dateFrom: isoDate.optional(), dateTo: isoDate.optional() })
      .optional(),

    m4: z
      .object({
        km: z.string().trim().max(20).optional().default(''),
        direction: z.enum(M4_DIRECTIONS.map((d) => d.id) as [string, ...string[]]),
        landmark: z.string().trim().max(300).optional().default(''),
        coords: z.object({ lat: z.number(), lon: z.number(), accuracy: z.number().optional() }).optional(),
      })
      .optional(),

    consent: z.literal(true, { message: 'Нужно согласие на обработку персональных данных' }),
    website: z.string().max(0).optional().default(''), // ловушка для ботов
  })
  .superRefine((v, ctx) => {
    if (!v.asap && !v.date) ctx.addIssue({ code: 'custom', path: ['date'], message: 'Укажите дату или «Как можно скорее»' });
    if (v.service === 'shared') {
      if (!v.wait) ctx.addIssue({ code: 'custom', path: ['wait'], message: 'Выберите срок ожидания' });
      else if (v.wait.option === 'custom' && (!v.wait.dateFrom || !v.wait.dateTo || v.wait.dateTo < v.wait.dateFrom)) {
        ctx.addIssue({ code: 'custom', path: ['wait'], message: 'Укажите корректный диапазон дат' });
      }
    }
    if (v.kind === 'intercity' && (!v.from || !v.to || !v.distanceKm)) {
      ctx.addIssue({ code: 'custom', path: ['to'], message: 'Нет маршрута' });
    }
    if (v.kind === 'city' && !v.categoryId) ctx.addIssue({ code: 'custom', path: ['categoryId'], message: 'Нет категории' });
    if (v.kind === 'm4' && !v.m4) ctx.addIssue({ code: 'custom', path: ['m4'], message: 'Нет места поломки' });
  });

export type LeadInput = z.input<typeof leadSchema>;
export type Lead = z.output<typeof leadSchema>;

export const PHOTO_LIMITS = { maxFiles: 3, maxBytes: 8 * 1024 * 1024, types: ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'] };
