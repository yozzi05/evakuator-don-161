// Адаптер Telegram. Настраивается переменными окружения:
//   TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID
// Без них приём работает в деморежиме: заявка не отправляется никому.

export function telegramConfigured() {
  return Boolean(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID);
}

const api = (method: string) => `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/${method}`;

export function esc(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/** Возвращает true только при подтверждении приёма Telegram (ok: true). */
export async function sendToTelegram(text: string, photos: File[]): Promise<boolean> {
  const chat = process.env.TELEGRAM_CHAT_ID!;
  const res = await fetch(api('sendMessage'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chat, text, parse_mode: 'HTML', disable_web_page_preview: true }),
    signal: AbortSignal.timeout(10000),
  });
  const data = (await res.json().catch(() => ({}))) as { ok?: boolean };
  if (!res.ok || !data.ok) return false;

  if (photos.length) {
    // Фото — отдельным сообщением; сбой фото не отменяет принятую заявку.
    const fd = new FormData();
    fd.set('chat_id', chat);
    fd.set('media', JSON.stringify(photos.map((_, i) => ({ type: 'photo', media: `attach://p${i}` }))));
    photos.forEach((p, i) => fd.set(`p${i}`, p, p.name || `photo${i}.jpg`));
    await fetch(api('sendMediaGroup'), { method: 'POST', body: fd, signal: AbortSignal.timeout(20000) }).catch(() => null);
  }
  return true;
}
