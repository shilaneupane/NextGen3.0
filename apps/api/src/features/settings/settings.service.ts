import type { SettingsInput } from '@repo/shared';
import { HTTPException } from 'hono/http-exception';
import * as repository from './settings.repository';
import type { SettingsSchema } from './settings.types';

type Row = NonNullable<Awaited<ReturnType<typeof repository.find>>>;

const toResponse = (row: Row): SettingsSchema => ({
  feePercent: row.feePercent,
  taxPercent: row.taxPercent,
  freeCancelHours: row.freeCancelHours,
  partialCancelHours: row.partialCancelHours,
  partialRefundPercent: row.partialRefundPercent,
  bookingsPaused: row.bookingsPaused
});

export const getSettings = async () => {
  const row = (await repository.find()) ?? (await repository.save({}));
  if (!row) throw new HTTPException(500, { message: 'Settings are missing' });
  return toResponse(row);
};

export const updateSettings = async (input: SettingsInput) => {
  const row = await repository.save(input);
  if (!row) throw new HTTPException(500, { message: 'Settings were not saved' });
  return toResponse(row);
};
