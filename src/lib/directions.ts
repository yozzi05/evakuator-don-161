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

export interface Direction {
  slug: string;
  place: GeoPoint;
  title: string; // «в Краснодар»
  titleBack: string; // «из Краснодара»
  intro: string;
  notes: string[];
}

export const DIRECTIONS: Direction[] = [
  {
    slug: 'rostov-krasnodar', place: PLACES.krasnodar, title: 'в Краснодар', titleBack: 'из Краснодара',
    intro: 'Перевезём автомобиль из Ростова-на-Дону или области в Краснодар по трассе М-4 «Дон». Обратная перевозка из Краснодара в Ростовскую область тоже возможна.',
    notes: ['Стоимость считается по дорожному маршруту в одну сторону.', 'Подачу в Краснодаре для обратного рейса диспетчер согласует отдельно.'],
  },
  {
    slug: 'rostov-moskva', place: PLACES.moskva, title: 'в Москву', titleBack: 'из Москвы',
    intro: 'Доставим машину из Ростова-на-Дону или Ростовской области в Москву. Для дальних перевозок при гибких датах можно запросить попутный эвакуатор.',
    notes: ['Дата выезда и время в пути согласуются с диспетчером.', 'Для обратной перевозки из Москвы возможность подачи уточняет диспетчер.'],
  },
  {
    slug: 'rostov-volgograd', place: PLACES.volgograd, title: 'в Волгоград', titleBack: 'из Волгограда',
    intro: 'Перевозка автомобиля из Ростова-на-Дону и области в Волгоград и обратно. Цена рассчитывается по реальному расстоянию маршрута.',
    notes: ['Обратный пробег эвакуатора не оплачивается.', 'Возможность подачи в Волгограде уточняет диспетчер.'],
  },
  {
    slug: 'rostov-novocherkassk', place: PLACES.novocherkassk, title: 'в Новочеркасск', titleBack: 'из Новочеркасска',
    intro: 'Перевезём автомобиль между Ростовом-на-Дону и Новочеркасском в обе стороны. Межгородской тариф действует и внутри области.',
    notes: ['Подача из Новочеркасска — как из любого населённого пункта Ростовской области.'],
  },
  {
    slug: 'rostov-aksay', place: PLACES.aksay, title: 'в Аксай', titleBack: 'из Аксая',
    intro: 'Перевозка машины между Ростовом-на-Дону и Аксаем в обе стороны по межгородскому тарифу.',
    notes: ['Минимальной суммы заказа нет: короткая поездка стоит по километражу плюс погрузка.'],
  },
  {
    slug: 'rostov-bataysk', place: PLACES.bataysk, title: 'в Батайск', titleBack: 'из Батайска',
    intro: 'Эвакуатор между Ростовом-на-Дону и Батайском — туда и обратно, по дорожному расстоянию.',
    notes: ['Минимальной суммы заказа нет.'],
  },
  {
    slug: 'rostov-azov', place: PLACES.azov, title: 'в Азов', titleBack: 'из Азова',
    intro: 'Перевезём автомобиль из Ростова-на-Дону в Азов или из Азова в Ростов.',
    notes: ['Стоимость — по километражу маршрута в одну сторону плюс погрузка.'],
  },
  {
    slug: 'rostov-chaltyr', place: PLACES.chaltyr, title: 'в Чалтырь', titleBack: 'из Чалтыря',
    intro: 'Перевозка автомобиля между Ростовом-на-Дону и Чалтырём в обе стороны.',
    notes: ['Минимальной суммы заказа нет.'],
  },
];

export function findDirection(slug: string) {
  return DIRECTIONS.find((d) => d.slug === slug);
}
