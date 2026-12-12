'use client';

import { useEffect, useRef, useState } from 'react';
import type { Map as LMap, LayerGroup } from 'leaflet';

interface Props {
  geometry: [number, number][];
  from: { lat: number; lon: number; label: string };
  to: { lat: number; lon: number; label: string };
  className?: string;
}

const TILE_URL = process.env.NEXT_PUBLIC_TILE_URL || 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const TILE_ATTR = process.env.NEXT_PUBLIC_TILE_ATTRIBUTION || '&copy; участники <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

/** Интерактивная карта реального дорожного маршрута. При сбое не рисует ничего вымышленного. */
export default function RouteMap({ geometry, from, to, className }: Props) {
  const el = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LMap | null>(null);
  const layerRef = useRef<LayerGroup | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const L = (await import('leaflet')).default;
        if (cancelled || !el.current) return;
        if (!mapRef.current) {
          const map = L.map(el.current, { scrollWheelZoom: false, attributionControl: true });
          map.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>');
          const tiles = L.tileLayer(TILE_URL, { attribution: TILE_ATTR, maxZoom: 18 });
          let errors = 0;
          tiles.on('tileerror', () => {
            errors += 1;
            if (errors > 8) setFailed(true);
          });
          tiles.addTo(map);
          mapRef.current = map;
          layerRef.current = L.layerGroup().addTo(map);
        }
        const layer = layerRef.current!;
        layer.clearLayers();
        const casing = L.polyline(geometry, { color: '#191a1c', weight: 8, opacity: 0.9 });
        const line = L.polyline(geometry, { color: '#ffda00', weight: 4, opacity: 1 });
        const dot = (p: { lat: number; lon: number; label: string }, fill: string) =>
          L.circleMarker([p.lat, p.lon], { radius: 8, color: '#191a1c', weight: 3, fillColor: fill, fillOpacity: 1 }).bindTooltip(p.label);
        casing.addTo(layer);
        line.addTo(layer);
        dot(from, '#ffffff').addTo(layer);
        dot(to, '#ffda00').addTo(layer);
        mapRef.current!.fitBounds(line.getBounds(), { padding: [28, 28] });
        setTimeout(() => mapRef.current?.invalidateSize(), 50);
      } catch {
        setFailed(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [geometry, from, to]);

  useEffect(() => () => { mapRef.current?.remove(); mapRef.current = null; }, []);

  if (failed) {
    return (
      <div className={`flex items-center justify-center rounded-[var(--radius-photo)] bg-surface p-6 text-center text-muted ${className ?? ''}`}>
        Карта сейчас недоступна. Расстояние и стоимость рассчитаны по дорожному маршруту.
      </div>
    );
  }
  return <div ref={el} role="region" aria-label={`Карта маршрута ${from.label} — ${to.label}`} className={`overflow-hidden rounded-[var(--radius-photo)] ${className ?? ''}`} />;
}
