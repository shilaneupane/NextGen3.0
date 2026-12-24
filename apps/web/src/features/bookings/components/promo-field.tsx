'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { OrderDraft } from '@/features/bookings/hooks/use-order-draft';
import type { Types } from '@/types';
import { useState } from 'react';

export function PromoField({
  quote,
  draft
}: {
  quote: Types.Quote | undefined;
  draft: OrderDraft;
}) {
  const [code, setCode] = useState(draft.input.promoCode ?? '');
  const applied = quote?.promo;
  if (applied) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p>
          <span className="font-semibold">{applied.code}</span> is on: {applied.label}
        </p>
        <Button
          variant="night"
          size="sm"
          onClick={() => {
            setCode('');
            draft.updateExtras({ promoCode: undefined });
          }}
        >
          Remove code
        </Button>
      </div>
    );
  }
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        draft.updateExtras({ promoCode: code.trim().toUpperCase() || undefined });
      }}
    >
      <label htmlFor="promo" className="font-semibold">
        Promo code
      </label>
      <div className="mt-2 flex max-w-sm gap-2">
        <Input
          id="promo"
          value={code}
          autoComplete="off"
          autoCapitalize="characters"
          onChange={(e) => setCode(e.target.value)}
          aria-invalid={Boolean(quote?.promoError)}
          aria-describedby="promo-note"
          className="uppercase"
        />
        <Button type="submit" variant="light">
          Use code
        </Button>
      </div>
      <p id="promo-note" role="status" className="text-premium mt-2">
        {quote?.promoError}
      </p>
    </form>
  );
}
