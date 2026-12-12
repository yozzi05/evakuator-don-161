import Link from 'next/link';
import { SITE } from '@/lib/site';

export const metadata = { title: 'Страница не найдена', robots: { index: false, follow: false } };

export default function NotFound() {
  return (
    <div className="wrap py-20">
      <h1 className="t-h2">Страница не найдена</h1>
      <p className="t-lead mt-3">Возможно, адрес изменился. Посчитайте перевозку на главной или позвоните диспетчеру.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/" className="btn-primary">На главную</Link>
        <a href={SITE.phoneHref} className="btn-outline"><span className="tel">{SITE.phoneDisplay}</span></a>
      </div>
    </div>
  );
}
