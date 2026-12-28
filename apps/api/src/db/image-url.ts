import { env } from '@/config/env.config';
import { UPLOADS_PATH } from '@/lib/constants';
import { customType } from 'drizzle-orm/pg-core';

/**
 * A link to a picture. Our own uploads are stored without the site's address, because the same
 * database is used by the live site and by computers at home.
 */
export const imageUrl = customType<{ data: string; driverData: string; notNull: false }>({
  dataType: () => 'text',
  toDriver: (value) => {
    const at = value.indexOf(UPLOADS_PATH);
    return at === -1 ? value : value.slice(at);
  },
  fromDriver: (value) => (value.startsWith(UPLOADS_PATH) ? `${env.API_URL}${value}` : value)
});
