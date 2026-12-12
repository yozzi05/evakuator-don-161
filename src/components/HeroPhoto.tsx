import { getImageProps } from 'next/image';
import { PHOTOS, type HeroPhotoKey } from '@/lib/photos';

/** Первый экран: кадр 4:3 на десктопе и отдельное кадрирование 16:9 для узких экранов. */
export default function HeroPhoto({ photo = 'minibus', className = '' }: { photo?: HeroPhotoKey; className?: string }) {
  const p = PHOTOS[photo];
  const {
    props: { srcSet: desktop },
  } = getImageProps({ alt: p.alt, src: p.src, width: p.w, height: p.h, sizes: '(min-width: 1024px) 50vw, 100vw' });
  const {
    props: { srcSet: mobile, ...rest },
  } = getImageProps({ alt: p.alt, src: p.wide, width: p.w, height: 814, sizes: '100vw' });
  return (
    <picture className={className}>
      <source media="(min-width: 1024px)" srcSet={desktop} />
      <img {...rest} srcSet={mobile} alt={p.alt} fetchPriority="high" className="h-full w-full object-cover" style={{ objectPosition: p.position }} />
    </picture>
  );
}
