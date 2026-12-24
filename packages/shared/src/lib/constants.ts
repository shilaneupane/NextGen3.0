export const USER_ROLES = ['user', 'admin', 'superadmin'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const ROLE_RANK: Record<UserRole, number> = { user: 0, admin: 1, superadmin: 2 };

export const MOVIE_STATUSES = ['now_showing', 'coming_soon', 'archived'] as const;
export type MovieStatus = (typeof MOVIE_STATUSES)[number];

export const TITLE_LAYOUTS = ['top', 'bottom', 'centre', 'none'] as const;
export type TitleLayout = (typeof TITLE_LAYOUTS)[number];

export const SCREEN_FORMATS = ['Standard', 'Dolby Atmos', 'IMAX 2D', 'IMAX 3D'] as const;
export type ScreenFormat = (typeof SCREEN_FORMATS)[number];

export const SEAT_TIERS = ['standard', 'premium', 'recliner'] as const;
export type SeatTier = (typeof SEAT_TIERS)[number];

export const TIER_MULTIPLIER: Record<SeatTier, number> = {
  standard: 1,
  premium: 1.2,
  recliner: 1.5
};

export const SNACK_CATEGORIES = ['Combos', 'Popcorn', 'Hot food', 'Drinks'] as const;
export type SnackCategory = (typeof SNACK_CATEGORIES)[number];

export const FULFILMENTS = ['seat', 'counter'] as const;
export type Fulfilment = (typeof FULFILMENTS)[number];

export const BOOKING_STATUSES = ['pending', 'confirmed', 'cancelled', 'expired'] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export const PAYMENT_KINDS = ['tickets', 'snacks'] as const;
export type PaymentKind = (typeof PAYMENT_KINDS)[number];

export const PAYMENT_STATUSES = ['pending', 'paid', 'failed', 'refunded'] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const PAYMENT_PROVIDERS = ['stripe', 'demo', 'free'] as const;
export type PaymentProvider = (typeof PAYMENT_PROVIDERS)[number];

export const CURRENCY = 'usd';
export const CINEMA_TIMEZONE = 'Asia/Kathmandu';
export const MAX_SEATS_PER_BOOKING = 8;
export const HOLD_MINUTES = 10;
/** Stripe Checkout sessions cannot expire sooner than 30 minutes. */
export const STRIPE_HOLD_MINUTES = 31;
export const BOOKING_WINDOW_DAYS = 7;
export const POINTS_PER_DOLLAR = 2;
export const MAX_UPLOAD_MB = { image: 5 } as const;
