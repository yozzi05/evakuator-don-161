import { PHOTOS } from './photos';

// Фото техники компании (папка don161-photos). Подписи — только то, что видно на кадре.
export type GalleryItem = { src: string; w: number; h: number; alt: string; caption: string };

/** Главная: без кадров первого экрана (Mercedes) и секции попутки (микроавтобус). */
export const GALLERY_HOME: GalleryItem[] = [
  { ...PHOTOS.suv, caption: 'Полноразмерный внедорожник' },
  { ...PHOTOS.porter, caption: 'Малотоннажный грузовик' },
  { ...PHOTOS.kia, caption: 'Легковой седан' },
  { ...PHOTOS.microcar, caption: 'Микроавтомобиль' },
];

/** Автопарк: все кадры. */
export const GALLERY_ALL: GalleryItem[] = [
  { ...PHOTOS.mercedes, caption: 'Седан бизнес-класса' },
  { ...PHOTOS.minibus, caption: 'Микроавтобус' },
  ...GALLERY_HOME,
];
