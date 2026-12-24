'use client';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Field, Input, NativeSelect } from '@/components/ui/input';
import { useCinemas } from '@/features/cinemas/hooks/use-cinemas';
import { useCreateAdmin, useUpdateAccess } from '@/features/users/hooks/use-users';
import { ROLE_LABELS } from '@/lib/constants';
import { dialogHandlers } from '@/lib/dialog-handlers';
import type { Types } from '@/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { createAdminSchema, USER_ROLES, type CreateAdminInput, type UserRole } from '@repo/shared';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

function AdminForm() {
  const { data: cinemas = [] } = useCinemas('manage');
  const create = useCreateAdmin();
  const form = useForm<CreateAdminInput>({
    resolver: zodResolver(createAdminSchema),
    defaultValues: { name: '', email: '', password: '', cinemaId: '' }
  });
  const { errors } = form.formState;
  return (
    <DialogContent>
      <DialogTitle>Add an admin</DialogTitle>
      <DialogDescription>
        They can run one cinema: showtimes, screens, bookings and the door.
      </DialogDescription>
      <form
        noValidate
        className="mt-6 space-y-5"
        onSubmit={form.handleSubmit((values) =>
          create.mutate(values, { onSuccess: () => dialogHandlers.adminEditor.close() })
        )}
      >
        <Field label="Name" htmlFor="admin-name" error={errors.name?.message}>
          <Input
            id="admin-name"
            autoComplete="off"
            aria-invalid={Boolean(errors.name)}
            {...form.register('name')}
          />
        </Field>
        <Field label="Email" htmlFor="admin-email" error={errors.email?.message}>
          <Input
            id="admin-email"
            type="email"
            autoComplete="off"
            aria-invalid={Boolean(errors.email)}
            {...form.register('email')}
          />
        </Field>
        <Field
          label="First password"
          htmlFor="admin-password"
          error={errors.password?.message}
          hint="At least 8 characters"
        >
          <Input
            id="admin-password"
            type="password"
            autoComplete="new-password"
            aria-invalid={Boolean(errors.password)}
            {...form.register('password')}
          />
        </Field>
        <Field label="Cinema" htmlFor="admin-cinema" error={errors.cinemaId?.message}>
          <NativeSelect
            id="admin-cinema"
            aria-invalid={Boolean(errors.cinemaId)}
            {...form.register('cinemaId')}
          >
            <option value="">Choose a cinema</option>
            {cinemas.map((cinema) => (
              <option key={cinema.id} value={cinema.id}>
                {cinema.name}
              </option>
            ))}
          </NativeSelect>
        </Field>
        <Button type="submit" className="w-full" disabled={create.isPending}>
          {create.isPending ? 'Adding…' : 'Add admin'}
        </Button>
      </form>
    </DialogContent>
  );
}

const ROLE_NOTES: Record<UserRole, string> = {
  user: 'Books tickets like everyone else.',
  admin: 'Runs one cinema.',
  superadmin: 'Runs every cinema, all people, codes and settings.'
};

function AccessForm({ user }: { user: Types.ManagedUser }) {
  const { data: cinemas = [] } = useCinemas('manage');
  const update = useUpdateAccess();
  const [role, setRole] = useState<UserRole>(user.role);
  const [cinemaId, setCinemaId] = useState(user.cinemaId ?? '');
  const needsCinema = role === 'admin';
  return (
    <DialogContent>
      <DialogTitle>Change access</DialogTitle>
      <DialogDescription>
        {user.name}, {user.email}
      </DialogDescription>
      <form
        className="mt-6 space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          update.mutate(
            { id: user.id, input: { role, cinemaId: needsCinema ? cinemaId : null } },
            { onSuccess: () => dialogHandlers.accessEditor.close() }
          );
        }}
      >
        <Field label="Role" htmlFor="access-role" hint={ROLE_NOTES[role]}>
          <NativeSelect
            id="access-role"
            value={role}
            onChange={(e) => setRole(USER_ROLES.find((r) => r === e.target.value) ?? user.role)}
          >
            {USER_ROLES.map((r) => (
              <option key={r} value={r}>
                {ROLE_LABELS[r]}
              </option>
            ))}
          </NativeSelect>
        </Field>
        {needsCinema ? (
          <Field label="Cinema" htmlFor="access-cinema">
            <NativeSelect
              id="access-cinema"
              value={cinemaId}
              onChange={(e) => setCinemaId(e.target.value)}
            >
              <option value="">Choose a cinema</option>
              {cinemas.map((cinema) => (
                <option key={cinema.id} value={cinema.id}>
                  {cinema.name}
                </option>
              ))}
            </NativeSelect>
          </Field>
        ) : null}
        <Button
          type="submit"
          className="w-full"
          disabled={update.isPending || (needsCinema && !cinemaId)}
        >
          Save access
        </Button>
      </form>
    </DialogContent>
  );
}

export function PeopleDialogs() {
  return (
    <>
      <Dialog handle={dialogHandlers.adminEditor}>
        <AdminForm />
      </Dialog>
      <Dialog handle={dialogHandlers.accessEditor}>
        {({ payload }) => (payload ? <AccessForm user={payload as Types.ManagedUser} /> : null)}
      </Dialog>
    </>
  );
}
