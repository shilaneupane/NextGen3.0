import * as cinemasRepository from '@/features/cinemas/cinemas.repository';
import { auth, type AuthUser } from '@/lib/auth';
import { toRole } from '@/lib/utils';
import type { CreateAdminInput, UserAccessInput } from '@repo/shared';
import { HTTPException } from 'hono/http-exception';
import * as repository from './users.repository';

const assertCinema = async (cinemaId: string) => {
  if (!(await cinemasRepository.findById(cinemaId))) {
    throw new HTTPException(404, { message: 'Cinema not found' });
  }
};

/** A super admin account can only be changed on the server, so nobody can lock the owner out. */
const loadEditable = async (actor: AuthUser, id: string) => {
  const target = await repository.findById(id);
  if (!target) throw new HTTPException(404, { message: 'User not found' });
  if (target.id === actor.id || toRole(target.role) === 'superadmin') {
    throw new HTTPException(403, { message: 'The super admin account cannot be changed here' });
  }
  return target;
};

const finish = (row: Awaited<ReturnType<typeof repository.update>>) => {
  if (!row) throw new HTTPException(500, { message: 'The account was not saved' });
  return repository.toUserResponse(row);
};

export const createAdmin = async ({ cinemaId, ...account }: CreateAdminInput) => {
  await assertCinema(cinemaId);
  if (await repository.findByEmail(account.email)) {
    throw new HTTPException(400, {
      message: 'This email already has an account. Change its access instead'
    });
  }
  const { user } = await auth.api.signUpEmail({ body: account });
  await repository.endSessions(user.id);
  return finish(await repository.update(user.id, { role: 'admin', cinemaId }));
};

export const updateAccess = async (actor: AuthUser, id: string, input: UserAccessInput) => {
  await loadEditable(actor, id);
  if (input.role === 'superadmin') {
    throw new HTTPException(403, { message: 'There is one super admin, set on the server' });
  }
  if (input.role === 'admin') {
    if (!input.cinemaId)
      throw new HTTPException(400, { message: 'Choose the cinema this admin runs' });
    await assertCinema(input.cinemaId);
  }
  return finish(
    await repository.update(id, {
      role: input.role,
      cinemaId: input.role === 'admin' ? input.cinemaId : null
    })
  );
};

export const updateBan = async (actor: AuthUser, id: string, banned: boolean) => {
  await loadEditable(actor, id);
  const updated = await repository.update(id, { banned });
  if (banned) await repository.endSessions(id);
  return finish(updated);
};
