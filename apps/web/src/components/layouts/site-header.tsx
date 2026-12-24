'use client';

import { Logo } from '@/components/brand/logo';
import { UserMenu } from '@/components/layouts/user-menu';
import { ButtonLink } from '@/components/ui/button';
import { useCinemas } from '@/features/cinemas/hooks/use-cinemas';
import { useNotifications } from '@/features/notifications/hooks/use-notifications';
import { useMe } from '@/features/users/hooks/use-me';
import { useMyCinema } from '@/hooks/use-my-cinema';
import { cn } from '@/lib/utils';
import { Bell, Clapperboard, MapPin, Popcorn, Search, Ticket, type LucideIcon } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

const LINKS: { href: string; label: string; icon: LucideIcon }[] = [
  { href: '/movies', label: 'Films', icon: Clapperboard },
  { href: '/cinemas', label: 'Cinemas', icon: MapPin },
  { href: '/snacks', label: 'Food and drinks', icon: Popcorn },
  { href: '/tickets', label: 'My tickets', icon: Ticket }
];

function CinemaSelect({ className }: { className?: string }) {
  const { data: cinemas = [] } = useCinemas();
  const [myCinema, setMyCinema] = useMyCinema();
  return (
    <label className={cn('relative flex items-center', className)}>
      <span className="sr-only">Your cinema</span>
      <MapPin aria-hidden className="text-haze pointer-events-none absolute left-3 size-4" />
      <select
        value={myCinema}
        onChange={(e) => setMyCinema(e.target.value)}
        className="select-chevron-light border-night-rule bg-night-2 hover:border-haze h-10 w-full appearance-none truncate rounded-md border pr-8 pl-9 text-sm font-medium text-white"
      >
        <option value="">All cinemas</option>
        {cinemas.map((cinema) => (
          <option key={cinema.id} value={cinema.slug}>
            {cinema.name}
          </option>
        ))}
      </select>
    </label>
  );
}

function FilmSearch({ className }: { className?: string }) {
  const router = useRouter();
  return (
    <form
      role="search"
      className={cn('relative', className)}
      onSubmit={(e) => {
        e.preventDefault();
        const text = String(new FormData(e.currentTarget).get('q') ?? '').trim();
        router.push(text ? `/movies?q=${encodeURIComponent(text)}` : '/movies');
      }}
    >
      <Search aria-hidden className="text-haze absolute top-1/2 left-3 size-4 -translate-y-1/2" />
      <input
        type="search"
        name="q"
        aria-label="Search for a film"
        placeholder="Search films"
        className="border-night-rule bg-night-2 placeholder:text-haze hover:border-haze h-10 w-full rounded-md border pr-3 pl-9 text-sm text-white"
      />
    </form>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const { data: me, isPending } = useMe();
  const { data: inbox } = useNotifications(Boolean(me));
  const unread = inbox?.unread ?? 0;
  const isActive = (href: string) => pathname.startsWith(href);

  return (
    <>
      <a
        href="#main"
        className="focus:text-ink sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3"
      >
        Skip to the page
      </a>
      <header className="in-the-dark bg-night sticky top-0 z-40 text-white">
        <div className="container-page flex h-16 items-center gap-6">
          <Logo />
          <CinemaSelect className="w-60 max-lg:hidden" />
          <nav aria-label="Main" className="hidden h-full md:block">
            <ul className="flex h-full">
              {LINKS.map(({ href, label }) => (
                <li key={href} className="h-full">
                  <Link
                    href={href}
                    aria-current={isActive(href) ? 'page' : undefined}
                    className="aria-[current]:border-red flex h-full items-center border-b-[3px] border-transparent px-3 pt-[3px] font-medium text-white/85 transition-colors hover:text-white aria-[current]:text-white"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <FilmSearch className="w-48 max-xl:hidden" />
            {me ? (
              <>
                <Link
                  href="/notifications"
                  aria-label={unread ? `Messages, ${unread} new` : 'Messages'}
                  className="relative flex size-11 items-center justify-center rounded-md hover:bg-white/10"
                >
                  <Bell className="size-5" />
                  {unread ? (
                    <span className="bg-red tabular absolute top-1.5 right-1 min-w-4.5 rounded-full px-1 text-center text-xs leading-4.5 font-semibold text-white">
                      {Math.min(unread, 99)}
                    </span>
                  ) : null}
                </Link>
                <UserMenu user={me} />
              </>
            ) : isPending ? null : (
              <ButtonLink href="/login" className="h-10">
                Sign in
              </ButtonLink>
            )}
          </div>
        </div>
        <div className="container-page flex gap-2 pb-3 lg:hidden">
          <CinemaSelect className="min-w-0 flex-1" />
          <FilmSearch className="min-w-0 flex-1" />
        </div>
      </header>
      <nav
        aria-label="Main"
        className="in-the-dark border-night-rule bg-night fixed inset-x-0 bottom-0 z-40 border-t pb-[env(safe-area-inset-bottom)] text-white md:hidden"
      >
        <ul className="grid grid-cols-4">
          {LINKS.map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={isActive(href) ? 'page' : undefined}
                className={cn(
                  'text-haze flex h-15 flex-col items-center justify-center gap-1 border-t-2 border-transparent text-xs font-medium',
                  isActive(href) && 'border-red text-white'
                )}
              >
                <Icon className="size-5" />
                {label === 'Food and drinks' ? 'Food' : label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
