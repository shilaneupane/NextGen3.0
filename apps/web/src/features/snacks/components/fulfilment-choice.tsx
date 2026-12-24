import { FULFILMENT_LABELS, FULFILMENT_NOTES } from '@/lib/constants';
import { FULFILMENTS, type Fulfilment } from '@repo/shared';

export function FulfilmentChoice({
  value,
  onChange
}: {
  value: Fulfilment;
  onChange: (value: Fulfilment) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-3 text-lg font-semibold">How would you like your snacks?</legend>
      <div className="grid gap-3 sm:grid-cols-2">
        {FULFILMENTS.map((option) => (
          <label
            key={option}
            className="flex cursor-pointer gap-3 rounded-md border border-current/30 p-4 transition-colors has-checked:border-current has-checked:bg-current/8 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-current"
          >
            <input
              type="radio"
              name="fulfilment"
              value={option}
              checked={value === option}
              onChange={() => onChange(option)}
              className="accent-red mt-1 size-4 shrink-0"
            />
            <span>
              <span className="block font-semibold">{FULFILMENT_LABELS[option]}</span>
              <span className="block text-sm opacity-80">{FULFILMENT_NOTES[option]}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
