import { SITE } from '@/lib/site';
import PageHeader from '@/components/PageHeader';
import { BusinessBlock, ContactsBlock, Section } from '@/components/sections';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  title: 'Контакты диспетчерской эвакуатора в Ростове-на-Дону',
  description: `Круглосуточная диспетчерская «Эвакуатор-Дон-161»: ${SITE.phoneDisplay}. Ростов-на-Дону, ул. Максима Горького, 54/104. Оплата наличными, картой, безналичным расчётом.`,
  path: '/kontakty/',
});

export default function Page() {
  return (
    <>
      <PageHeader crumbs={[{ href: '/kontakty/', label: 'Контакты' }]} title="Контакты" intro="Диспетчер принимает звонки круглосуточно, без выходных." />
      <div className="wrap pb-16">
        <ContactsBlock />
      </div>
      <Section tone="surface" title="Для компаний">
        <BusinessBlock />
      </Section>
    </>
  );
}
