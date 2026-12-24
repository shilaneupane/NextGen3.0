'use client';

import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/input';
import { GoogleButton } from '@/features/auth/components/google-button';
import { safeNext, showDemoLogins } from '@/features/auth/lib';
import { invalidateMe } from '@/features/users/hooks/use-me';
import { authClient } from '@/lib/auth-client';
import { getQueryClient } from '@/lib/query-client';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, type LoginInput } from '@repo/shared';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';

const GOOGLE_ERRORS: Record<string, string> = {
  account_not_linked: 'This email already has a password. Sign in with your email and password.',
  access_denied: 'You closed the Google window before finishing.'
};

const DEMO_LOGINS = [
  { label: 'Customer', email: 'aarav@nextgencinema.app' },
  { label: 'Cinema admin', email: 'admin.bharatpur@nextgencinema.app' }
];

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get('next'));
  const googleError = params.get('error');
  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' }
  });
  const { errors, isSubmitting } = form.formState;

  const submit = form.handleSubmit(async (values) => {
    const { error } = await authClient.signIn.email(values);
    if (error) {
      form.setError('root', {
        message:
          error.status === 401
            ? 'That email and password do not match.'
            : (error.message ?? 'Sign-in did not work. Try again.')
      });
      return;
    }
    getQueryClient().clear();
    await invalidateMe();
    router.push(next);
  });

  return (
    <div>
      <h1 className="heading title-lg">Sign in</h1>
      <div className="mt-8">
        {googleError ? (
          <p role="alert" className="bg-warn-soft text-warn mb-5 rounded-md px-4 py-3">
            {GOOGLE_ERRORS[googleError] ?? 'Google sign-in did not finish. Try again.'}
          </p>
        ) : null}
        <GoogleButton next={next} />
        <form className="space-y-5" noValidate onSubmit={submit}>
          <Field label="Email" htmlFor="email" error={errors.email?.message}>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              aria-invalid={Boolean(errors.email)}
              {...form.register('email')}
            />
          </Field>
          <Field label="Password" htmlFor="password" error={errors.password?.message}>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              aria-invalid={Boolean(errors.password)}
              {...form.register('password')}
            />
          </Field>
          {errors.root ? (
            <p role="alert" className="bg-red-soft text-red-deep rounded-md px-4 py-3">
              {errors.root.message}
            </p>
          ) : null}
          <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? 'Signing in…' : 'Sign in'}
          </Button>
        </form>
      </div>
      <p className="text-ink-soft mt-6">
        New here?{' '}
        <Link
          href={`/signup?next=${encodeURIComponent(next)}`}
          className="text-ink font-semibold underline underline-offset-4"
        >
          Create an account
        </Link>
      </p>
      {showDemoLogins ? (
        <div className="border-rule text-ink-soft mt-10 border-t pt-5">
          <p>
            Sample accounts, password <span className="text-ink font-semibold">Cinema@2026</span>
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {DEMO_LOGINS.map((login) => (
              <Button
                key={login.email}
                variant="outline"
                size="sm"
                onClick={() => form.reset({ email: login.email, password: 'Cinema@2026' })}
              >
                Fill in {login.label.toLowerCase()}
              </Button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
