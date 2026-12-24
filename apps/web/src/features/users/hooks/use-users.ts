import { apiClient } from '@/lib/api-client';
import { entityQuery } from '@/lib/query-entity';
import { parseApiResponse, toastError, type FetchOptions } from '@/lib/utils';
import type { Types } from '@/types';
import type { CreateAdminInput, UserAccessInput, UserRole } from '@repo/shared';
import { keepPreviousData, useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';

export type UserFilters = { q?: string; role?: UserRole; page: number };

export const fetchUsers = async (
  { signal }: FetchOptions,
  { page, ...filters }: UserFilters
): Promise<Types.UsersPage> =>
  parseApiResponse(
    await apiClient.api.users.$get(
      { query: { ...filters, page: String(page) } },
      { init: { signal } }
    )
  );

const query = entityQuery('users', fetchUsers);

export const usersKey = query.key;
export const useUsers = (filters: UserFilters) =>
  query.useEntity([filters], { placeholderData: keepPreviousData });
export const getUsersState = query.getState;
export const updateUsersState = query.updateState;
export const prefetchUsers = query.prefetch;
export const invalidateUsers = query.invalidate;

export const useCreateAdmin = () =>
  useMutation({
    mutationFn: async (json: CreateAdminInput) =>
      (await parseApiResponse(await apiClient.api.users.admins.$post({ json }))).user,
    onSuccess: async (user) => {
      await invalidateUsers();
      toast.success(`${user.name} can now sign in as an admin`);
    },
    onError: toastError
  });

export const useUpdateAccess = () =>
  useMutation({
    mutationFn: async ({ id, input }: { id: string; input: UserAccessInput }) =>
      (
        await parseApiResponse(
          await apiClient.api.users[':id'].access.$patch({ param: { id }, json: input })
        )
      ).user,
    onSuccess: async (user) => {
      await invalidateUsers();
      toast.success(`Access changed for ${user.name}`);
    },
    onError: toastError
  });

export const useSuspendUser = () =>
  useMutation({
    mutationFn: async ({ id, banned }: { id: string; banned: boolean }) =>
      (
        await parseApiResponse(
          await apiClient.api.users[':id'].ban.$patch({ param: { id }, json: { banned } })
        )
      ).user,
    onSuccess: async (user) => {
      await invalidateUsers();
      toast.success(user.banned ? `${user.name} is suspended` : `${user.name} can sign in again`);
    },
    onError: toastError
  });
