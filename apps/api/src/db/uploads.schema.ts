import { customType, pgTable, text, timestamp } from 'drizzle-orm/pg-core';

const bytea = customType<{ data: Buffer }>({ dataType: () => 'bytea' });

/** Pictures added by staff. They live here so every computer and the live site can show them. */
export const uploads = pgTable('uploads', {
  name: text().primaryKey(),
  contentType: text().notNull(),
  data: bytea().notNull(),
  createdAt: timestamp({ withTimezone: true, mode: 'string' }).notNull().defaultNow()
});
