import { Config } from 'drizzle-kit';
import { env } from './src/config/env.config';

export default {
  dialect: 'postgresql',
  dbCredentials: { url: env.DATABASE_URL },
  casing: 'snake_case',
  schema: './src/db/*.schema.ts',
  out: './src/db/migrations'
} satisfies Config;
