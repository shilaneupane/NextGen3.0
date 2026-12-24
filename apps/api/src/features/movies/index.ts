import { customValidationHook } from '@/lib/openapi-utils';
import type { AppEnv } from '@/lib/types';
import { OpenAPIHono } from '@hono/zod-openapi';
import { handlers } from './movies.handlers';
import { routes } from './movies.routes';

const movies = new OpenAPIHono<AppEnv>({ defaultHook: customValidationHook })
  .openapi(routes.listMovies, handlers.listMovies)
  .openapi(routes.listAllMovies, handlers.listAllMovies)
  .openapi(routes.getMovie, handlers.getMovie)
  .openapi(routes.createMovie, handlers.createMovie)
  .openapi(routes.updateMovie, handlers.updateMovie)
  .openapi(routes.deleteMovie, handlers.deleteMovie);

export default movies;
