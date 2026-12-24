import 'dotenv/config';
import { z } from 'zod';

const optional = z
  .string()
  .optional()
  .transform((v) => (v && v.trim().length > 0 ? v.trim() : undefined));

const DEV_SECRET = 'dev-only-secret-change-me-in-production-please';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(8700),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info'),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  API_URL: z.string().default('http://localhost:8700'),
  FRONTEND_URL: z.string().default('http://localhost:3700'),
  FRONTEND_URLS: z
    .string()
    .default('http://localhost:3700')
    .transform((v) =>
      v
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    ),
  BETTER_AUTH_SECRET: z.string().default(DEV_SECRET),
  GOOGLE_CLIENT_ID: optional,
  GOOGLE_CLIENT_SECRET: optional,
  SMTP_HOST: optional,
  SMTP_PORT: z.coerce.number().default(587),
  SMTP_USER: optional,
  SMTP_PASS: optional,
  MAIL_FROM: optional,
  RESEND_API_KEY: optional,
  STRIPE_SECRET_KEY: optional.refine((key) => !key || /^(sk|rk)_test_/.test(key), {
    message: 'Only Stripe test keys are allowed (sk_test_ or rk_test_)'
  }),
  STRIPE_WEBHOOK_SECRET: optional,
  STRIPE_ACCOUNT_WEBHOOK_SECRET: optional,
  STRIPE_SELLER_COUNTRY: z.string().length(2).default('US'),
  STRIPE_RETURN_ORIGIN: optional,
  ALLOW_DEMO_PAYMENTS: optional.pipe(z.enum(['true', 'false']).optional()),
  R2_ACCOUNT_ID: optional,
  R2_ACCESS_KEY_ID: optional,
  R2_SECRET_ACCESS_KEY: optional,
  R2_BUCKET: optional,
  R2_PUBLIC_URL: optional,
  BLOB_READ_WRITE_TOKEN: optional,
  VERCEL: optional,
  SEED_PASSWORD: optional,
  SUPERADMIN_EMAIL: optional,
  SUPERADMIN_PASSWORD: optional,
  SUPERADMIN_NAME: z.string().default('Super Admin')
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error('Invalid environment configuration', z.treeifyError(parsed.error));
  throw new Error('Invalid environment configuration');
}

const raw = parsed.data;
const isProduction = raw.NODE_ENV === 'production';
if (isProduction && raw.BETTER_AUTH_SECRET === DEV_SECRET) {
  throw new Error('BETTER_AUTH_SECRET is required in production');
}

const mailProvider = (): 'smtp' | 'resend' | 'outbox' => {
  if (raw.SMTP_HOST && raw.SMTP_USER && raw.SMTP_PASS && raw.MAIL_FROM) return 'smtp';
  if (raw.RESEND_API_KEY && raw.MAIL_FROM) return 'resend';
  return 'outbox';
};

export const env = {
  ...raw,
  isProduction,
  demoPaymentsEnabled: raw.ALLOW_DEMO_PAYMENTS ? raw.ALLOW_DEMO_PAYMENTS === 'true' : !isProduction,
  onVercel: Boolean(raw.VERCEL),
  stripeEnabled: Boolean(raw.STRIPE_SECRET_KEY),
  googleEnabled: Boolean(raw.GOOGLE_CLIENT_ID && raw.GOOGLE_CLIENT_SECRET),
  mailProvider: mailProvider(),
  r2Enabled: Boolean(
    raw.R2_ACCOUNT_ID && raw.R2_ACCESS_KEY_ID && raw.R2_SECRET_ACCESS_KEY && raw.R2_BUCKET
  )
};
