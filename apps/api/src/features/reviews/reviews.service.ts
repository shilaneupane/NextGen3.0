import * as moviesRepository from '@/features/movies/movies.repository';
import type { AuthUser } from '@/lib/auth';
import { hasRole } from '@/lib/utils';
import type { ReviewInput } from '@repo/shared';
import { HTTPException } from 'hono/http-exception';
import * as repository from './reviews.repository';

export const saveReview = async (userId: string, movieId: string, input: ReviewInput) => {
  const movie = await moviesRepository.findById(movieId);
  if (!movie) throw new HTTPException(404, { message: 'Film not found' });
  if (movie.status !== 'now_showing') {
    throw new HTTPException(400, { message: 'You can review a film once it is showing' });
  }
  const id = await repository.upsert({ userId, movieId, ...input });
  const review = id ? await repository.findById(id) : null;
  if (!review) throw new HTTPException(500, { message: 'Your review was not saved' });
  return review;
};

export const deleteReview = async (user: AuthUser, id: string) => {
  const review = await repository.findById(id);
  if (!review) throw new HTTPException(404, { message: 'Review not found' });
  if (review.userId !== user.id && !hasRole(user, 'admin')) {
    throw new HTTPException(403, { message: 'You can only delete your own review' });
  }
  await repository.remove(id);
};
