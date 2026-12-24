import { env } from '@/config/env.config';
import { logger } from '@/lib/logger';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema';

/** `pg` sends a query and its values in one trip, which matters when the database is far away. */
const pool = new Pool({
  connectionString: env.DATABASE_URL.replace('sslmode=require', 'sslmode=verify-full'),
  max: 10,
  idleTimeoutMillis: env.onVercel ? 10_000 : 300_000
});
pool.on('error', (error) => logger.warn({ error }, 'A resting database connection closed'));

export const db = drizzle(pool, { schema, casing: 'snake_case' });
export type Database = typeof db;
export type Transaction = Parameters<Parameters<Database['transaction']>[0]>[0];
export const closeDatabase = () => pool.end();
export { schema };
