// Общие типы и серверные адаптеры геокодирования и маршрутизации.
// По умолчанию — открытые сервисы OpenStreetMap (Nominatim, OSRM), ключ не нужен.
// Адреса задаются через переменные окружения, чтобы заменить на свой сервер
// или коммерческий API без правки интерфейса.

export interface GeoPoint {
  id: string;
  label: string; // короткое название
  sublabel: string; // регион / уточнение
  lat: number;
  lon: number;
  kind: 'city' | 'address';
  inRegion: boolean; // Ростовская область
  settlement: string; // населённый пункт
}

export interface RouteResult {
  distanceKm: number; // по дорогам, в одну сторону
  durationMin: number;
  geometry: [number, number][]; // [lat, lon]
}

const GEOCODER_URL = process.env.GEOCODER_URL || 'https://nominatim.openstreetmap.org';
const ROUTER_URL = process.env.ROUTER_URL || 'https://router.project-osrm.org';
const UA = process.env.GEO_USER_AGENT || 'evakuator-don-161-site/1.0';

const REGION_NAME = 'Ростовская область';
const CITY_TYPES = new Set(['city', 'town', 'village', 'hamlet', 'municipality', 'administrative', 'county', 'state']);

// Простой кэш в памяти процесса: уменьшает нагрузку на бесплатные сервисы.
const cache = new Map<string, { at: number; value: unknown }>();
const TTL = 1000 * 60 * 60 * 6;
function cached<T>(key: string): T | undefined {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL) return hit.value as T;
}
function remember(key: string, value: unknown) {
  if (cache.size > 2000) cache.delete(cache.keys().next().value!);
  cache.set(key, { at: Date.now(), value });
}

interface NominatimItem {
  place_id: number;
  lat: string;
  lon: string;
  name?: string;
  display_name: string;
  addresstype?: string;
  address?: Record<string, string>;
}

function toPoint(it: NominatimItem): GeoPoint {
  const a = it.address ?? {};
  const settlement = a.city || a.town || a.village || a.hamlet || a.municipality || it.name || '';
  const kind: GeoPoint['kind'] = CITY_TYPES.has(it.addresstype ?? '') ? 'city' : 'address';
  const street = [a.road, a.house_number].filter(Boolean).join(', ');
  const label = kind === 'city' ? settlement || it.name || it.display_name.split(',')[0] : street || it.name || it.display_name.split(',')[0];
  const sub = kind === 'city' ? a.state || '' : [settlement, a.state].filter(Boolean).join(', ');
  return {
    id: String(it.place_id),
    label,
    sublabel: sub,
    lat: Number(it.lat),
    lon: Number(it.lon),
    kind,
    inRegion: a.state === REGION_NAME,
    settlement,
  };
}

export async function geocode(q: string): Promise<GeoPoint[]> {
  const query = q.trim().slice(0, 120);
  if (query.length < 2) return [];
  const key = 'g:' + query.toLowerCase();
  const hit = cached<GeoPoint[]>(key);
  if (hit) return hit;
  const url = `${GEOCODER_URL}/search?format=jsonv2&addressdetails=1&countrycodes=ru&accept-language=ru&limit=7&q=${encodeURIComponent(query)}`;
  const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json' }, signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`geocoder ${res.status}`);
  const items = (await res.json()) as NominatimItem[];
  const seen = new Set<string>();
  const points = items.map(toPoint).filter((p) => {
    const k = `${p.label}|${p.sublabel}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
  remember(key, points);
  return points;
}

export async function reverseGeocode(lat: number, lon: number): Promise<GeoPoint | null> {
  const url = `${GEOCODER_URL}/reverse?format=jsonv2&addressdetails=1&accept-language=ru&lat=${lat}&lon=${lon}`;
  const res = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(8000) });
  if (!res.ok) return null;
  const it = (await res.json()) as NominatimItem;
  return it?.place_id ? toPoint(it) : null;
}

export function isValidCoord(lat: number, lon: number) {
  return Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180;
}

/** Расстояние по прямой, км — только для проверки «одинаковых точек». */
export function haversineKm(a: { lat: number; lon: number }, b: { lat: number; lon: number }) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLon = ((b.lon - a.lon) * Math.PI) / 180;
  const s = Math.sin(dLat / 2) ** 2 + Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

export async function route(from: { lat: number; lon: number }, to: { lat: number; lon: number }): Promise<RouteResult> {
  const key = `r:${from.lat.toFixed(5)},${from.lon.toFixed(5)};${to.lat.toFixed(5)},${to.lon.toFixed(5)}`;
  const hit = cached<RouteResult>(key);
  if (hit) return hit;
  const url = `${ROUTER_URL}/route/v1/driving/${from.lon},${from.lat};${to.lon},${to.lat}?overview=simplified&geometries=geojson`;
  const res = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(10000) });
  if (!res.ok) throw new Error(`router ${res.status}`);
  const data = (await res.json()) as {
    code: string;
    routes?: { distance: number; duration: number; geometry: { coordinates: [number, number][] } }[];
  };
  const r = data.routes?.[0];
  if (data.code !== 'Ok' || !r) throw new Error('no route');
  const result: RouteResult = {
    distanceKm: Math.round(r.distance / 100) / 10, // только A → B
    durationMin: Math.round(r.duration / 60),
    geometry: r.geometry.coordinates.map(([lon, lat]) => [lat, lon]),
  };
  if (!(result.distanceKm > 0)) throw new Error('zero route');
  remember(key, result);
  return result;
}
