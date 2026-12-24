import { Intro } from '@/components/brand/intro';
import { GlobalDialogs } from '@/components/global-dialogs';
import { RouteProgress } from '@/components/layouts/route-progress';
import { QueryProvider } from '@/providers/query-provider';
import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Toaster } from 'sonner';
import { inter, interExt } from './fonts';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'NextGen Cinema: films, seats and snacks', template: '%s · NextGen Cinema' },
  description:
    'See what is on in Bharatpur and Kathmandu, choose your seats, order snacks and get your ticket by email.',
  metadataBase: new URL(process.env.NEXT_PUBLIC_FRONTEND_URL ?? 'http://localhost:3700')
};

export const viewport: Viewport = { themeColor: '#111214' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${interExt.variable}`}>
      <body className="min-h-dvh">
        <Intro />
        <QueryProvider>
          <RouteProgress />
          {children}
          <GlobalDialogs />
          <Toaster
            position="top-right"
            offset={{ top: 80, right: 24 }}
            toastOptions={{
              classNames: {
                toast: '!bg-ink !text-white !border-white/15 !rounded-md !font-sans !text-sm',
                description: '!text-white/75',
                actionButton: '!bg-gold !text-ink'
              }
            }}
          />
        </QueryProvider>
      </body>
    </html>
  );
}
