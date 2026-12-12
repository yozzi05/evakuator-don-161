import PageHeader from '@/components/PageHeader';
import { BusinessBlock, ContactsBlock, Section } from '@/components/sections';
import { pageMeta } from '@/lib/seo';
import { SITE } from '@/lib/site';

export const metadata = pageMeta({
  title: 'Контакты диспетчерской эвакуатора в Ростове-на-Дону',
  description: 'Круглосуточная диспетчерская «Эвакуатор-Дон-161»: +7 (989) 512-86-31. Ростов-на-Дону, ул. Максима Горького, 54/104. Оплата наличными, картой, безналичным расчётом.',
  path: '/kontakty/',
});

export default function Page() {
  return (
    <>
      <PageHeader crumbs={[{ href: '/kontakty/', label: 'Контакты' }]} title="Контакты" intro="Диспетчер принимает звонки круглосуточно, без выходных.">
        <a href={SITE.phoneHref} className="btn-primary mt-5 text-lg">Позвонить {SITE.phoneDisplay}</a>
      </PageHeader>
      <div className="wrap pb-6">
        <ContactsBlock />
      </div>
      <Section tone="surface" title="Для компаний" intro="Автосервисы, салоны, страховые компании и таксопарки.">
        <BusinessBlock />
      </Section>
    </>
  );
}
