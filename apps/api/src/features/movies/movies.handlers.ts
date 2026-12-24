import type { AppRouteHandler } from '@/lib/types';
import { requireRole } from '@/lib/utils';
import * as repository from './movies.repository';
import type { Routes } from './movies.routes';
import * as service from './movies.service';

const listMovies: AppRouteHandler<Routes['listMovies']> = async (c) =>
  c.json({ movies: await repository.list({ includeArchived: false }) }, 200);

const listAllMovies: AppRouteHandler<Routes['listAllMovies']> = async (c) => {
  requireRole(c.var.user, 'admin');
  return c.json({ movies: await repository.list({ includeArchived: true }) }, 200);
};

const getMovie: AppRouteHandler<Routes['getMovie']> = async (c) =>
  c.json({ movie: await service.getMovie(c.req.valid('param').slug) }, 200);

const createMovie: AppRouteHandler<Routes['createMovie']> = async (c) => {
  requireRole(c.var.user, 'admin');
  return c.json({ movie: await service.createMovie(c.req.valid('json')) }, 201);
};

const updateMovie: AppRouteHandler<Routes['updateMovie']> = async (c) => {
  requireRole(c.var.user, 'admin');
  return c.json(
    { movie: await service.updateMovie(c.req.valid('param').id, c.req.valid('json')) },
    200
  );
};

const deleteMovie: AppRouteHandler<Routes['deleteMovie']> = async (c) => {
  requireRole(c.var.user, 'admin');
  return c.json(await service.deleteMovie(c.req.valid('param').id), 200);
};

export const handlers = {
  listMovies,
  listAllMovies,
  getMovie,
  createMovie,
  updateMovie,
  deleteMovie
};
