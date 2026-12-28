import { createId } from '@paralleldrive/cuid2';
import { SNACK_CATEGORIES } from '@repo/shared';
import { boolean, integer, jsonb, pgTable, text } from 'drizzle-orm/pg-core';
import { imageUrl } from './image-url';

export type SnackSize = { label: string; deltaCents: number };

export const snacks = pgTable('snacks', {
  id: text().primaryKey().$defaultFn(createId),
  name: text().notNull(),
  category: text({ enum: SNACK_CATEGORIES }).notNull(),
  description: text().notNull().default(''),
  basePriceCents: integer().notNull(),
  sizes: jsonb().$type<SnackSize[]>().notNull(),
  flavours: text().array().notNull(),
  imageUrl: imageUrl().notNull().default(''),
  available: boolean().notNull().default(true),
  position: integer().notNull().default(0)
});
