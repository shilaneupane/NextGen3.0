'use client';

import { DashboardShell, type ShellLink } from '@/components/layouts/dashboard-shell';
import { AdminDialogs } from '@/features/admin/components/admin-dialogs';
import { useCinemas } from '@/features/cinemas/hooks/use-cinemas';
import { useMe } from '@/features/users/hooks/use-me';
import {
  Building2,
  CalendarClock,
  ChartColumn,
  Clapperboard,
  Landmark,
  Popcorn,
  Receipt,
  ScanLine,
  Settings2,
  Sofa,
  TicketPercent,
  Users
} from 'lucide-react';
import type { ReactNode } from 'react';

const CINEMA_LINKS: ShellLink[] = [
  { href: '/admin', label: 'Sales', icon: ChartColumn, exact: true },
  { href: '/admin/showtimes', label: 'Showtimes', icon: CalendarClock },
  { href: '/admin/door', label: 'Door check', icon: ScanLine },
  { href: '/admin/bookings', label: 'Bookings', icon: Receipt },
  { href: '/admin/payouts', label: 'Stripe payouts', icon: Landmark },
  { href: '/admin/movies', label: 'Films', icon: Clapperboard },
  { href: '/admin/screens', label: 'Screens and seats', icon: Sofa },
  { href: '/admin/snacks', label: 'Snacks', icon: Popcorn }
];

const SUPER_LINKS: ShellLink[] = [
  { href: '/admin/cinemas', label: 'Cinemas', icon: Building2 },
  { href: '/admin/people', label: 'People', icon: Users },
  { href: '/admin/promos', label: 'Promo codes', icon: TicketPercent },
  { href: '/admin/settings', label: 'Settings', icon: Settings2 }
];

export function AdminShell({ children }: { children: ReactNode }) {
  const { data: me } = useMe();
  const { data: cinemas } = useCinemas('manage');
  const isSuper = me?.role === 'superadmin';
  return (
    <DashboardShell
      title={isSuper ? 'All cinemas' : (cinemas?.[0]?.name ?? '')}
      links={isSuper ? [...CINEMA_LINKS, ...SUPER_LINKS] : CINEMA_LINKS}
    >
      {children}
      <AdminDialogs />
    </DashboardShell>
  );
}
