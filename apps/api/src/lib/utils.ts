import type { AuthUser } from '@/lib/auth';
import { createId } from '@paralleldrive/cuid2';
import { ROLE_RANK, type UserRole } from '@repo/shared';
import { HTTPException } from 'hono/http-exception';
import { randomInt } from 'node:crypto';

export const slugify = (input: string) =>
  input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);

export const uniqueSlug = (input: string) => `${slugify(input)}-${createId().slice(0, 5)}`;

export const toRole = (role: string | null | undefined): UserRole =>
  role === 'admin' || role === 'superadmin' ? role : 'user';

export const hasRole = (user: Pick<AuthUser, 'role'>, minimum: UserRole) =>
  ROLE_RANK[toRole(user.role)] >= ROLE_RANK[minimum];

export const requireUser = (user: AuthUser | null) => {
  if (!user) throw new HTTPException(401, { message: 'Sign in to continue' });
  if (user.banned) throw new HTTPException(403, { message: 'This account is suspended' });
  return user;
};

export const requireRole = (user: AuthUser | null, minimum: UserRole) => {
  const current = requireUser(user);
  if (!hasRole(current, minimum)) {
    throw new HTTPException(403, { message: 'You do not have access to this area' });
  }
  return current;
};

/** The cinema an admin is limited to. `null` means every cinema (super admin). */
export const cinemaScope = (user: AuthUser): string | null => {
  if (hasRole(user, 'superadmin')) return null;
  if (!user.cinemaId) {
    throw new HTTPException(403, { message: 'Ask the super admin to assign you to a cinema' });
  }
  return user.cinemaId;
};

export const assertCinemaAccess = (user: AuthUser, cinemaId: string) => {
  const scope = cinemaScope(user);
  if (scope && scope !== cinemaId) {
    throw new HTTPException(403, { message: 'This belongs to another cinema' });
  }
};

const CODE_ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
const randomCode = (length: number) =>
  Array.from({ length }, () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]).join('');

export const bookingCode = () => `NG-${randomCode(6)}`;
export const paymentNumber = () => `NGP-${randomCode(8)}`;
