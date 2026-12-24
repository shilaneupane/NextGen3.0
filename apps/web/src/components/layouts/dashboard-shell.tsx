'use client';

import { Logo } from '@/components/brand/logo';
import { PageTransition } from '@/components/layouts/page-transition';
import { UserMenu } from '@/components/layouts/user-menu';
import { useMe } from '@/features/users/hooks/use-me';
import { cn } from '@/lib/utils';
import { Menu as MenuIcon, type LucideIcon } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { Drawer } from 'vaul';

export type ShellLink = { href: string; label: string; icon: LucideIcon; exact?: boolean };

function NavList({ links, onNavigate }: { links: ShellLink[]; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <ul className="space-y-0.5">
      {links.map(({ href, label, icon: Icon, exact }) => {
        const active = exact ? pathname === href : pathname.startsWith(href);
        return (
          <li key={href}>
            <Link
              href={href}
              onClick={onNavigate}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'text-ink-soft hover:bg-ink/6 hover:text-ink flex items-center gap-3 rounded-md px-3 py-2.5 font-medium transition-colors',
                active && 'bg-ink hover:bg-ink text-white hover:text-white'
              )}
            >
              <Icon className="size-4.5" /> {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function DashboardShell({
  title,
  links,
  children
}: {
  title: string;
  links: ShellLink[];
  children: ReactNode;
}) {
  const { data: me } = useMe();
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[232px_1fr]">
      <aside className="border-rule bg-mist hidden border-r lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:overflow-y-auto">
        <div className="flex h-18 shrink-0 items-center px-6">
          <Logo />
        </div>
        <nav aria-label="Staff" className="px-3 pt-3 pb-6">
          <NavList links={links} />
        </nav>
        <Link
          href="/"
          className="border-rule text-ink-soft hover:text-ink mt-auto border-t px-6 py-4"
        >
          Back to the website
        </Link>
      </aside>
      <div className="min-w-0">
        <header className="border-rule bg-paper sticky top-0 z-30 flex h-16 items-center gap-3 border-b px-5 md:px-8">
          <Drawer.Root open={open} onOpenChange={setOpen} direction="left">
            <Drawer.Trigger
              aria-label="Open the menu"
              className="hover:bg-ink/6 -ml-2 flex size-11 items-center justify-center rounded-md lg:hidden"
            >
              <MenuIcon className="size-5" />
            </Drawer.Trigger>
            <Drawer.Portal>
              <Drawer.Overlay className="bg-night/60 fixed inset-0 z-50" />
              <Drawer.Content className="bg-mist fixed inset-y-0 left-0 z-50 w-72 overflow-y-auto p-4 outline-none">
                <Drawer.Title className="sr-only">Staff menu</Drawer.Title>
                <Drawer.Description className="sr-only">
                  Pages for running the cinema
                </Drawer.Description>
                <div className="px-2 pt-1 pb-5">
                  <Logo />
                </div>
                <NavList links={links} onNavigate={() => setOpen(false)} />
                <Link href="/" className="border-rule text-ink-soft mt-4 block border-t px-3 pt-4">
                  Back to the website
                </Link>
              </Drawer.Content>
            </Drawer.Portal>
          </Drawer.Root>
          <p className="truncate font-semibold">{title}</p>
          <div className="ml-auto">{me ? <UserMenu user={me} /> : null}</div>
        </header>
        <main id="main" className="px-5 py-8 md:px-8">
          <PageTransition>{children}</PageTransition>
        </main>
      </div>
    </div>
  );
}

export function PageHeader({
  title,
  description,
  actions
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="heading title-md">{title}</h1>
        {description ? <p className="text-ink-soft mt-2 max-w-2xl">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}
