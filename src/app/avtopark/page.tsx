import PageHeader from '@/components/PageHeader';
import { CallStrip, Gallery, Section } from '@/components/sections';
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
        title="Автопарк"
        intro="Эвакуаторы со сдвижной платформой. Ниже — реальные фото нашей техники с разным транспортом. Для тяжёлой техники и грузов свыше 5 т диспетчер подбирает подходящую платформу по массе и габаритам."
      />
      <Section title="Техника в работе">
        <Gallery />
      </Section>
      <CallStrip text="Не уверены, подойдёт ли платформа? Спросите диспетчера." />
    </>
  );
}
