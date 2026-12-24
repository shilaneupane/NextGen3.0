'use client';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Field, Textarea } from '@/components/ui/input';
import { useSaveReview } from '@/features/reviews/hooks/use-reviews';
import { dialogHandlers, type ReviewEditorPayload } from '@/lib/dialog-handlers';
import { cn } from '@/lib/utils';
import { zodResolver } from '@hookform/resolvers/zod';
import { reviewSchema, type ReviewInput } from '@repo/shared';
import { Controller, useForm } from 'react-hook-form';

const SCORES = Array.from({ length: 10 }, (_, i) => i + 1);

function ReviewForm({ payload }: { payload: ReviewEditorPayload }) {
  const save = useSaveReview(payload.movieId);
  const form = useForm<ReviewInput>({
    resolver: zodResolver(reviewSchema),
    defaultValues: { rating: payload.review?.rating ?? 8, body: payload.review?.body ?? '' }
  });
  const { errors } = form.formState;
  return (
    <DialogContent>
      <DialogTitle>Your review</DialogTitle>
      <DialogDescription>{payload.movieTitle}</DialogDescription>
      <form
        noValidate
        className="mt-6 space-y-5"
        onSubmit={form.handleSubmit((values) =>
          save.mutate(values, { onSuccess: () => dialogHandlers.reviewEditor.close() })
        )}
      >
        <Controller
          control={form.control}
          name="rating"
          render={({ field }) => (
            <fieldset>
              <legend className="text-sm font-medium">Score out of 10</legend>
              <div className="mt-2 grid grid-cols-10 gap-1">
                {SCORES.map((score) => (
                  <label
                    key={score}
                    className={cn(
                      'tabular has-focus-visible:outline-ink flex h-11 cursor-pointer items-center justify-center rounded-sm font-semibold transition-colors has-focus-visible:outline-3 has-focus-visible:outline-offset-2',
                      score <= field.value ? 'bg-gold' : 'bg-ink/6 hover:bg-ink/12'
                    )}
                  >
                    <input
                      type="radio"
                      name="rating"
                      value={score}
                      checked={field.value === score}
                      onChange={() => field.onChange(score)}
                      className="sr-only"
                    />
                    {score}
                  </label>
                ))}
              </div>
            </fieldset>
          )}
        />
        <Field label="What did you think?" htmlFor="review-body" error={errors.body?.message}>
          <Textarea
            id="review-body"
            rows={5}
            aria-invalid={Boolean(errors.body)}
            {...form.register('body')}
          />
        </Field>
        <Button type="submit" className="w-full" disabled={save.isPending}>
          {save.isPending ? 'Posting…' : 'Post review'}
        </Button>
      </form>
    </DialogContent>
  );
}

export function ReviewEditorDialog() {
  return (
    <Dialog handle={dialogHandlers.reviewEditor}>
      {({ payload }) => (payload ? <ReviewForm payload={payload as ReviewEditorPayload} /> : null)}
    </Dialog>
  );
}
