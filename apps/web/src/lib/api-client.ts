import { clientEnv } from '@/lib/env';
import type { AppType } from '@repo/api';
import { hc } from 'hono/client';

export const apiClient = hc<AppType>(clientEnv.backendURL, {
  init: { credentials: 'include' },
  buildSearchParams: (query) => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) {
      const values = Array.isArray(value) ? value : [value];
      for (const v of values) {
        if (v === undefined || v === null || v === '' || v === 'undefined' || v === 'null')
          continue;
        params.append(key, String(v));
      }
    }
    return params;
  }
});
