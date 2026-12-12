/**
 * Знак: наклонная сдвижная платформа, переходящая в полотно дороги.
 * Тёмная плита — основание, жёлтая линия — платформа и направление движения.
 */
export function LogoMark({ size = 34, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 34 34" aria-hidden focusable="false" className={className}>
      <rect width="34" height="34" rx="7" fill="#191A1C" />
      <path d="M6.5 24.5h12.2l8.8-13.4" stroke="#FFDA00" strokeWidth="3.4" strokeLinecap="square" strokeLinejoin="miter" fill="none" />
      <path d="M6.5 28.5h21" stroke="#fff" strokeOpacity=".28" strokeWidth="1.4" />
    </svg>
  );
}

/** Знак и двухстрочное начертание названия. */
export default function Logo({ compact = false, onDark = false }: { compact?: boolean; onDark?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark size={compact ? 30 : 34} />
      <span className={`flex flex-col leading-none font-semibold tracking-[0.08em] uppercase ${onDark ? 'text-white' : 'text-ink'}`}>
        <span className={compact ? 'text-[13px]' : 'text-[14px]'}>Эвакуатор</span>
        <span className={`mt-[3px] flex items-center gap-1.5 ${compact ? 'text-[13px]' : 'text-[14px]'}`}>
          Дон <span className={`h-[2px] w-3 ${onDark ? 'bg-white/50' : 'bg-ink/40'}`} aria-hidden /> 161
        </span>
      </span>
    </span>
  );
}
