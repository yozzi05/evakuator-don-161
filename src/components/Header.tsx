'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { NAV, SITE } from '@/lib/site';

export default function Header() {
  const path = usePathname();
  // меню закрывается при переходе: открыто только для страницы, где его открыли
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === path;

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <div className="wrap flex h-16 items-center gap-4">
        <Link href="/" className="flex min-h-12 shrink-0 items-center gap-2.5 font-bold" aria-label={`${SITE.name} — на главную`}>
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-ink text-[13px] font-bold text-accent" aria-hidden>161</span>
          <span className="hidden leading-tight min-[400px]:block">
            <span className="block text-[15px] sm:text-[17px]">Эвакуатор-Дон-161</span>
            <span className="hidden text-xs font-medium text-muted sm:block">Ростов-на-Дону и межгород</span>
          </span>
        </Link>

        <nav aria-label="Основное меню" className="ml-auto hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV.map((n) => {
              const active = path.startsWith(n.href);
              return (
                <li key={n.href}>
                  <Link href={n.href} aria-current={active ? 'page' : undefined} className={`flex min-h-12 items-center rounded-lg px-3 text-[15px] font-medium hover:bg-surface ${active ? 'text-ink' : 'text-ink-2'}`}>
                    {n.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <a href={SITE.phoneHref} aria-label={`Позвонить диспетчеру 24/7: ${SITE.phoneDisplay}`} className="ml-auto flex min-h-12 items-center gap-2 rounded-xl bg-accent px-3 text-[15px] font-semibold whitespace-nowrap text-accent-ink hover:bg-accent-hover sm:px-4 sm:text-base lg:ml-2">
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden className="shrink-0"><path fill="currentColor" d="M6.6 10.8a15.1 15.1 0 006.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 013 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z" /></svg>
          <span>{SITE.phoneDisplay}</span>
          <span className="hidden rounded bg-ink/10 px-1.5 text-xs sm:inline">24/7</span>
        </a>

        <button
          type="button"
          className="-mr-2 flex size-12 items-center justify-center lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? 'Закрыть меню' : 'Открыть меню'}
          onClick={() => setOpenOn(open ? null : path)}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden>
            {open ? <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /> : <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />}
          </svg>
        </button>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label="Меню" className="border-t border-line bg-white lg:hidden">
          <ul className="wrap divided py-1">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="flex min-h-12 items-center text-[17px] font-medium">{n.label}</Link>
              </li>
            ))}
            <li><Link href="/uslugi/poputnaya-perevozka/" className="flex min-h-12 items-center text-[17px] font-medium">Попутная перевозка</Link></li>
            <li><Link href="/avtopark/" className="flex min-h-12 items-center text-[17px] font-medium">Автопарк</Link></li>
          </ul>
        </nav>
      )}
    </header>
  );
}
