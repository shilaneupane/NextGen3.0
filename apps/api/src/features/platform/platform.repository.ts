import { env } from '@/config/env.config';

export const integrations = () => ({
  googleEnabled: env.googleEnabled,
  payments: env.stripeEnabled
    ? ('stripe' as const)
    : env.demoPaymentsEnabled
      ? ('demo' as const)
      : ('off' as const),
  emailConnected: env.mailProvider !== 'outbox'
});
