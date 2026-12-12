import type { ReactNode } from 'react';
import Breadcrumbs, { type Crumb } from './Breadcrumbs';

export default function PageHeader({ crumbs, title, intro, children }: { crumbs: Crumb[]; title: string; intro?: ReactNode; children?: ReactNode }) {
  return (
    <>
      <Breadcrumbs items={crumbs} />
      <div className="wrap pt-4 pb-8 sm:pb-10">
        <h1 className="max-w-[820px] text-[30px] leading-[1.1] font-bold sm:text-[40px]">{title}</h1>
        {intro && <div className="lead-text mt-3 max-w-[720px]">{intro}</div>}
        {children}
      </div>
    </>
  );
}
