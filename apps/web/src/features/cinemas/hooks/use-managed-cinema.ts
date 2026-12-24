import { useCinemas } from '@/features/cinemas/hooks/use-cinemas';
import { parseAsString, useQueryState } from 'nuqs';

/** The cinema a staff page is about. Cinema admins have one, the super admin picks. */
export const useManagedCinema = () => {
  const query = useCinemas('manage');
  const [slug, setSlug] = useQueryState('cinema', parseAsString.withDefault(''));
  const cinemas = query.data ?? [];
  const cinema = cinemas.find((c) => c.slug === slug) ?? cinemas[0];
  return { ...query, cinemas, cinema, choose: (next: string) => void setSlug(next) };
};
