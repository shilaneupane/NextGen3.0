import { cn } from '@/lib/utils';
import type { SeatLayout } from '@repo/shared';
import Image from 'next/image';

const mix = (from: number, to: number, amount: number) => from + (to - from) * amount;

const ROWS_AHEAD = 4;

/** What the screen looks like from one seat: near rows look up at it, side seats see it at an angle. */
export function SeatView({
  layout,
  row,
  col,
  imageUrl,
  label,
  className
}: {
  layout: Pick<SeatLayout, 'rows' | 'cols'>;
  row: number;
  col: number;
  imageUrl: string;
  label: string;
  className?: string;
}) {
  const depth = layout.rows > 1 ? row / (layout.rows - 1) : 1;
  const half = (layout.cols - 1) / 2 || 1;
  const side = (col - half) / half;
  const transform = [
    `translate(${-side * mix(16, 6, depth)}%, ${mix(-7, -13, depth)}%)`,
    `scale(${mix(1.18, 0.56, depth)})`,
    `rotateX(${mix(9, 1, depth)}deg)`,
    `rotateY(${-side * mix(36, 13, depth)}deg)`
  ].join(' ');
  const ahead = Math.min(row, ROWS_AHEAD);

  return (
    <div
      role="img"
      aria-label={label}
      className={cn(
        '@container relative aspect-video overflow-hidden rounded-md bg-black',
        className
      )}
      style={{ perspective: '900px' }}
    >
      <div
        className="ease-out-expo absolute inset-x-[6%] top-[9%] aspect-[2.2/1] transition-transform duration-700"
        style={{ transform }}
      >
        <div className="bg-night-2 absolute inset-0 overflow-hidden">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt=""
              fill
              sizes="(min-width: 1024px) 720px, 100vw"
              className="object-cover"
            />
          ) : null}
        </div>
      </div>
      {Array.from({ length: ROWS_AHEAD }, (_, i) => {
        const nearness = i / (ROWS_AHEAD - 1);
        const shown = i >= ROWS_AHEAD - ahead;
        const width = mix(7, 15, nearness);
        return (
          <div
            key={i}
            aria-hidden
            className="ease-out-expo absolute left-1/2 flex justify-center transition-[transform,opacity] duration-700"
            style={{
              bottom: `${mix(17, -9, nearness)}%`,
              gap: `${mix(0.7, 1.6, nearness)}cqw`,
              opacity: shown ? 1 : 0,
              transform: `translate(calc(-50% + ${-side * mix(8, 22, nearness)}cqw), ${shown ? 0 : 60}%)`
            }}
          >
            {Array.from({ length: 13 }, (_unused, seat) => (
              <span
                key={seat}
                className="shrink-0 rounded-t-[28%] border-t border-white/15"
                style={{
                  width: `${width}cqw`,
                  height: `${width * 0.95}cqw`,
                  backgroundColor: `rgb(${mix(34, 18, nearness)} ${mix(35, 19, nearness)} ${mix(38, 21, nearness)})`
                }}
              />
            ))}
          </div>
        );
      })}
    </div>
  );
}
