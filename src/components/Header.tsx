'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { NAV, SITE } from '@/lib/site';
import Logo from './Logo';
import { CloseIcon, MenuIcon, PhoneIcon } from './icons';

const MORE = [
  { href: '/uslugi/poputnaya-perevozka/', label: 'Попутная перевозка' },
  { href: '/napravleniya/', label: 'Направления' },
  { href: '/avtopark/', label: 'Автопарк' },
];

export default function Header() {
  const path = usePathname();
  // меню открыто только на той странице, где его открыли: переход закрывает его
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === path;

  useEffect(() => {
    document.documentElement.style.overflow = open ? 'hidden' : '';
    return () => {
      document.documentElement.style.overflow = '';
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white">
      <div className="wrap flex h-[62px] items-center gap-3 lg:grid lg:h-[76px] lg:grid-cols-[1fr_auto_1fr] lg:gap-6">
        <Link href="/" className="flex min-h-11 shrink-0 items-center" aria-label={`${SITE.name} — на главную`}>
          <span className="lg:hidden"><Logo compact /></span>
          <span className="hidden lg:block"><Logo /></span>
        </Link>

        <nav aria-label="Основное меню" className="hidden lg:block">
          <ul className="flex items-center gap-1 xl:gap-3">
            {NAV.map((n) => {
              const active = path.startsWith(n.href);
              return (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    aria-current={active ? 'page' : undefined}
                    className={`relative flex h-11 items-center px-3 text-[16px] font-medium whitespace-nowrap transition-colors hover:text-ink ${active ? 'text-ink after:absolute after:inset-x-3 after:-bottom-[16px] after:h-[3px] after:rounded-sm after:bg-accent' : 'text-ink-2'}`}
                  >
                    {n.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-1 lg:ml-0 lg:justify-self-end">
          <a href={SITE.phoneHref} className="hidden flex-col items-end leading-tight lg:flex" aria-label={`Позвонить: ${SITE.phoneDisplay}, круглосуточно`}>
            <span className="tel text-[18px] font-semibold tracking-[-0.01em]">{SITE.phoneDisplay}</span>
            <span className="mt-0.5 text-[13px] text-muted">Круглосуточно</span>
          </a>
          <a
            href={SITE.phoneHref}
            className="flex size-11 items-center justify-center rounded-[var(--radius-ctl)] border border-line text-ink transition-colors hover:border-ink lg:hidden"
            aria-label={`Позвонить: ${SITE.phoneDisplay}`}
          >
            <PhoneIcon />
          </a>
          <button
            type="button"
            className="-mr-2.5 flex size-11 items-center justify-center lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Закрыть меню' : 'Открыть меню'}
            onClick={() => setOpenOn(open ? null : path)}
          >
            {open ? <CloseIcon size={24} /> : <MenuIcon />}
          </button>
        </div>
      </div>

      {open && (
        <div id="mobile-nav" className="fixed inset-x-0 top-[62px] bottom-0 z-40 overflow-y-auto bg-white lg:hidden">
          <nav aria-label="Меню" className="wrap pt-2 pb-10">
            <ul className="rule border-b border-line">
              {[...NAV, ...MORE].map((n) => (
                <li key={n.href}>
                  <Link href={n.href} aria-current={path.startsWith(n.href) ? 'page' : undefined} className="flex min-h-14 items-center text-[20px] font-medium tracking-[-0.01em]">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
            <a href={SITE.phoneHref} className="tel mt-8 block text-[26px] font-semibold tracking-[-0.02em]">{SITE.phoneDisplay}</a>
            <p className="mt-1 text-muted">Диспетчер на связи круглосуточно</p>
            <p className="mt-6 text-[15px] text-muted"><span className="nw">Ростов-на-Дону</span>, ул. Максима Горького, 54/104</p>
          </nav>
        </div>
      )}
    </header>
  );
}
