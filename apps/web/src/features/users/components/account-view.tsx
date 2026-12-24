'use client';

import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/input';
import { signOut, useMe, useUpdateProfile } from '@/features/users/hooks/use-me';
import type { Types } from '@/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { fullDate, POINTS_PER_DOLLAR, profileSchema, type ProfileInput } from '@repo/shared';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';

function ProfileForm({ user }: { user: Types.User }) {
  const update = useUpdateProfile();
  const form = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user.name, phone: user.phone }
  });
  const { errors, isDirty } = form.formState;
  return (
    <form
      noValidate
      className="max-w-md space-y-5"
      onSubmit={form.handleSubmit((values) =>
        update.mutate(values, { onSuccess: () => form.reset(values) })
      )}
    >
      <Field label="Name" htmlFor="name" error={errors.name?.message}>
        <Input
          id="name"
          autoComplete="name"
          aria-invalid={Boolean(errors.name)}
          {...form.register('name')}
        />
      </Field>
      <Field label="Email" htmlFor="email" hint="Your tickets are sent here.">
        <Input id="email" value={user.email} readOnly className="bg-mist" />
      </Field>
      <Field label="Phone" htmlFor="phone" error={errors.phone?.message}>
        <Input
          id="phone"
          type="tel"
          autoComplete="tel"
          aria-invalid={Boolean(errors.phone)}
          {...form.register('phone')}
        />
      </Field>
      <Button type="submit" disabled={!isDirty || update.isPending}>
        {update.isPending ? 'Saving…' : 'Save'}
      </Button>
    </form>
  );
}

export function AccountView() {
  const { data: user } = useMe();
  const router = useRouter();
  if (!user) return null;
  return (
    <div className="container-page py-10 md:py-14">
      <h1 className="heading title-xl">{user.name}</h1>
      <p className="text-ink-soft mt-3">With us since {fullDate(user.createdAt)}</p>
      <div className="mt-10 grid gap-x-16 gap-y-12 lg:grid-cols-[1fr_24rem]">
        <ProfileForm user={user} />
        <div className="panel h-fit p-6">
          <p className="heading tabular text-4xl">{user.loyaltyPoints.toLocaleString('en-US')}</p>
          <p className="mt-1 text-lg font-semibold">points</p>
          <p className="mt-3">
            You collect {POINTS_PER_DOLLAR} points for every dollar you spend on tickets and snacks.
          </p>
        </div>
      </div>
      <Button
        variant="outline"
        className="mt-14"
        onClick={async () => {
          await signOut();
          router.push('/');
        }}
      >
        Sign out
      </Button>
    </div>
  );
}
