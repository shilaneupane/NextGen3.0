import * as cinemasRepository from '@/features/cinemas/cinemas.repository';
import * as moviesRepository from '@/features/movies/movies.repository';
import * as repository from './platform.repository';
import type { HomeSchema, PlatformConfigSchema } from './platform.types';

export const getConfig = (): PlatformConfigSchema => repository.integrations();

export const getHome = async (): Promise<HomeSchema> => {
  const [movies, cinemas] = await Promise.all([
    moviesRepository.list({ includeArchived: false }),
    cinemasRepository.listActive()
  ]);
  return { movies, cinemas };
};
