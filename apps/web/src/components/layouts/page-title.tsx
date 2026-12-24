import type { ReactNode } from 'react';

/** The plain heading every public page opens with. */
export function PageTitle({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="container-page flex flex-wrap items-end justify-between gap-x-10 gap-y-4 pt-8 md:pt-10">
      <h1 className="heading title-xl">{title}</h1>
      {children}
    </div>
  );
}
