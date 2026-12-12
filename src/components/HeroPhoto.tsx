import { getImageProps } from 'next/image';
import { PHOTOS, type HeroPhotoKey } from '@/lib/photos';

/** Фото первого экрана: кадр 4:3 на десктопе, отдельное кадрирование 16:9 для узких экранов. Заполняет контейнер. */
export default function HeroPhoto({ photo = 'mercedes' }: { photo?: HeroPhotoKey }) {
  const p = PHOTOS[photo];
  const {
    props: { srcSet: desktop },
  } = getImageProps({ alt: p.alt, src: p.src, width: p.w, height: p.h, sizes: '(min-width: 1024px) 58vw, 100vw' });
  const {
    props: { srcSet: mobile, ...rest },
  } = getImageProps({ alt: p.alt, src: p.wide, width: p.w, height: 814, sizes: '100vw' });
  return (
    <picture className="block h-full w-full">
      <source media="(min-width: 1024px)" srcSet={desktop} />
      <img {...rest} srcSet={mobile} alt={p.alt} fetchPriority="high" className="h-full w-full object-cover" style={{ objectPosition: p.position }} />
    </picture>
  );
}
