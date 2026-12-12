import type { ReactNode } from 'react';
import { formatRub, INTERCITY } from '@/lib/pricing';

export default function HeroHeading({ title, subtitle, priceLine = true, extra }: { title: string; subtitle?: string; priceLine?: boolean; extra?: ReactNode }) {
  return (
    <div>
      <h1 className="text-[30px] leading-[1.1] font-bold sm:text-[40px] lg:text-[44px]">{title}</h1>
      {subtitle && <p className="lead-text mt-3 max-w-[560px]">{subtitle}</p>}
      {priceLine && (
        <p className="mt-4 inline-flex flex-wrap items-baseline gap-x-2 rounded-xl bg-accent-soft px-3.5 py-2 text-[17px] font-semibold">
          <span>{INTERCITY.perKm}&nbsp;₽/км в одну сторону</span>
          <span className="text-ink-2">+ погрузка от {formatRub(INTERCITY.loading)}</span>
        </p>
      )}
      {extra}
    </div>
  );
}
