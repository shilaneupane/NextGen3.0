import { uniqueSlug } from '@/lib/utils';
import type { MovieInput } from '@repo/shared';
import { HTTPException } from 'hono/http-exception';
import * as repository from './movies.repository';

const notFound = () => new HTTPException(404, { message: 'Film not found' });

const load = async (id: string) => {
  const movie = await repository.findById(id);
  if (!movie) throw notFound();
  return movie;
};

export const getMovie = async (slug: string) => {
  const movie = await repository.findBySlug(slug);
  if (!movie || movie.status === 'archived') throw notFound();
  return movie;
};

export const createMovie = async (input: MovieInput) => {
  const id = await repository.insert({ ...input, slug: uniqueSlug(input.title) });
  if (!id) throw new HTTPException(500, { message: 'The film was not saved' });
  if (input.featured) await repository.clearFeatured(id);
  return load(id);
};

export const updateMovie = async (id: string, input: MovieInput) => {
  if (!(await repository.update(id, input))) throw notFound();
  if (input.featured) await repository.clearFeatured(id);
  return load(id);
};

/** Films that have had showtimes are archived, so old tickets and reports keep their title. */
export const deleteMovie = async (id: string) => {
  await load(id);
  if ((await repository.showtimeCount(id)) > 0) {
    await repository.update(id, { status: 'archived', featured: false });
    return { archived: true };
  }
  await repository.remove(id);
  return { archived: false };
};
