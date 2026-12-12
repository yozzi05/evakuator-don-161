'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { SITE } from '@/lib/site';
import { useOrder } from './order/OrderProvider';

/**
 * Нижняя панель на телефоне: появляется после прокрутки, прячется при открытой
 * клавиатуре и при открытой форме, учитывает safe area.
 */
export default function MobileBar() {
  const { snapshot, openOrder, orderOpen } = useOrder();
  const [scrolled, setScrolled] = useState(false);
  const [typing, setTyping] = useState(false);
  const router = useRouter();
  const path = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 420);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    const isField = (t: EventTarget | null) => t instanceof HTMLElement && t.matches('input:not([type=checkbox]):not([type=radio]), textarea, select');
    const onIn = (e: FocusEvent) => isField(e.target) && setTyping(true);
    const onOut = () => setTimeout(() => setTyping(isField(document.activeElement)), 50);
    document.addEventListener('focusin', onIn);
    document.addEventListener('focusout', onOut);
    // запасной признак клавиатуры — сжатие visualViewport
    const vv = window.visualViewport;
    const onVV = () => vv && setTyping((t) => t || window.innerHeight - vv.height > 150);
    vv?.addEventListener('resize', onVV);
    return () => {
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('focusin', onIn);
      document.removeEventListener('focusout', onOut);
      vv?.removeEventListener('resize', onVV);
    };
  }, []);

  const visible = scrolled && !typing && !orderOpen;

  function calc() {
    const el = document.getElementById('calc');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(() => el.querySelector<HTMLInputElement>('input')?.focus({ preventScroll: true }), 500);
    } else router.push('/#calc');
  }

  return (
    <div
      aria-hidden={!visible}
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 px-3 pt-2 pb-[max(8px,env(safe-area-inset-bottom))] backdrop-blur transition-transform duration-200 lg:hidden ${visible ? 'translate-y-0' : 'pointer-events-none translate-y-full'}`}
    >
      <div className="mx-auto grid max-w-[600px] grid-cols-2 gap-2">
        <a href={SITE.phoneHref} tabIndex={visible ? 0 : -1} className="btn-dark">Позвонить</a>
        {snapshot && path !== '/uslugi/m4-don/' ? (
          <button type="button" tabIndex={visible ? 0 : -1} className="btn-primary" onClick={() => openOrder({ service: 'individual', calc: snapshot })}>Оформить</button>
        ) : (
          <button type="button" tabIndex={visible ? 0 : -1} className="btn-primary" onClick={calc}>Рассчитать</button>
        )}
      </div>
    </div>
  );
}
