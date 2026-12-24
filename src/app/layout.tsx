import type { Metadata, Viewport } from 'next';
import './globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import MobileBar from '@/components/MobileBar';
import OrderProvider from '@/components/order/OrderProvider';
import JsonLd from '@/components/JsonLd';
import Metrika from '@/components/Metrika';
import { CITY_FROM } from '@/lib/pricing';
import { OPERATOR, SITE } from '@/lib/site';

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: SITE.name, template: `%s — ${SITE.name}` },
  formatDetection: { telephone: false },
  // подтверждение прав в Яндекс Вебмастере
  verification: { yandex: '2909b4d62595860f' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#ffffff',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="ru">
      <body className="flex min-h-dvh flex-col">
        <a href="#main" className="sr-only z-50 rounded-lg bg-ink px-4 py-3 text-white focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
          Перейти к содержанию
        </a>
        <OrderProvider>
          <Header />
          <main id="main" className="flex-1">{children}</main>
          <Footer />
          <MobileBar />
        </OrderProvider>
        <Metrika />
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'AutomotiveBusiness',
            '@id': `${SITE.url}/#organization`,
            name: SITE.name,
            ...(OPERATOR.legalName && { legalName: OPERATOR.legalName }),
            ...(OPERATOR.inn && { taxID: OPERATOR.inn }),
            image: `${SITE.url}/images/fleet/og-mercedes.jpg`,
            priceRange: `от ${CITY_FROM} ₽`,
            currenciesAccepted: 'RUB',
            paymentAccepted: 'Наличные, банковская карта, безналичный расчёт',
            telephone: SITE.phoneHref.replace('tel:', ''),
            url: SITE.url,
            address: { '@type': 'PostalAddress', streetAddress: 'ул. Максима Горького, 54/104', addressLocality: 'Ростов-на-Дону', addressCountry: 'RU' },
            openingHours: 'Mo-Su 00:00-24:00',
            areaServed: ['Ростов-на-Дону', 'Ростовская область'],
          }}
        />
      </body>
    </html>
  );
}
