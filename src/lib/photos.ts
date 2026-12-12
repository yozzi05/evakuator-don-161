// Фото техники компании из папки don161-photos (жёлтые эвакуаторы).
// Исходники 1448×1086 (4:3); «wide» — кадр 16:9 для узких экранов, og — 1200×630 для превью ссылок.
// position — object-position для десктопного героя (контейнер уже 4:3), чтобы эвакуатор оставался в кадре.

type Photo = { src: string; w: number; h: number; alt: string; wide?: string; og?: string; position?: string };

// basePath для GitHub Pages (сайт открывается из подпапки /<репозиторий>/)
const base = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/images/fleet`;
// Превью для соцсетей — путь без basePath: его добавляет metadataBase (SITE.url).
const ogBase = '/images/fleet';
const W = 1448;
const H = 1086;

export const PHOTOS = {
  minibus: {
    src: `${base}/minibus.webp`, w: W, h: H, wide: `${base}/minibus-wide.webp`, og: `${ogBase}/og-minibus.jpg`, position: '50% 50%',
    alt: 'Жёлтый эвакуатор «Эвакуатор-Дон-161» с синим микроавтобусом на сдвижной платформе, вид сбоку',
  },
  mercedes: {
    src: `${base}/mercedes.webp`, w: W, h: H, wide: `${base}/mercedes-wide.webp`, og: `${ogBase}/og-mercedes.jpg`, position: '12% 50%',
    alt: 'Жёлтый эвакуатор с чёрным седаном Mercedes-Benz на сдвижной платформе',
  },
  suv: {
    src: `${base}/suv.webp`, w: W, h: H, wide: `${base}/suv-wide.webp`, og: `${ogBase}/og-suv.jpg`, position: '30% 50%',
    alt: 'Жёлтый эвакуатор с чёрным полноразмерным внедорожником на платформе',
  },
  kia: {
    src: `${base}/kia.webp`, w: W, h: H, wide: `${base}/kia-wide.webp`, og: `${ogBase}/og-kia.jpg`, position: '30% 50%',
    alt: 'Жёлтый эвакуатор с красным седаном Kia на платформе, на фоне городских кварталов',
  },
  porter: {
    src: `${base}/porter.webp`, w: W, h: H,
    alt: 'Жёлтый эвакуатор с малотоннажным грузовиком Hyundai Porter на платформе',
  },
  microcar: {
    src: `${base}/microcar.webp`, w: W, h: H,
    alt: 'Жёлтый эвакуатор с двухместным микроавтомобилем на платформе',
  },
} satisfies Record<string, Photo>;

export type HeroPhotoKey = 'minibus' | 'mercedes' | 'suv' | 'kia';
