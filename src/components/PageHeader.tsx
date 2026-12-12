import type { ReactNode } from 'react';
import { T } from '@/lib/typo';
import Breadcrumbs, { type Crumb } from './Breadcrumbs';

export default function PageHeader({ crumbs, title, intro, children }: { crumbs: Crumb[]; title: string; intro?: ReactNode; children?: ReactNode }) {
  return (
    <>
      <Breadcrumbs items={crumbs} />
      <div className="wrap pt-6 pb-10 md:pt-8 md:pb-14">
        <h1 className="t-h1 max-w-[14em]"><T>{title}</T></h1>
        {intro && <div className="t-lead mt-4 max-w-[36em]">{intro}</div>}
        {children}
      </div>
    </>
  );
}
