// Обращения браузера к /api/*.
// В обычной сборке — к серверным маршрутам Next.js.
// В статической сборке для GitHub Pages (NEXT_PUBLIC_STATIC_EXPORT=true) сервера нет:
// геокодер и маршрутизатор вызываются напрямую из браузера, заявки — в демо-режиме.

import { geocode, haversineKm, route } from './geo';

export const STATIC_EXPORT = process.env.NEXT_PUBLIC_STATIC_EXPORT === 'true';

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

function point(v: string | null) {
  const [lat, lon] = (v ?? '').split(',').map(Number);
  return Number.isFinite(lat) && Number.isFinite(lon) ? { lat, lon } : null;
}

async function staticApi(path: string): Promise<Response> {
  const url = new URL(path, 'http://local');
  const sp = url.searchParams;
  if (url.pathname.startsWith('/api/geocode')) {
    try {
      return json({ results: await geocode(sp.get('q') ?? '') });
    } catch {
      return json({ error: 'unavailable' }, 502);
    }
  }
  if (url.pathname.startsWith('/api/route')) {
    const from = point(sp.get('from'));
    const to = point(sp.get('to'));
    if (!from || !to) return json({ error: 'bad_points' }, 400);
    if (haversineKm(from, to) < 0.3) return json({ error: 'same_points' }, 400);
    try {
      return json(await route(from, to));
    } catch {
      return json({ error: 'route_unavailable' }, 502);
    }
  }
  if (url.pathname.startsWith('/api/lead')) {
    return json({ status: 'demo', message: 'Сайт работает в деморежиме: заявка не отправлена. Позвоните диспетчеру.' }, 503);
  }
  return json({ error: 'not_found' }, 404);
}

export function apiFetch(path: string, init?: RequestInit): Promise<Response> {
  return STATIC_EXPORT ? staticApi(path) : fetch(path, init);
}
