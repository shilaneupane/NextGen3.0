import { createId } from '@paralleldrive/cuid2';
import { index, integer, pgTable, text } from 'drizzle-orm/pg-core';
import { bookings } from './bookings.schema';
import { payments } from './payments.schema';
import { snacks } from './snacks.schema';

export const bookingSnacks = pgTable(
  'booking_snacks',
  {
    id: text().primaryKey().$defaultFn(createId),
    bookingId: text()
      .notNull()
      .references(() => bookings.id, { onDelete: 'cascade' }),
    paymentId: text()
      .notNull()
      .references(() => payments.id, { onDelete: 'cascade' }),
    snackId: text().references(() => snacks.id, { onDelete: 'set null' }),
    name: text().notNull(),
    size: text().notNull(),
    flavour: text().notNull().default(''),
    qty: integer().notNull(),
    unitPriceCents: integer().notNull()
  },
  (t) => [index().on(t.bookingId), index().on(t.paymentId)]
);
