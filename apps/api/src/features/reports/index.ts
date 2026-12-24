import { customValidationHook } from '@/lib/openapi-utils';
import type { AppEnv } from '@/lib/types';
import { OpenAPIHono } from '@hono/zod-openapi';
import { handlers } from './reports.handlers';
import { routes } from './reports.routes';

const reports = new OpenAPIHono<AppEnv>({ defaultHook: customValidationHook }).openapi(
  routes.getReport,
  handlers.getReport
);

export default reports;
