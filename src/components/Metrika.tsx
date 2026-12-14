'use client';

import Script from 'next/script';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { goal, GOALS, YM_ID } from '@/lib/metrika';
import { SITE } from '@/lib/site';

/** Счётчик Яндекс Метрики. Сведения о cookie и Метрике — в подвале сайта и правилах cookie. */
export default function Metrika() {
  const path = usePathname();
  const first = useRef(true);

  // переходы внутри сайта без перезагрузки страницы
  useEffect(() => {
    if (!YM_ID) return;
    if (first.current) {
      first.current = false;
      return;
    }
    const ym = (window as unknown as { ym?: (...a: unknown[]) => void }).ym;
    if (typeof ym === 'function') ym(YM_ID, 'hit', window.location.href, { referer: document.referrer });
  }, [path]);

  // все ссылки на телефон и MAX на сайте — одна точка учёта
  useEffect(() => {
    if (!YM_ID) return;
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a[href]');
      if (!a) return;
      const href = a.getAttribute('href') ?? '';
      if (href.startsWith('tel:')) goal(GOALS.call);
      else if (href.startsWith(SITE.maxHref)) goal(GOALS.max);
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  if (!YM_ID) return null;
  return (
    <>
      <Script id="ym-counter" strategy="afterInteractive">
        {`(function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};m[i].l=1*new Date();for(var j=0;j<document.scripts.length;j++){if(document.scripts[j].src===r){return;}}k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})(window,document,"script","https://mc.yandex.ru/metrika/tag.js?id=${YM_ID}","ym");
ym(${YM_ID},"init",{ssr:true,webvisor:true,clickmap:true,ecommerce:"dataLayer",referrer:document.referrer,url:location.href,accurateTrackBounce:true,trackLinks:true});`}
      </Script>
      <noscript>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <div><img src={`https://mc.yandex.ru/watch/${YM_ID}`} style={{ position: 'absolute', left: '-9999px' }} alt="" /></div>
      </noscript>
    </>
  );
}
