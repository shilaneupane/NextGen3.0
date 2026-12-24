import type { AuthSession, AuthUser } from '@/lib/auth';
import type { Logger } from '@/lib/logger';
import type { OpenAPIHono, RouteConfig, RouteHandler } from '@hono/zod-openapi';

export type AuthType = {
  user: AuthUser | null;
  session: AuthSession | null;
};

export type AppEnv = {
  Variables: AuthType & { log: Logger };
};

export type AppOpenAPI = OpenAPIHono<AppEnv>;
export type AppRouteHandler<R extends RouteConfig> = RouteHandler<R, AppEnv>;
