import Link from 'next/link';
import type { ReactNode } from 'react';
import PageHeader from './PageHeader';
import { OPERATOR, SITE } from '@/lib/site';

export const LEGAL_VERSION = '15.12.2026';

export function LegalPage({ path, title, children }: { path: string; title: string; children: ReactNode }) {
  return (
    <>
      <PageHeader crumbs={[{ href: path, label: title }]} title={title} intro={`Редакция от ${LEGAL_VERSION}`} />
      <article className="wrap prose-doc max-w-[820px] pb-16">{children}</article>
    </>
  );
}

export function OperatorBlock() {
  return (
    <>
      <ul>
        <li>Оператор: {OPERATOR.legalName || `«${SITE.name}»`}{OPERATOR.inn && `, ИНН ${OPERATOR.inn}`}{OPERATOR.ogrn && `, ${OPERATOR.legalName.startsWith('ИП') ? 'ОГРНИП' : 'ОГРН'} ${OPERATOR.ogrn}`}</li>
        <li>Адрес: {SITE.address}</li>
        <li>Телефон: <a href={SITE.phoneHref}>{SITE.phoneDisplay}</a></li>
        {OPERATOR.email && <li>Электронная почта: <a href={`mailto:${OPERATOR.email}`}>{OPERATOR.email}</a></li>}
        <li>Сайт: {SITE.domain}</li>
      </ul>
    </>
  );
}

export const DocLinks = () => (
  <p>
    См. также: <Link href="/privacy/">Политика обработки персональных данных</Link>,{' '}
    <Link href="/soglasie-na-obrabotku-personalnyh-dannyh/">Согласие на обработку персональных данных</Link>,{' '}
    <Link href="/cookies/">Правила cookie</Link>.
  </p>
);
