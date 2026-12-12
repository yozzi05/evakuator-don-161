import { NextResponse, type NextRequest } from 'next/server';
import { leadSchema, PHOTO_LIMITS } from '@/lib/lead-schema';
import { checkPhoto, forgetLead, formatLead, isDuplicate, KNOWN_TRANSPORT, rateLimited, verifyPrice } from '@/lib/lead-server';
import { PricingError } from '@/lib/pricing';
import { sendToTelegram, telegramConfigured } from '@/lib/telegram';

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  if (rateLimited(ip)) return NextResponse.json({ status: 'error', message: 'Слишком много заявок. Позвоните диспетчеру.' }, { status: 429 });

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ status: 'error', message: 'Неверный формат заявки' }, { status: 400 });
  }

  let raw: unknown;
  try {
    raw = JSON.parse(String(form.get('payload') ?? ''));
  } catch {
    return NextResponse.json({ status: 'error', message: 'Неверный формат заявки' }, { status: 400 });
  }
  const parsed = leadSchema.safeParse(raw);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return NextResponse.json({ status: 'invalid', field: issue?.path.join('.'), message: issue?.message ?? 'Проверьте поля' }, { status: 422 });
  }
  const lead = parsed.data;
  if (!KNOWN_TRANSPORT.has(lead.transport)) {
    return NextResponse.json({ status: 'invalid', field: 'transport', message: 'Выберите тип транспорта' }, { status: 422 });
  }

  const photos = form.getAll('photos').filter((f): f is File => f instanceof File && f.size > 0);
  if (photos.length > PHOTO_LIMITS.maxFiles) {
    return NextResponse.json({ status: 'invalid', field: 'photos', message: `Не больше ${PHOTO_LIMITS.maxFiles} фото` }, { status: 422 });
  }
  for (const p of photos) {
    const err = await checkPhoto(p);
    if (err) return NextResponse.json({ status: 'invalid', field: 'photos', message: err }, { status: 422 });
  }

  let verified;
  try {
    verified = await verifyPrice(lead);
  } catch (e) {
    const message = e instanceof PricingError ? e.message : 'Не удалось проверить цену';
    return NextResponse.json({ status: 'invalid', message }, { status: 422 });
  }

  if (isDuplicate(lead)) {
    return NextResponse.json({ status: 'duplicate', message: 'Такая заявка уже принята. Диспетчер свяжется с вами.' });
  }

  if (!telegramConfigured()) {
    forgetLead(lead);
    return NextResponse.json(
      { status: 'demo', message: 'Сайт работает в деморежиме: заявка не отправлена. Позвоните диспетчеру.', total: verified.quote?.total ?? null },
      { status: 503 },
    );
  }

  const ok = await sendToTelegram(formatLead(lead, verified, photos.length), photos).catch(() => false);
  if (!ok) {
    forgetLead(lead);
    return NextResponse.json({ status: 'error', message: 'Заявка не дошла до диспетчера. Позвоните, пожалуйста.' }, { status: 502 });
  }
  return NextResponse.json({ status: 'accepted', total: verified.quote?.total ?? null });
}
