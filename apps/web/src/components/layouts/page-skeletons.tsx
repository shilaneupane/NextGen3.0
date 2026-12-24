import { Skeleton } from '@/components/ui/misc';

const CARDS = [0, 1, 2, 3];

export function HomeSkeleton() {
  return (
    <div aria-busy aria-label="Loading">
      <Skeleton className="h-[clamp(25rem,46vw,38rem)] rounded-none" />
      <div className="container-page mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 md:gap-6 lg:grid-cols-4">
        {CARDS.map((i) => (
          <Skeleton key={i} className="aspect-[2/3]" />
        ))}
      </div>
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div aria-busy aria-label="Loading">
      <Skeleton className="h-[clamp(18rem,34vw,28rem)] rounded-none" />
      <div className="container-page mt-10 space-y-5">
        <Skeleton className="h-9 w-2/3 max-w-md" />
        <Skeleton className="h-5 w-full max-w-2xl" />
        <Skeleton className="h-5 w-5/6 max-w-xl" />
        <Skeleton className="h-40" />
      </div>
    </div>
  );
}

export function HallSkeleton() {
  return (
    <div className="bg-night min-h-dvh" aria-busy aria-label="Loading the seats">
      <div className="container-page grid gap-14 pt-28 lg:grid-cols-[1fr_21rem]">
        <Skeleton className="mx-auto h-130 w-full max-w-3xl bg-white/8" />
        <Skeleton className="h-72 bg-white/8" />
      </div>
    </div>
  );
}
