import { SignupForm } from '@/features/auth/components/signup-form';
import type { Metadata } from 'next';
import { Suspense } from 'react';

export const metadata: Metadata = { title: 'Create an account' };

export default function Page() {
  return (
    <Suspense>
      <SignupForm />
    </Suspense>
  );
}
