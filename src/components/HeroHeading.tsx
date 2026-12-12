import type { ReactNode } from 'react';
import { CITY_FROM, formatRub, INTERCITY } from '@/lib/pricing';
import { T } from '@/lib/typo';

/**
 * Заголовок первого экрана и тариф — типографикой, без плашек.
 * tariff: межгород (60 ₽/км), город (от 1 790 ₽) или без тарифа.
 */
export default function HeroHeading({ title, subtitle, tariff = 'intercity', extra }: { title: string; subtitle?: string; tariff?: 'intercity' | 'city' | false; extra?: ReactNode }) {
  return (
    <div>
      <h1 className="t-h1 max-w-[13em]"><T>{title}</T></h1>
      {subtitle && <p className="t-lead mt-4 max-w-[34em] lg:mt-5"><T>{subtitle}</T></p>}
      {tariff && (
        <div className="mt-6 flex items-center gap-4 lg:mt-8 lg:gap-5">
          <p className="t-num shrink-0 text-[34px] leading-none font-semibold tracking-[-0.03em] lg:text-[46px]">
            {tariff === 'intercity' ? <span className="nw">{INTERCITY.perKm}&nbsp;₽/км</span> : <span className="nw">от&nbsp;{formatRub(CITY_FROM)}</span>}
          </p>
          <p className="border-l border-line pl-4 text-[14px] leading-snug text-muted lg:pl-5 lg:text-[15px]">
            {tariff === 'intercity' ? (
              <>В одну сторону.<br />Погрузка <span className="nw">от {formatRub(INTERCITY.loading)}</span>.</>
            ) : (
              <>По Ростову.<br />Зависит от типа транспорта.</>
            )}
          </p>
        </div>
      )}
      {extra}
    </div>
  );
}
