import PageHeader from '@/components/PageHeader';
import { Gallery } from '@/components/home-client';
import { CallStrip } from '@/components/sections';
import { GALLERY_ALL } from '@/lib/gallery';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  title: 'Автопарк эвакуаторов со сдвижной платформой',
  description: 'Фотографии эвакуаторов «Эвакуатор-Дон-161» в работе: легковые автомобили, внедорожники, малотоннажные грузовики и микроавтомобили на платформе.',
  path: '/avtopark/',
});

export default function Page() {
  return (
    <>
      <PageHeader
        crumbs={[{ href: '/avtopark/', label: 'Автопарк' }]}
        title="Автопарк эвакуаторов"
        intro="Эвакуаторы со сдвижной платформой — на фото наши рейсы. Для техники тяжелее 5 т платформу диспетчер подберёт по массе и габаритам."
      />
      <div className="wrap pb-16 md:pb-24">
        <Gallery items={GALLERY_ALL} />
      </div>
      <CallStrip text="Не уверены, подойдёт ли платформа? Спросите диспетчера." />
    </>
  );
}
