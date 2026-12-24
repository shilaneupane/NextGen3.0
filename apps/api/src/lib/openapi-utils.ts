import type { AppEnv } from '@/lib/types';
import { z, type Hook } from '@hono/zod-openapi';

export const errorResponseSchema = z.object({
  success: z.literal(false),
  message: z.string(),
  issues: z.array(z.object({ path: z.string(), message: z.string() })).optional()
});

export const successResponseSchema = z.object({ success: z.literal(true) });

export const jsonContent = <T extends z.ZodType>(schema: T, description = 'OK') => ({
  content: { 'application/json': { schema } },
  description
});

export const jsonBody = <T extends z.ZodType>(schema: T) => ({
  body: { content: { 'application/json': { schema } }, required: true }
});

export const commonResponses = {
  400: jsonContent(errorResponseSchema, 'Bad request'),
  401: jsonContent(errorResponseSchema, 'Not signed in'),
  403: jsonContent(errorResponseSchema, 'Forbidden'),
  404: jsonContent(errorResponseSchema, 'Not found'),
  500: jsonContent(errorResponseSchema, 'Server error')
} as const;

export const idParamSchema = z.object({ id: z.string().min(1) });
export const slugParamSchema = z.object({ slug: z.string().min(1) });

export const customValidationHook: Hook<unknown, AppEnv, string, unknown> = (result, c) => {
  if (!result.success) {
    const issues = result.error.issues.map((issue) => ({
      path: issue.path.join('.'),
      message: issue.message
    }));
    return c.json(
      { success: false as const, message: issues[0]?.message ?? 'Invalid request', issues },
      400
    );
  }
};
