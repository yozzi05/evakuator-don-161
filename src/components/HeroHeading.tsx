import { CITY_FROM, formatRub, INTERCITY } from '@/lib/pricing';
import { SITE } from '@/lib/site';
import { T } from '@/lib/typo';
import { PhoneIcon } from './icons';

/**
 * Заголовок первого экрана, крупная кнопка звонка и тариф.
 * tariff: межгород (60 ₽/км), город (от 1 790 ₽) или без тарифа.
 */
export default function HeroHeading({ title, subtitle, tariff = 'intercity' }: { title: string; subtitle?: string; tariff?: 'intercity' | 'city' | false }) {
  return (
    <div>
      <h1 className="t-h1 max-w-[13em]"><T>{title}</T></h1>
      {subtitle && <p className="t-lead mt-3 max-w-[34em] sm:mt-4 lg:mt-5"><T>{subtitle}</T></p>}
      <a
        href={SITE.phoneHref}
        className="btn-primary mt-4 h-[56px] w-full text-[17px] font-semibold sm:mt-6 sm:w-auto sm:px-7 lg:mt-7 lg:h-[68px] lg:gap-3 lg:px-8 lg:text-[21px]"
      >
        <PhoneIcon size={24} />
        <span>Позвонить</span>
        <span className="tel max-[359px]:hidden">{SITE.phoneDisplay}</span>
      </a>
      {tariff && (
        <div className="mt-5 flex items-center gap-4 sm:mt-6 lg:mt-8 lg:gap-5">
          <p className="t-num shrink-0 text-[30px] leading-none sm:text-[34px] font-semibold tracking-[-0.03em] lg:text-[46px]">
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
    </div>
  );
}
