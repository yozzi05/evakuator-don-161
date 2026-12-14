'use client';

import Link from 'next/link';
import Script from 'next/script';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { goal, GOALS, YM_ID } from '@/lib/metrika';
import { SITE } from '@/lib/site';

const CONSENT_KEY = 'evak161-analytics';
type Consent = 'yes' | 'no' | null;

/**
 * Яндекс Метрика — только с согласия посетителя (правила cookie).
 * До выбора показывается короткое уведомление внизу экрана.
 */
export default function Metrika() {
  const path = usePathname();
  const [consent, setConsent] = useState<Consent>(null);
  const [ready, setReady] = useState(false);
  const first = useRef(true);

  useEffect(() => {
    if (!YM_ID) return;
    try {
      const v = localStorage.getItem(CONSENT_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- выбор читается из браузера после гидратации
      setConsent(v === 'yes' || v === 'no' ? v : null);
    } catch {}
    setReady(true);
  }, []);

  // переходы внутри сайта без перезагрузки страницы
  useEffect(() => {
    if (consent !== 'yes') return;
    if (first.current) {
      first.current = false;
      return;
    }
    const ym = (window as unknown as { ym?: (...a: unknown[]) => void }).ym;
    if (typeof ym === 'function') ym(YM_ID, 'hit', window.location.href, { referer: document.referrer });
  }, [path, consent]);

  // все ссылки на телефон и MAX на сайте — одна точка учёта
  useEffect(() => {
    if (consent !== 'yes') return;
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a[href]');
      if (!a) return;
      const href = a.getAttribute('href') ?? '';
      if (href.startsWith('tel:')) goal(GOALS.call);
      else if (href.startsWith(SITE.maxHref)) goal(GOALS.max);
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [consent]);

  function choose(v: 'yes' | 'no') {
    try {
      localStorage.setItem(CONSENT_KEY, v);
    } catch {}
    setConsent(v);
  }

  if (!YM_ID || !ready) return null;
  return (
    <>
      {consent === 'yes' && (
        <Script id="ym-counter" strategy="afterInteractive">
          {`(function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};m[i].l=1*new Date();for(var j=0;j<document.scripts.length;j++){if(document.scripts[j].src===r){return;}}k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})(window,document,"script","https://mc.yandex.ru/metrika/tag.js?id=${YM_ID}","ym");
ym(${YM_ID},"init",{ssr:true,webvisor:true,clickmap:true,ecommerce:"dataLayer",referrer:document.referrer,url:location.href,accurateTrackBounce:true,trackLinks:true});`}
        </Script>
      )}
      {consent === null && (
        <div role="region" aria-label="Уведомление о cookie" className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-white pb-[env(safe-area-inset-bottom)]">
          <div className="wrap flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
            <p className="text-[14px] leading-snug text-ink-2">
              Используем cookie и Яндекс Метрику, чтобы понимать, как работает сайт.{' '}
              <Link href="/cookies/" className="link">Подробнее</Link>
            </p>
            <div className="grid shrink-0 grid-cols-2 gap-2">
              <button type="button" className="btn-outline h-11 min-h-0 px-4 text-[15px]" onClick={() => choose('no')}>Отказаться</button>
              <button type="button" className="btn-dark h-11 min-h-0 px-4 text-[15px]" onClick={() => choose('yes')}>Принять</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
