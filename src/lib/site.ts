// Единый источник контактов и навигации.

export const SITE = {
  name: 'Эвакуатор-Дон-161',
  phoneDisplay: '+7 (989) 512-86-31',
  phoneHref: 'tel:+79895128631',
  address: 'Ростов-на-Дону, ул. Максима Горького, 54/104',
  hours: 'Круглосуточно, 24/7',
  payment: ['наличными', 'картой', 'безналичным расчётом'],
  // Публичный адрес сайта. Для canonical и sitemap.
  url: (process.env.NEXT_PUBLIC_SITE_URL || 'https://xn----7sbagd9b3abarbnhgg0n.xn--p1ai').replace(/\/$/, ''),
  // Индексация разрешается только явным SITE_INDEXABLE=true (боевой запуск).
  indexable: process.env.SITE_INDEXABLE === 'true',
} as const;

/**
 * Реквизиты оператора персональных данных. На исходном сайте не опубликованы,
 * поэтому здесь пусто: подставлять чужие или выдуманные данные нельзя.
 * Заполнить перед публикацией (см. README).
 */
export const OPERATOR = {
  legalName: process.env.OPERATOR_LEGAL_NAME || '',
  inn: process.env.OPERATOR_INN || '',
  ogrn: process.env.OPERATOR_OGRN || '',
  email: process.env.OPERATOR_EMAIL || '',
};

export const NAV = [
  { href: '/uslugi/mezhgorod/', label: 'Межгород' },
  { href: '/rayony/', label: 'Ростов и область' },
  { href: '/uslugi/m4-don/', label: 'М-4 Дон' },
  { href: '/ceny/', label: 'Цены' },
  { href: '/kontakty/', label: 'Контакты' },
] as const;

export const ROSTOV_DISTRICTS = [
  'Ворошиловский', 'Железнодорожный', 'Кировский', 'Ленинский',
  'Октябрьский', 'Первомайский', 'Пролетарский', 'Советский',
] as const;

export const ROSTOV_POINT = {
  id: 'rostov',
  label: 'Ростов-на-Дону',
  sublabel: 'Ростовская область',
  lat: 47.2224566,
  lon: 39.718803,
  kind: 'city' as const,
  inRegion: true,
  settlement: 'Ростов-на-Дону',
};
