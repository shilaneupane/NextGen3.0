import { toDate, type PromoInput } from '@repo/shared';
import { HTTPException } from 'hono/http-exception';
import * as repository from './promos.repository';

export const resolvePromo = async (input: string | undefined) => {
  const code = input?.trim().toUpperCase();
  if (!code) return { promo: null, error: null };
  const promo = await repository.findByCode(code);
  if (!promo?.active) return { promo: null, error: `${code} is not a valid code` };
  if (promo.expiresAt && toDate(promo.expiresAt).getTime() < Date.now()) {
    return { promo: null, error: `${code} has expired` };
  }
  if (promo.maxRedemptions !== null && promo.redemptions >= promo.maxRedemptions) {
    return { promo: null, error: `${code} has been used up` };
  }
  return { promo, error: null };
};

export const createPromo = async (input: PromoInput) => {
  const promo = await repository.insert(input);
  if (!promo) throw new HTTPException(400, { message: `${input.code} already exists` });
  return promo;
};

export const togglePromo = async (id: string, active: boolean) => {
  const promo = await repository.setActive(id, active);
  if (!promo) throw new HTTPException(404, { message: 'Code not found' });
  return promo;
};

export const deletePromo = async (id: string) => {
  if (!(await repository.remove(id))) throw new HTTPException(404, { message: 'Code not found' });
};
