import { clientEnv } from '@/lib/env';
import { createAuthClient } from 'better-auth/react';

export const authClient = createAuthClient({ baseURL: clientEnv.backendURL });
