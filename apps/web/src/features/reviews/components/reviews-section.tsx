'use client';

import { Button } from '@/components/ui/button';
import { useDeleteReview, useReviews } from '@/features/reviews/hooks/use-reviews';
import { ensureMe, useMe } from '@/features/users/hooks/use-me';
import { confirmAction, dialogHandlers } from '@/lib/dialog-handlers';
import { formatRating, pluralize, timeAgo, toastError } from '@/lib/utils';
import type { Types } from '@/types';
import { ROLE_RANK } from '@repo/shared';
import { usePathname, useRouter } from 'next/navigation';

export function ReviewsSection({ movie }: { movie: Types.Movie }) {
  const { data: me } = useMe();
  const { data: reviews = [] } = useReviews(movie.id);
  const remove = useDeleteReview();
  const router = useRouter();
  const pathname = usePathname();
  const mine = reviews.find((review) => review.userId === me?.id);
  const isStaff = me ? ROLE_RANK[me.role] >= ROLE_RANK.admin : false;

  const write = async () => {
    const person = await ensureMe();
    if (!person) {
      router.push(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    dialogHandlers.reviewEditor.openWithPayload({
      movieId: movie.id,
      movieTitle: movie.title,
      review: reviews.find((review) => review.userId === person.id)
    });
  };

  return (
    <section className="container-page mt-16" id="reviews">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="heading title-lg">
          {movie.rating === null ? 'Reviews' : `${formatRating(movie.rating)} out of 10`}
        </h2>
        <div className="flex items-center gap-4">
          {reviews.length ? (
            <p className="text-ink-soft">From {pluralize(reviews.length, 'review')}</p>
          ) : null}
          <Button variant="outline" onClick={() => void write().catch(toastError)}>
            {mine ? 'Change my review' : 'Write a review'}
          </Button>
        </div>
      </div>
      {reviews.length ? (
        <ul className="mt-5 space-y-3">
          {reviews.map((review) => (
            <li
              key={review.id}
              className="card grid gap-x-8 gap-y-2 p-5 md:grid-cols-[4.5rem_1fr_auto]"
            >
              <p className="heading tabular text-3xl">
                {review.rating}
                <span className="sr-only"> out of 10</span>
              </p>
              <div>
                <p className="max-w-[65ch]">{review.body}</p>
                <p className="text-ink-soft mt-2">
                  {review.userName}, {timeAgo(review.createdAt)}
                </p>
              </div>
              {review.userId === me?.id || isStaff ? (
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-fit max-md:-ml-3"
                  onClick={() =>
                    confirmAction({
                      title: 'Delete this review?',
                      description: 'It will be removed from the film page. This cannot be undone.',
                      confirmLabel: 'Delete review',
                      onConfirm: () => remove.mutateAsync(review.id)
                    })
                  }
                >
                  Delete
                </Button>
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-ink-soft py-8 text-lg">Nobody has reviewed this film yet.</p>
      )}
    </section>
  );
}
