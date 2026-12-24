import type { Types } from '@/types';
import Image from 'next/image';
import Link from 'next/link';

export function CinemaCard({ cinema, details }: { cinema: Types.Cinema; details?: string }) {
  return (
    <Link href={`/cinemas/${cinema.slug}`} className="group card card-hover block h-full">
      <div className="bg-mist relative aspect-[16/10] overflow-hidden">
        {cinema.imageUrl ? (
          <Image
            src={cinema.imageUrl}
            alt=""
            fill
            sizes="(min-width: 768px) 420px, 100vw"
            className="ease-out-expo object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
        ) : null}
      </div>
      <div className="p-4 sm:p-5">
        <h3 className="group-hover:text-red text-lg font-semibold tracking-tight transition-colors">
          {cinema.name}
        </h3>
        <p className="text-ink-soft mt-1 text-sm">{cinema.address}</p>
        {details ? <p className="text-ink-soft mt-2 text-sm">{details}</p> : null}
      </div>
    </Link>
  );
}
