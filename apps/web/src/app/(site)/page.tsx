import { Hydrated } from '@/components/layouts/hydrated';
import { HomeView } from '@/features/platform/components/home-view';
import { fetchHome, homeKey } from '@/features/platform/hooks/use-home';
import { fetchSnacks, snacksKey } from '@/features/snacks/hooks/use-snacks';

/** The page is made ahead of time and renewed at most once a minute. */
export const revalidate = 60;

export default function HomePage() {
  return (
    <Hydrated
      queries={[
        { queryKey: homeKey(), queryFn: () => fetchHome() },
        { queryKey: snacksKey(), queryFn: () => fetchSnacks() }
      ]}
    >
      <HomeView />
    </Hydrated>
  );
}
