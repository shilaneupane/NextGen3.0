import { z } from 'zod';
import { MOVIE_STATUSES, SCREEN_FORMATS, SNACK_CATEGORIES, TITLE_LAYOUTS } from '../lib/constants';

const url = z.union([z.url('Enter a full link'), z.literal('')]);
const shortList = (max: number) => z.array(z.string().trim().min(1).max(60)).max(max);

export const movieSchema = z.object({
  title: z.string().trim().min(1, 'Enter a title').max(120),
  tagline: z.string().trim().max(160),
  synopsis: z.string().trim().min(10, 'Write a short synopsis').max(3000),
  genres: shortList(6).min(1, 'Add a genre'),
  language: z.string().trim().min(2, 'Enter the language').max(60),
  durationMinutes: z.number('Enter the running time').int().min(20).max(400),
  certificate: z.string().trim().min(1, 'Enter a certificate').max(10),
  status: z.enum(MOVIE_STATUSES),
  releaseDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a release date'),
  director: z.string().trim().max(120),
  castNames: shortList(12),
  formats: z.array(z.enum(SCREEN_FORMATS)).min(1, 'Choose a format'),
  posterUrl: url,
  stillUrl: url,
  trailerUrl: url,
  accent: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Use a colour like #f0a63c'),
  titleLayout: z.enum(TITLE_LAYOUTS),
  featured: z.boolean()
});
export type MovieInput = z.infer<typeof movieSchema>;

export const cinemaSchema = z.object({
  name: z.string().trim().min(3, 'Enter a name').max(100),
  city: z.string().trim().min(2, 'Enter a city').max(60),
  address: z.string().trim().min(3, 'Enter an address').max(200),
  amenities: shortList(8),
  imageUrl: url,
  active: z.boolean()
});
export type CinemaInput = z.infer<typeof cinemaSchema>;

const rowList = z.array(z.number().int().min(0).max(25)).max(26);

export const screenSchema = z.object({
  name: z.string().trim().min(2, 'Name the screen').max(60),
  format: z.enum(SCREEN_FORMATS),
  rows: z
    .number('Enter the number of rows')
    .int()
    .min(4, 'At least 4 rows')
    .max(12, 'At most 12 rows'),
  cols: z
    .number('Enter the seats per row')
    .int()
    .min(6, 'At least 6 seats')
    .max(16, 'At most 16 seats'),
  premiumRows: rowList,
  reclinerRows: rowList,
  blockedSeats: z.array(z.string().regex(/^[A-Z]\d{1,2}$/)).max(200)
});
export type ScreenInput = z.infer<typeof screenSchema>;

export const showtimeSchema = z.object({
  movieId: z.string().min(1, 'Choose a film'),
  screenId: z.string().min(1, 'Choose a screen'),
  day: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a day'),
  time: z.string().regex(/^\d{2}:\d{2}$/, 'Choose a time'),
  basePriceCents: z.number('Enter a price').int().min(100, 'At least $1').max(20000, 'At most $200')
});
export type ShowtimeInput = z.infer<typeof showtimeSchema>;

export const snackSchema = z.object({
  name: z.string().trim().min(2, 'Name the snack').max(80),
  category: z.enum(SNACK_CATEGORIES),
  description: z.string().trim().max(240),
  basePriceCents: z.number('Enter a price').int().min(50).max(20000),
  sizes: z
    .array(
      z.object({
        label: z.string().trim().min(1, 'Name the size').max(60),
        deltaCents: z.number('Enter an amount').int().min(0).max(20000)
      })
    )
    .min(1, 'Add a size')
    .max(5),
  flavours: shortList(8),
  imageUrl: url,
  available: z.boolean()
});
export type SnackInput = z.infer<typeof snackSchema>;
