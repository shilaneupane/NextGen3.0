import { NativeSelect } from '@/components/ui/input';
import type { Types } from '@/types';

export function CinemaPicker({
  cinemas,
  value,
  onChange,
  allLabel
}: {
  cinemas: Types.Cinema[];
  value: string;
  onChange: (slug: string) => void;
  allLabel?: string;
}) {
  if (cinemas.length < 2) return null;
  return (
    <NativeSelect
      aria-label="Cinema"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-auto"
    >
      {allLabel ? <option value="">{allLabel}</option> : null}
      {cinemas.map((cinema) => (
        <option key={cinema.id} value={cinema.slug}>
          {cinema.name}
        </option>
      ))}
    </NativeSelect>
  );
}
