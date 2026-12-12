'use client';

import { useState } from 'react';
import { M4_DIRECTIONS } from '@/lib/lead-schema';
import { SITE } from '@/lib/site';
import { useOrder } from './order/OrderProvider';

type Geo = { status: 'idle' } | { status: 'asking' } | { status: 'ok'; lat: number; lon: number; accuracy: number } | { status: 'denied' | 'error' | 'unsupported' };

export default function M4Help() {
  const { openOrder } = useOrder();
  const [km, setKm] = useState('');
  const [direction, setDirection] = useState('unknown');
  const [landmark, setLandmark] = useState('');
  const [geo, setGeo] = useState<Geo>({ status: 'idle' });
  const [err, setErr] = useState('');

  function locate() {
    if (!('geolocation' in navigator)) return setGeo({ status: 'unsupported' });
    setGeo({ status: 'asking' });
    navigator.geolocation.getCurrentPosition(
      (p) => setGeo({ status: 'ok', lat: p.coords.latitude, lon: p.coords.longitude, accuracy: p.coords.accuracy }),
      (e) => setGeo({ status: e.code === e.PERMISSION_DENIED ? 'denied' : 'error' }),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 },
    );
  }

  function send() {
    if (!km.trim() && !landmark.trim() && geo.status !== 'ok') {
      setErr('Укажите километр, ориентир или определите координаты — так водитель быстрее вас найдёт.');
      return;
    }
    setErr('');
    openOrder({
      service: 'help',
      m4: { km, direction, landmark, coords: geo.status === 'ok' ? { lat: geo.lat, lon: geo.lon, accuracy: geo.accuracy } : undefined },
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
      <div className="rounded-2xl bg-ink p-5 text-white sm:p-6">
        <p className="text-lg font-semibold text-white">Быстрее всего — позвонить</p>
        <p className="mt-1 text-white/80">Диспетчер на связи круглосуточно. Форма не обязательна.</p>
        <a href={SITE.phoneHref} className="btn-primary mt-4 w-full text-lg">Позвонить {SITE.phoneDisplay}</a>
        <ul className="mt-5 space-y-2 text-[15px] text-white/80">
          <li>Включите аварийку и выставьте знак аварийной остановки.</li>
          <li>Отойдите за ограждение, если это безопасно.</li>
          <li>Посмотрите номер ближайшего километрового столба.</li>
        </ul>
      </div>

      <div className="rounded-2xl border border-line p-5 sm:p-6">
        <p className="text-lg font-semibold">Или отправьте место поломки</p>
        <p className="mt-1 text-[15px] text-ink-2">Адрес назначения можно не указывать — обсудим по телефону.</p>

        <div className="mt-4">
          <button type="button" onClick={locate} className="btn-outline w-full" disabled={geo.status === 'asking'}>
            {geo.status === 'asking' ? 'Определяем…' : geo.status === 'ok' ? 'Обновить координаты' : 'Определить моё местоположение'}
          </button>
          <p className="mt-2 text-sm text-muted" aria-live="polite">
            {geo.status === 'ok' && <>Координаты: {geo.lat.toFixed(5)}, {geo.lon.toFixed(5)} (точность ±{Math.round(geo.accuracy)} м). Передадим их диспетчеру вместе с заявкой.</>}
            {geo.status === 'denied' && 'Доступ к геолокации запрещён. Укажите километр и ориентир вручную.'}
            {(geo.status === 'error' || geo.status === 'unsupported') && 'Не удалось определить место. Укажите километр и ориентир вручную.'}
            {geo.status === 'idle' && 'Координаты запрашиваются только после нажатия и передаются с вашего согласия.'}
          </p>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-[140px_1fr]">
          <label>
            <span className="field-label">Километр</span>
            <input className="input" inputMode="numeric" placeholder="1052" value={km} onChange={(e) => setKm(e.target.value.replace(/[^\d+.,]/g, ''))} />
          </label>
          <label>
            <span className="field-label">Ориентир или АЗС</span>
            <input className="input" placeholder="например, после поворота на Аксай" value={landmark} onChange={(e) => setLandmark(e.target.value)} />
          </label>
        </div>

        <fieldset className="mt-4">
          <legend className="field-label">Направление движения</legend>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Направление движения">
            {M4_DIRECTIONS.map((d) => (
              <button key={d.id} type="button" role="radio" aria-checked={direction === d.id} className="chip" onClick={() => setDirection(d.id)}>{d.label}</button>
            ))}
          </div>
        </fieldset>

        {err && <p role="alert" className="mt-3 text-[15px] font-medium text-danger">{err}</p>}
        <button type="button" onClick={send} className="btn-primary mt-5 w-full">Отправить место диспетчеру</button>
      </div>
    </div>
  );
}
