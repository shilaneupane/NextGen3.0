'use client';

import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/input';
import { GoogleButton } from '@/features/auth/components/google-button';
import { safeNext } from '@/features/auth/lib';
import { invalidateMe } from '@/features/users/hooks/use-me';
import { authClient } from '@/lib/auth-client';
import { getQueryClient } from '@/lib/query-client';
import { zodResolver } from '@hookform/resolvers/zod';
import { signupSchema, type SignupInput } from '@repo/shared';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';

export function SignupForm() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get('next'));
  const form = useForm<SignupInput>({
    resolver: zodResolver(signupSchema),
    defaultValues: { name: '', email: '', password: '' }
  });
  const { errors, isSubmitting } = form.formState;

  const submit = form.handleSubmit(async (values) => {
    const { error } = await authClient.signUp.email(values);
    if (error) {
      form.setError('root', {
        message: error.message ?? 'Your account was not created. Try again.'
      });
      return;
    }
    getQueryClient().clear();
    await invalidateMe();
    router.push(next);
  });

  return (
    <div>
      <h1 className="heading title-lg">Create an account</h1>
      <p className="text-ink-soft mt-3">Your tickets are kept here and sent to your email.</p>
      <div className="mt-8">
        <GoogleButton next={next} />
        <form className="space-y-5" noValidate onSubmit={submit}>
          <Field label="Name" htmlFor="name" error={errors.name?.message}>
            <Input
              id="name"
              autoComplete="name"
              aria-invalid={Boolean(errors.name)}
              {...form.register('name')}
            />
          </Field>
          <Field label="Email" htmlFor="email" error={errors.email?.message}>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              aria-invalid={Boolean(errors.email)}
              {...form.register('email')}
            />
          </Field>
          <Field
            label="Password"
            htmlFor="password"
            error={errors.password?.message}
            hint="At least 8 characters"
          >
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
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
            {isSubmitting ? 'Creating your account…' : 'Create account'}
          </Button>
        </form>
      </div>
      <p className="text-ink-soft mt-6">
        Already have an account?{' '}
        <Link
          href={`/login?next=${encodeURIComponent(next)}`}
          className="text-ink font-semibold underline underline-offset-4"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
