import { apiClient } from '@/lib/api-client';
import { authClient } from '@/lib/auth-client';
import { getQueryClient } from '@/lib/query-client';
import { entityQuery } from '@/lib/query-entity';
import { parseApiResponse, toastError, type FetchOptions } from '@/lib/utils';
import type { Types } from '@/types';
import type { ProfileInput } from '@repo/shared';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';

export const fetchMe = async ({ signal }: FetchOptions = {}): Promise<Types.User | null> =>
  (await parseApiResponse(await apiClient.api.users.me.$get({}, { init: { signal } }))).user;

const query = entityQuery('me', fetchMe);

export const meKey = query.key;
export const useMe = () => query.useEntity([], { staleTime: 60_000 });
export const getMeState = query.getState;
/** Who is signed in, waiting for the answer when it is still on its way. */
export const ensureMe = () =>
  getQueryClient().ensureQueryData({ queryKey: meKey(), queryFn: () => fetchMe() });
export const updateMeState = query.updateState;
export const prefetchMe = query.prefetch;
export const invalidateMe = query.invalidate;

export const useUpdateProfile = () =>
  useMutation({
    mutationFn: async (json: ProfileInput) =>
      (await parseApiResponse(await apiClient.api.users.me.$patch({ json }))).user,
    onSuccess: (user) => {
      updateMeState(user);
      toast.success('Your details are saved');
    },
    onError: toastError
  });

export const signOut = async () => {
  await authClient.signOut();
  getQueryClient().clear();
};
