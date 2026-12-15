import type { GeoPoint } from './geo';

// Координаты — центры населённых пунктов по OpenStreetMap.
// Тексты направлений не утверждают регулярных рейсов: расстояние и цена
// считаются калькулятором по реальному маршруту.

const pt = (id: string, label: string, lat: number, lon: number, inRegion: boolean, sublabel: string): GeoPoint => ({
  id, label, lat, lon, inRegion, sublabel, kind: 'city', settlement: label,
});

export const PLACES = {
  aksay: pt('aksay', 'Аксай', 47.2676, 39.8756, true, 'Ростовская область'),
  bataysk: pt('bataysk', 'Батайск', 47.1383, 39.7447, true, 'Ростовская область'),
  azov: pt('azov', 'Азов', 47.1072, 39.4232, true, 'Ростовская область'),
  chaltyr: pt('chaltyr', 'Чалтырь', 47.2856, 39.4847, true, 'Ростовская область'),
  novocherkassk: pt('novocherkassk', 'Новочеркасск', 47.422, 40.0939, true, 'Ростовская область'),
  krasnodar: pt('krasnodar', 'Краснодар', 45.0355, 38.9753, false, 'Краснодарский край'),
  moskva: pt('moskva', 'Москва', 55.7558, 37.6173, false, 'Москва'),
  volgograd: pt('volgograd', 'Волгоград', 48.708, 44.5133, false, 'Волгоградская область'),
} as const;

export const QUICK_NEAR = [PLACES.aksay, PLACES.bataysk, PLACES.azov, PLACES.chaltyr, PLACES.novocherkassk];
export const QUICK_FAR = [PLACES.krasnodar, PLACES.moskva, PLACES.volgograd];

// Популярные направления для выпадающего списка «Куда» — в порядке спроса.
export const POPULAR_TO = [PLACES.krasnodar, PLACES.moskva, PLACES.volgograd, PLACES.aksay, PLACES.bataysk, PLACES.azov, PLACES.novocherkassk, PLACES.chaltyr];

export interface Direction {
  slug: string;
  place: GeoPoint;
  /** Дорожное расстояние, км, центр — центр. OSRM (router.project-osrm.org), проверено 12.12.2026. */
  km: { there: number; back: number };
  title: string; // «в Краснодар»
  titleBack: string; // «из Краснодара»
  where: string; // «в Краснодаре»
  road: string; // основные дороги маршрута, по тому же расчёту OSRM
  intro: string;
  notes: string[];
}

export const DIRECTIONS: Direction[] = [
  {
    slug: 'rostov-krasnodar', place: PLACES.krasnodar, km: { there: 272.8, back: 273.4 }, title: 'в Краснодар', titleBack: 'из Краснодара',
    where: 'в Краснодаре',
    road: 'Выезд через Южный подъезд, дальше почти весь путь — по М-4 «Дон»: около 234 км из 273.',
    intro: 'Перевезём автомобиль из Ростова-на-Дону или области в Краснодар по трассе М-4 «Дон». Обратная перевозка из Краснодара в Ростовскую область тоже возможна.',
    notes: ['Стоимость считается по дорожному маршруту в одну сторону.', 'Подачу в Краснодаре для обратного рейса диспетчер согласует отдельно.'],
  },
  {
    slug: 'rostov-moskva', place: PLACES.moskva, km: { there: 1080.2, back: 1082.2 }, title: 'в Москву', titleBack: 'из Москвы',
    where: 'в Москве',
    road: 'Практически весь путь — по М-4 «Дон»: около 1 036 км из 1 080, через Воронежскую, Липецкую и Тульскую области.',
    intro: 'Доставим машину из Ростова-на-Дону или Ростовской области в Москву. Для дальних перевозок при гибких датах можно запросить попутный эвакуатор.',
    notes: ['Дата выезда и время в пути согласуются с диспетчером.', 'Для обратной перевозки из Москвы возможность подачи уточняет диспетчер.'],
  },
  {
    slug: 'rostov-volgograd', place: PLACES.volgograd, km: { there: 473.5, back: 474.8 }, title: 'в Волгоград', titleBack: 'из Волгограда',
    where: 'в Волгограде',
    road: 'Сначала около 109 км по М-4 «Дон» на север, затем около 342 км по трассе Р-260 до Волгограда.',
    intro: 'Перевозка автомобиля из Ростова-на-Дону и области в Волгоград и обратно. Цена рассчитывается по реальному расстоянию маршрута.',
    notes: ['Обратный пробег эвакуатора не оплачивается.', 'Возможность подачи в Волгограде уточняет диспетчер.'],
  },
  {
    slug: 'rostov-novocherkassk', place: PLACES.novocherkassk, km: { there: 40.7, back: 42.4 }, title: 'в Новочеркасск', titleBack: 'из Новочеркасска',
    where: 'в Новочеркасске',
    road: 'По проспекту Шолохова на М-4 «Дон», въезд в Новочеркасск — через Баклановский проспект.',
    intro: 'Перевезём автомобиль между Ростовом-на-Дону и Новочеркасском в обе стороны. Межгородской тариф действует и внутри области.',
    notes: ['Подача из Новочеркасска — как из любого населённого пункта Ростовской области.'],
  },
  {
    slug: 'rostov-aksay', place: PLACES.aksay, km: { there: 14.6, back: 15.4 }, title: 'в Аксай', titleBack: 'из Аксая',
    where: 'в Аксае',
    road: 'Из центра Ростова — по проспекту 40-летия Победы и дальше в Аксай.',
    intro: 'Перевозка машины между Ростовом-на-Дону и Аксаем в обе стороны по межгородскому тарифу.',
    notes: ['Минимальной суммы заказа нет: короткая поездка стоит по километражу плюс погрузка.'],
  },
  {
    slug: 'rostov-bataysk', place: PLACES.bataysk, km: { there: 10.8, back: 10.5 }, title: 'в Батайск', titleBack: 'из Батайска',
    where: 'в Батайске',
    road: 'Через Дон по Ворошиловскому мосту и дальше по Южному подъезду.',
    intro: 'Эвакуатор между Ростовом-на-Дону и Батайском — туда и обратно, по дорожному расстоянию.',
    notes: ['Минимальной суммы заказа нет.'],
  },
  {
    slug: 'rostov-azov', place: PLACES.azov, km: { there: 35.6, back: 38.1 }, title: 'в Азов', titleBack: 'из Азова',
    where: 'в Азове',
    road: 'Через Дон по Южному подъезду, затем по дороге Ростов — Азов.',
    intro: 'Перевезём автомобиль из Ростова-на-Дону в Азов или из Азова в Ростов.',
    notes: ['Стоимость — по километражу маршрута в одну сторону плюс погрузка.'],
  },
  {
    slug: 'rostov-chaltyr', place: PLACES.chaltyr, km: { there: 24.2, back: 23.1 }, title: 'в Чалтырь', titleBack: 'из Чалтыря',
    where: 'в Чалтыре',
    road: 'Из Ростова на запад, по трассе Р-280 в сторону Таганрога.',
    intro: 'Перевозка автомобиля между Ростовом-на-Дону и Чалтырём в обе стороны.',
    notes: ['Минимальной суммы заказа нет.'],
  },
];

export function findDirection(slug: string) {
  return DIRECTIONS.find((d) => d.slug === slug);
}
