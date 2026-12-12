import { NextResponse, type NextRequest } from 'next/server';
import { haversineKm, isValidCoord, route } from '@/lib/geo';

function parse(v: string | null) {
  const [lat, lon] = (v ?? '').split(',').map(Number);
  return isValidCoord(lat, lon) ? { lat, lon } : null;
}

export async function GET(req: NextRequest) {
  const from = parse(req.nextUrl.searchParams.get('from'));
  const to = parse(req.nextUrl.searchParams.get('to'));
  if (!from || !to) return NextResponse.json({ error: 'bad_points' }, { status: 400 });
  if (haversineKm(from, to) < 0.3) return NextResponse.json({ error: 'same_points' }, { status: 400 });
  try {
    return NextResponse.json(await route(from, to));
  } catch {
    return NextResponse.json({ error: 'route_unavailable' }, { status: 502 });
  }
}
