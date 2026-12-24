import type { SnackInput, SnackLineInput } from '@repo/shared';
import { HTTPException } from 'hono/http-exception';
import * as repository from './snacks.repository';
import type { MenuSnackSchema } from './snacks.types';

export type PricedSnack = {
  snackId: string;
  name: string;
  size: string;
  flavour: string;
  qty: number;
  unitPriceCents: number;
};

/** Prices always come from the menu in the database, never from the browser. */
export const priceSnacks = async (lines: SnackLineInput[]): Promise<PricedSnack[]> => {
  const menu = await repository.findMany([...new Set(lines.map((l) => l.snackId))]);
  return lines.map((line) => {
    const snack = menu.find((s) => s.id === line.snackId);
    if (!snack?.available) {
      throw new HTTPException(409, {
        message: `${snack?.name ?? 'A snack'} is sold out. Remove it to continue`
      });
    }
    const size = snack.sizes.find((s) => s.label === line.size);
    if (!size) throw new HTTPException(400, { message: `Choose a size for ${snack.name}` });
    if (snack.flavours.length && !snack.flavours.includes(line.flavour)) {
      throw new HTTPException(400, { message: `Choose a flavour for ${snack.name}` });
    }
    return {
      snackId: snack.id,
      name: snack.name,
      size: size.label,
      flavour: snack.flavours.length ? line.flavour : '',
      qty: line.qty,
      unitPriceCents: snack.basePriceCents + size.deltaCents
    };
  });
};

const TRENDING_DAYS = 30;
const TRENDING_COUNT = 3;

export const listMenu = async (): Promise<MenuSnackSchema[]> => {
  const [snacks, trending] = await Promise.all([
    repository.list(),
    repository.bestSellers(TRENDING_DAYS, TRENDING_COUNT)
  ]);
  return snacks.map((snack) => ({ ...snack, trending: trending.includes(snack.id) }));
};

export const createSnack = async (input: SnackInput) => {
  const snack = await repository.insert({ ...input, position: 100 });
  if (!snack) throw new HTTPException(500, { message: 'The snack was not saved' });
  return snack;
};

export const updateSnack = async (id: string, input: SnackInput) => {
  const snack = await repository.update(id, input);
  if (!snack) throw new HTTPException(404, { message: 'Snack not found' });
  return snack;
};

export const deleteSnack = async (id: string) => {
  if (!(await repository.remove(id))) throw new HTTPException(404, { message: 'Snack not found' });
};
