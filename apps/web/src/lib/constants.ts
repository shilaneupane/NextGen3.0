import type {
  Fulfilment,
  MovieStatus,
  ScreenFormat,
  SeatTier,
  TitleLayout,
  UserRole
} from '@repo/shared';

export const TIER_LABELS: Record<SeatTier, string> = {
  standard: 'Standard',
  premium: 'Premium',
  recliner: 'Recliner'
};

export const TIER_BACKGROUNDS: Record<SeatTier, string> = {
  standard: 'bg-standard',
  premium: 'bg-premium',
  recliner: 'bg-recliner'
};

export const FULFILMENT_LABELS: Record<Fulfilment, string> = {
  seat: 'Bring them to my seat',
  counter: 'I will collect them'
};

export const FULFILMENT_NOTES: Record<Fulfilment, string> = {
  seat: 'We bring your snacks to your seat before the film starts.',
  counter: 'Collect your snacks at the snack counter. Show your ticket code.'
};

export const MOVIE_STATUS_LABELS: Record<MovieStatus, string> = {
  now_showing: 'Now showing',
  coming_soon: 'Coming soon',
  archived: 'Archived'
};

export const TITLE_LAYOUT_LABELS: Record<TitleLayout, string> = {
  top: 'Top',
  bottom: 'Bottom',
  centre: 'Middle',
  none: 'None (the image is a finished poster)'
};

export const ROLE_LABELS: Record<UserRole, string> = {
  user: 'Customer',
  admin: 'Cinema admin',
  superadmin: 'Super admin'
};

export const FORMAT_LABELS: Record<ScreenFormat, string> = {
  Standard: '2D',
  'Dolby Atmos': 'Atmos',
  'IMAX 2D': 'IMAX',
  'IMAX 3D': 'IMAX 3D'
};

/** Hours shown on the staff day planner. Midnight shows still belong to the day they start on. */
export const PLANNER_HOURS = { from: 9, to: 25 } as const;
