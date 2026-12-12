'use client';

import { useSearchParams } from 'next/navigation';
import type { ReactNode } from 'react';
import type { GeoPoint } from '@/lib/geo';
import Calculator from './Calculator';

/** Направление с предзаполненными точками; ?obratno=1 — обратный маршрут в Ростов. */
export default function DirectionCalc({ place, rostov, heading, headingBack, media }: { place: GeoPoint; rostov: GeoPoint; heading: ReactNode; headingBack: ReactNode; media: ReactNode }) {
  const back = useSearchParams().get('obratno') === '1';
  return (
    <Calculator
      key={back ? 'back' : 'fwd'}
      heading={back ? headingBack : heading}
      media={media}
      initialFrom={back ? place : rostov}
      initialTo={back ? rostov : place}
      autoCalc
    />
  );
}
