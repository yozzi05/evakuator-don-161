'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { SITE } from '@/lib/site';
import { useOrder } from './order/OrderProvider';
import { ChatIcon, PhoneIcon } from './icons';

/**
 * Нижняя панель на телефоне. Появляется, когда главная кнопка калькулятора ушла
 * из вида (на страницах без калькулятора — после прокрутки), и прячется при
 * открытой клавиатуре и открытой форме заказа.
 */
export default function MobileBar() {
  const { orderOpen } = useOrder();
  const [away, setAway] = useState(false);
  const [typing, setTyping] = useState(false);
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

  return (
    <div
      aria-hidden={!visible}
      inert={!visible}
      className={`mobile-bar fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white transition-transform duration-200 lg:hidden ${visible ? 'translate-y-0' : 'pointer-events-none translate-y-full'}`}
    >
      <a href={SITE.phoneHref} className="btn-primary h-[52px] px-2" aria-label={`Позвонить: ${SITE.phoneDisplay}`}>
        <PhoneIcon size={20} />
        <span>Позвонить</span>
      </a>
      <a href={SITE.maxHref} target="_blank" rel="noopener noreferrer" className="btn-dark h-[52px] px-2" aria-label="Написать в MAX">
        <ChatIcon size={20} />
        <span><span className="max-[359px]:hidden">Написать в </span>MAX</span>
      </a>
    </div>
  );
}
