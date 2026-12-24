import type { AppRouteHandler } from '@/lib/types';
import { requireUser } from '@/lib/utils';
import * as repository from './reviews.repository';
import type { Routes } from './reviews.routes';
import * as service from './reviews.service';

const listReviews: AppRouteHandler<Routes['listReviews']> = async (c) =>
  c.json({ reviews: await repository.listForMovie(c.req.valid('param').movieId) }, 200);

const saveReview: AppRouteHandler<Routes['saveReview']> = async (c) => {
  const user = requireUser(c.var.user);
  const { movieId } = c.req.valid('param');
  return c.json({ review: await service.saveReview(user.id, movieId, c.req.valid('json')) }, 200);
};

const deleteReview: AppRouteHandler<Routes['deleteReview']> = async (c) => {
  await service.deleteReview(requireUser(c.var.user), c.req.valid('param').id);
  return c.json({ success: true as const }, 200);
};

export const handlers = { listReviews, saveReview, deleteReview };
