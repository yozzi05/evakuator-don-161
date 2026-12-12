import { NextResponse, type NextRequest } from 'next/server';
import { geocode, isValidCoord, reverseGeocode } from '@/lib/geo';

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  try {
    if (sp.has('lat') && sp.has('lon')) {
      const lat = Number(sp.get('lat'));
      const lon = Number(sp.get('lon'));
      if (!isValidCoord(lat, lon)) return NextResponse.json({ error: 'bad coords' }, { status: 400 });
      return NextResponse.json({ point: await reverseGeocode(lat, lon) });
    }
    const q = sp.get('q') ?? '';
    return NextResponse.json({ results: await geocode(q) });
  } catch {
    return NextResponse.json({ error: 'unavailable' }, { status: 502 });
  }
}
