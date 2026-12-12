'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { SITE } from '@/lib/site';
import { useOrder } from './order/OrderProvider';
import { PhoneIcon } from './icons';

/**
 * Нижняя панель на телефоне. Появляется, когда главная кнопка калькулятора ушла
 * из вида (на страницах без калькулятора — после прокрутки), и прячется при
 * открытой клавиатуре и открытой форме заказа.
 */
export default function MobileBar() {
  const { snapshot, openOrder, orderOpen } = useOrder();
  const [away, setAway] = useState(false);
  const [typing, setTyping] = useState(false);
  const router = useRouter();
  const path = usePathname();

  useEffect(() => {
    const btn = document.getElementById('calc-submit');
    let io: IntersectionObserver | null = null;
    let onScroll: (() => void) | null = null;
    if (btn) {
      io = new IntersectionObserver(([e]) => setAway(!e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 });
      io.observe(btn);
    } else {
      onScroll = () => setAway(window.scrollY > 360);
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
    }
    return () => {
      io?.disconnect();
      if (onScroll) window.removeEventListener('scroll', onScroll);
    };
  }, [path]);

  useEffect(() => {
    const isField = (t: EventTarget | null) => t instanceof HTMLElement && t.matches('input:not([type=checkbox]):not([type=radio]):not([readonly]), textarea, select');
    const onIn = (e: FocusEvent) => isField(e.target) && setTyping(true);
    const onOut = () => setTimeout(() => setTyping(isField(document.activeElement)), 50);
    document.addEventListener('focusin', onIn);
    document.addEventListener('focusout', onOut);
    return () => {
      document.removeEventListener('focusin', onIn);
      document.removeEventListener('focusout', onOut);
    };
  }, []);

  const visible = away && !typing && !orderOpen;
  const canOrder = !!snapshot && path !== '/uslugi/m4-don/';

  function calc() {
    const el = document.getElementById('calc');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    else router.push('/#calc');
  }

  return (
    <div
      aria-hidden={!visible}
      inert={!visible}
      className={`mobile-bar fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white transition-transform duration-200 lg:hidden ${visible ? 'translate-y-0' : 'pointer-events-none translate-y-full'}`}
    >
      <a href={SITE.phoneHref} className="btn-dark h-[52px]" aria-label={`Позвонить: ${SITE.phoneDisplay}`}>
        <PhoneIcon size={20} />
        <span>Позвонить</span>
      </a>
      {canOrder ? (
        <button type="button" className="btn-primary h-[52px]" onClick={() => openOrder({ service: 'individual', calc: snapshot! })}>Оформить</button>
      ) : (
        <button type="button" className="btn-primary h-[52px]" onClick={calc}>Рассчитать</button>
      )}
    </div>
  );
}
