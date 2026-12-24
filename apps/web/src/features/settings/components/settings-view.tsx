'use client';

import { PageHeader } from '@/components/layouts/dashboard-shell';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/input';
import { Badge, ErrorState, Skeleton } from '@/components/ui/misc';
import { Switch } from '@/components/ui/switch';
import { usePlatformConfig } from '@/features/platform/hooks/use-platform-config';
import { useSaveSettings, useSettings } from '@/features/settings/hooks/use-settings';
import type { Types } from '@/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { settingsSchema, type SettingsInput } from '@repo/shared';
import { Controller, useForm, type FieldPath } from 'react-hook-form';

type NumberSetting = Exclude<FieldPath<SettingsInput>, 'bookingsPaused'>;

const FIELDS: { name: NumberSetting; label: string; hint: string }[] = [
  { name: 'feePercent', label: 'Booking fee (%)', hint: 'Added to every ticket order' },
  { name: 'taxPercent', label: 'Tax (%)', hint: 'Added after any discount' },
  {
    name: 'freeCancelHours',
    label: 'Full refund until (hours before)',
    hint: 'All the money goes back'
  },
  {
    name: 'partialCancelHours',
    label: 'Part refund until (hours before)',
    hint: 'After this, no refund'
  },
  { name: 'partialRefundPercent', label: 'Part refund (%)', hint: 'Share that goes back' }
];

function SettingsForm({ settings }: { settings: Types.Settings }) {
  const save = useSaveSettings();
  const form = useForm<SettingsInput>({
    resolver: zodResolver(settingsSchema),
    defaultValues: settings
  });
  const { errors, isDirty } = form.formState;
  return (
    <form
      noValidate
      className="space-y-8"
      onSubmit={form.handleSubmit((values) =>
        save.mutate(values, { onSuccess: () => form.reset(values) })
      )}
    >
      <Controller
        control={form.control}
        name="bookingsPaused"
        render={({ field }) => (
          <label className="bg-warn-soft flex items-start gap-4 rounded-lg p-5">
            <Switch checked={field.value} onCheckedChange={field.onChange} className="mt-0.5" />
            <span>
              <span className="block font-semibold">Pause all bookings</span>
              <span className="text-ink-soft block">
                People can still look at films and open their tickets, but nobody can book or pay.
              </span>
            </span>
          </label>
        )}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        {FIELDS.map(({ name, label, hint }) => (
          <Field key={name} label={label} htmlFor={name} hint={hint} error={errors[name]?.message}>
            <Input
              id={name}
              type="number"
              min={0}
              aria-invalid={Boolean(errors[name])}
              {...form.register(name, { valueAsNumber: true })}
            />
          </Field>
        ))}
      </div>
      <Button type="submit" disabled={!isDirty || save.isPending}>
        {save.isPending ? 'Saving…' : 'Save settings'}
      </Button>
    </form>
  );
}

const PAYMENT_STATUS: Record<Types.PlatformConfig['payments'], { ready: boolean; text: string }> = {
  stripe: {
    ready: true,
    text: 'Customers pay by card through Stripe. Each cinema connects its own account under Stripe payouts.'
  },
  demo: {
    ready: false,
    text: 'Demo payments are on. No money moves. Add STRIPE_SECRET_KEY to take real cards.'
  },
  off: { ready: false, text: 'Nobody can pay. Add STRIPE_SECRET_KEY.' }
};

function Connections({ config }: { config: Types.PlatformConfig }) {
  const rows = [
    { name: 'Stripe', ...PAYMENT_STATUS[config.payments] },
    {
      name: 'Google login',
      ready: config.googleEnabled,
      text: config.googleEnabled
        ? 'The Google button shows on the sign in page.'
        : 'The Google button is hidden. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.'
    },
    {
      name: 'Email',
      ready: config.emailConnected,
      text: config.emailConnected
        ? 'Tickets are sent to customers.'
        : 'Emails are saved on this computer, not sent. Add SMTP_USER, SMTP_PASS and MAIL_FROM.'
    }
  ];
  return (
    <section>
      <h2 className="text-lg font-semibold">Connections</h2>
      <p className="text-ink-soft mt-1">These are set in apps/api/.env.</p>
      <ul className="divide-rule border-rule mt-4 divide-y border-y">
        {rows.map((row) => (
          <li key={row.name} className="py-4">
            <p className="flex items-center justify-between gap-3 font-semibold">
              {row.name}
              {row.ready ? (
                <Badge tone="good">Connected</Badge>
              ) : (
                <Badge tone="warn">Not connected</Badge>
              )}
            </p>
            <p className="text-ink-soft mt-1">{row.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function SettingsView() {
  const { data: settings, error, refetch } = useSettings();
  const { data: config } = usePlatformConfig();
  return (
    <>
      <PageHeader title="Settings" description="These apply to every cinema." />
      {error ? <ErrorState message={error.message} onRetry={() => void refetch()} /> : null}
      <div className="grid gap-x-14 gap-y-12 xl:grid-cols-[minmax(0,1fr)_24rem]">
        {settings ? <SettingsForm settings={settings} /> : <Skeleton className="h-96" aria-busy />}
        {config ? <Connections config={config} /> : null}
      </div>
    </>
  );
}
