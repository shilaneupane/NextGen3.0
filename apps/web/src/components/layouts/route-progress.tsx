'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

const opensPage = (event: MouseEvent, pathname: string) => {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
    return false;
  }
  const link = event.target instanceof Element ? event.target.closest('a') : null;
  if (!link?.href || link.target === '_blank' || link.hasAttribute('download')) return false;
  const url = new URL(link.href);
  return url.origin === window.location.origin && url.pathname !== pathname;
};

function ProgressBar({ pathname }: { pathname: string }) {
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (opensPage(event, pathname)) setLoading(true);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [pathname]);
  if (!loading) return null;
  return (
    <div role="progressbar" aria-label="Loading page" className="fixed inset-x-0 top-0 z-[90] h-1">
      <div className="animate-progress bg-red h-full origin-left" />
    </div>
  );
}

/** A thin bar across the top from the click on a link until the new page is there. */
export function RouteProgress() {
  const pathname = usePathname();
  return <ProgressBar key={pathname} pathname={pathname} />;
}
