import { toDate } from '@repo/shared';
import { clsx, type ClassValue } from 'clsx';
import { formatDistanceToNowStrict } from 'date-fns';
import type { ClientResponse } from 'hono/client';
import { toast } from 'sonner';
import { twMerge } from 'tailwind-merge';

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

export class ApiError extends Error {
  status: number;
  issues: { path: string; message: string }[];
  constructor(message: string, status: number, issues: { path: string; message: string }[] = []) {
    super(message);
    this.status = status;
    this.issues = issues;
  }
}

type SuccessBody<R> =
  R extends ClientResponse<infer B, infer S, 'json'> ? (S extends 200 | 201 ? B : never) : never;

const isErrorBody = (
  value: unknown
): value is { message?: string; issues?: { path: string; message: string }[] } =>
  typeof value === 'object' && value !== null && 'message' in value;

export const parseApiResponse = async <R extends ClientResponse<unknown, number, 'json'>>(
  res: R
): Promise<SuccessBody<R>> => {
  const body: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const message =
      isErrorBody(body) && body.message ? body.message : `Request failed (${res.status})`;
    throw new ApiError(message, res.status, isErrorBody(body) ? (body.issues ?? []) : []);
  }
  return body as SuccessBody<R>;
};

export type FetchOptions = { signal?: AbortSignal; cookieHeader?: string };

export const authHeaders = (cookieHeader?: string): Record<string, string> =>
  cookieHeader ? { Cookie: cookieHeader } : {};

export const toastError = (error: unknown) =>
  toast.error(error instanceof Error ? error.message : 'Something went wrong. Try again.');

export const timeAgo = (value: string) => `${formatDistanceToNowStrict(toDate(value))} ago`;

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

export const pluralize = (count: number, singular: string, plural = `${singular}s`) =>
  `${count.toLocaleString('en-US')} ${count === 1 ? singular : plural}`;

/** 9.5 stays 9.5 and 10.0 becomes 10. */
export const formatRating = (rating: number) => String(Number(rating.toFixed(1)));

export const joinWords = (parts: (string | null | undefined | false)[], separator = ', ') =>
  parts.filter(Boolean).join(separator);
