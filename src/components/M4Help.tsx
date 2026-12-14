'use client';

import { useState } from 'react';
import { M4_DIRECTIONS } from '@/lib/lead-schema';
import { SITE } from '@/lib/site';
import { goal, GOALS } from '@/lib/metrika';
import { useOrder } from './order/OrderProvider';
import { LocateIcon, PhoneIcon } from './icons';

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
      (p) => {
        goal(GOALS.geo);
        setGeo({ status: 'ok', lat: p.coords.latitude, lon: p.coords.longitude, accuracy: p.coords.accuracy });
      },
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
    <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
      <div className="lg:col-span-7">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <button type="button" onClick={locate} className="btn-primary" disabled={geo.status === 'asking'}>
            <LocateIcon />
            {geo.status === 'asking' ? 'Определяем…' : geo.status === 'ok' ? 'Обновить геопозицию' : 'Определить геопозицию'}
          </button>
          <a href={SITE.phoneHref} className="link inline-flex min-h-11 items-center gap-2 font-medium"><PhoneIcon size={18} /> Позвонить</a>
        </div>
        <p className="t-small mt-3" aria-live="polite">
          {geo.status === 'ok' && <>Координаты {geo.lat.toFixed(5)}, {geo.lon.toFixed(5)}, точность ±{Math.round(geo.accuracy)}&nbsp;м — передадим диспетчеру.</>}
          {geo.status === 'denied' && 'Доступ к геопозиции закрыт. Укажите километр и ориентир.'}
          {(geo.status === 'error' || geo.status === 'unsupported') && 'Не получилось определить место. Укажите километр и ориентир.'}
          {geo.status === 'idle' && 'Координаты запрашиваем только по нажатию.'}
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-[150px_minmax(0,1fr)]">
          <label>
            <span className="field-label">Километр</span>
            <input className="input" inputMode="numeric" placeholder="1052" value={km} onChange={(e) => setKm(e.target.value.replace(/[^\d+.,]/g, ''))} />
          </label>
          <label>
            <span className="field-label">Ориентир или АЗС</span>
            <input className="input" placeholder="например, после поворота на Аксай" value={landmark} onChange={(e) => setLandmark(e.target.value)} />
          </label>
        </div>

        <fieldset className="mt-5">
          <legend className="field-label">Направление движения</legend>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Направление движения">
            {M4_DIRECTIONS.map((d) => (
              <button key={d.id} type="button" role="radio" aria-checked={direction === d.id} className="opt" onClick={() => setDirection(d.id)}>{d.label}</button>
            ))}
          </div>
        </fieldset>

        {err && <p role="alert" className="mt-3 text-[15px] font-medium text-danger">{err}</p>}
        <button type="button" onClick={send} className="btn-dark mt-6">Отправить место диспетчеру</button>
      </div>

      <aside className="border-t border-line pt-8 lg:col-span-4 lg:col-start-9 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
        <p className="text-[18px] font-semibold">Пока ждёте</p>
        <ul className="rule mt-3 border-y border-line text-[15px] text-ink-2">
          <li className="py-3">Включите аварийку и выставьте знак.</li>
          <li className="py-3">Отойдите за ограждение, если это безопасно.</li>
          <li className="py-3">Найдите номер ближайшего километрового столба.</li>
        </ul>
      </aside>
    </div>
  );
}
