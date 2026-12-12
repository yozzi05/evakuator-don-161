import { PHOTOS } from './photos';

// Реальные фото техники компании (папка don161-photos).
// Подписи описывают только то, что видно на кадре, — без выдуманных маршрутов.
export const GALLERY = [
  { ...PHOTOS.mercedes, caption: 'Седан бизнес-класса' },
  { ...PHOTOS.suv, caption: 'Полноразмерный внедорожник' },
  { ...PHOTOS.porter, caption: 'Малотоннажный грузовик' },
  { ...PHOTOS.kia, caption: 'Легковой автомобиль' },
  { ...PHOTOS.microcar, caption: 'Микроавтомобиль' },
] as const;
