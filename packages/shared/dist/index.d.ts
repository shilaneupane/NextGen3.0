import { z } from 'zod';

declare const USER_ROLES: readonly ["user", "admin", "superadmin"];
type UserRole = (typeof USER_ROLES)[number];
declare const ROLE_RANK: Record<UserRole, number>;
declare const MOVIE_STATUSES: readonly ["now_showing", "coming_soon", "archived"];
type MovieStatus = (typeof MOVIE_STATUSES)[number];
declare const TITLE_LAYOUTS: readonly ["top", "bottom", "centre", "none"];
type TitleLayout = (typeof TITLE_LAYOUTS)[number];
declare const SCREEN_FORMATS: readonly ["Standard", "Dolby Atmos", "IMAX 2D", "IMAX 3D"];
type ScreenFormat = (typeof SCREEN_FORMATS)[number];
declare const SEAT_TIERS: readonly ["standard", "premium", "recliner"];
type SeatTier = (typeof SEAT_TIERS)[number];
declare const TIER_MULTIPLIER: Record<SeatTier, number>;
declare const SNACK_CATEGORIES: readonly ["Combos", "Popcorn", "Hot food", "Drinks"];
type SnackCategory = (typeof SNACK_CATEGORIES)[number];
declare const FULFILMENTS: readonly ["seat", "counter"];
type Fulfilment = (typeof FULFILMENTS)[number];
declare const BOOKING_STATUSES: readonly ["pending", "confirmed", "cancelled", "expired"];
type BookingStatus = (typeof BOOKING_STATUSES)[number];
declare const PAYMENT_KINDS: readonly ["tickets", "snacks"];
type PaymentKind = (typeof PAYMENT_KINDS)[number];
declare const PAYMENT_STATUSES: readonly ["pending", "paid", "failed", "refunded"];
type PaymentStatus = (typeof PAYMENT_STATUSES)[number];
declare const PAYMENT_PROVIDERS: readonly ["stripe", "demo", "free"];
type PaymentProvider = (typeof PAYMENT_PROVIDERS)[number];
declare const CURRENCY = "usd";
declare const CINEMA_TIMEZONE = "Asia/Kathmandu";
declare const MAX_SEATS_PER_BOOKING = 8;
declare const HOLD_MINUTES = 10;
/** Stripe Checkout sessions cannot expire sooner than 30 minutes. */
declare const STRIPE_HOLD_MINUTES = 31;
declare const BOOKING_WINDOW_DAYS = 7;
declare const POINTS_PER_DOLLAR = 2;
declare const MAX_UPLOAD_MB: {
    readonly image: 5;
};

declare const formatUsd: (cents: number) => string;
declare const formatRuntime: (minutes: number) => string;

type DateInput = string | Date;
declare const toDate: (value: DateInput) => Date;
/** Calendar day in Nepal, as yyyy-mm-dd. */
declare const dayKey: (value: DateInput) => string;
/** 24-hour clock time in Nepal, as HH:mm. */
declare const clockTime: (value: DateInput) => string;
declare const weekdayShort: (value: DateInput) => string;
declare const dayAndMonth: (value: DateInput) => string;
declare const longDay: (value: DateInput) => string;
declare const fullDate: (value: DateInput) => string;
/** The instant for a wall-clock day and time in Nepal. */
declare const nepalInstant: (day: string, time: string) => Date;
declare const addDays: (day: string, amount: number) => string;
declare const dayLabel: (day: string, today?: string) => string;

type SeatLayout = {
    rows: number;
    cols: number;
    premiumRows: number[];
    reclinerRows: number[];
    blockedSeats: string[];
};
declare const rowLetter: (row: number) => string;
declare const seatLabel: (row: number, col: number) => string;
declare const parseSeat: (label: string) => {
    row: number;
    col: number;
} | null;
declare const tierForRow: (row: number, layout: Pick<SeatLayout, "premiumRows" | "reclinerRows">) => SeatTier;
declare const seatPriceCents: (basePriceCents: number, tier: SeatTier) => number;
declare const seatExists: (label: string, layout: SeatLayout) => boolean;
declare const compareSeats: (a: string, b: string) => number;
declare const sellableSeats: (layout: SeatLayout) => number;

type PriceRules = {
    feePercent: number;
    taxPercent: number;
};
type PriceBreakdown = {
    subtotalCents: number;
    discountCents: number;
    feeCents: number;
    taxCents: number;
    totalCents: number;
};
declare const priceOrder: (subtotalCents: number, { feePercent, taxPercent }: PriceRules, discountPercent?: number) => PriceBreakdown;
declare const pointsFor: (cents: number) => number;
type CancellationRules = {
    freeCancelHours: number;
    partialCancelHours: number;
    partialRefundPercent: number;
};
declare const refundPercentAt: (startsAt: DateInput, rules: CancellationRules, now?: Date) => number;

declare const loginSchema: z.ZodObject<{
    email: z.ZodEmail;
    password: z.ZodString;
}, z.core.$strip>;
type LoginInput = z.infer<typeof loginSchema>;
declare const signupSchema: z.ZodObject<{
    email: z.ZodEmail;
    password: z.ZodString;
    name: z.ZodString;
}, z.core.$strip>;
type SignupInput = z.infer<typeof signupSchema>;
declare const profileSchema: z.ZodObject<{
    name: z.ZodString;
    phone: z.ZodString;
}, z.core.$strip>;
type ProfileInput = z.infer<typeof profileSchema>;

declare const snackLineSchema: z.ZodObject<{
    snackId: z.ZodString;
    size: z.ZodString;
    flavour: z.ZodString;
    qty: z.ZodNumber;
}, z.core.$strip>;
type SnackLineInput = z.infer<typeof snackLineSchema>;
declare const bookingSchema: z.ZodObject<{
    showtimeId: z.ZodString;
    seats: z.ZodArray<z.ZodString>;
    snacks: z.ZodArray<z.ZodObject<{
        snackId: z.ZodString;
        size: z.ZodString;
        flavour: z.ZodString;
        qty: z.ZodNumber;
    }, z.core.$strip>>;
    fulfilment: z.ZodEnum<{
        seat: "seat";
        counter: "counter";
    }>;
    promoCode: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
type BookingInput = z.infer<typeof bookingSchema>;
declare const snackOrderSchema: z.ZodObject<{
    snacks: z.ZodArray<z.ZodObject<{
        snackId: z.ZodString;
        size: z.ZodString;
        flavour: z.ZodString;
        qty: z.ZodNumber;
    }, z.core.$strip>>;
    fulfilment: z.ZodEnum<{
        seat: "seat";
        counter: "counter";
    }>;
}, z.core.$strip>;
type SnackOrderInput = z.infer<typeof snackOrderSchema>;
declare const reviewSchema: z.ZodObject<{
    rating: z.ZodNumber;
    body: z.ZodString;
}, z.core.$strip>;
type ReviewInput = z.infer<typeof reviewSchema>;

declare const movieSchema: z.ZodObject<{
    title: z.ZodString;
    tagline: z.ZodString;
    synopsis: z.ZodString;
    genres: z.ZodArray<z.ZodString>;
    language: z.ZodString;
    durationMinutes: z.ZodNumber;
    certificate: z.ZodString;
    status: z.ZodEnum<{
        now_showing: "now_showing";
        coming_soon: "coming_soon";
        archived: "archived";
    }>;
    releaseDate: z.ZodString;
    director: z.ZodString;
    castNames: z.ZodArray<z.ZodString>;
    formats: z.ZodArray<z.ZodEnum<{
        Standard: "Standard";
        "Dolby Atmos": "Dolby Atmos";
        "IMAX 2D": "IMAX 2D";
        "IMAX 3D": "IMAX 3D";
    }>>;
    posterUrl: z.ZodUnion<readonly [z.ZodURL, z.ZodLiteral<"">]>;
    stillUrl: z.ZodUnion<readonly [z.ZodURL, z.ZodLiteral<"">]>;
    trailerUrl: z.ZodUnion<readonly [z.ZodURL, z.ZodLiteral<"">]>;
    accent: z.ZodString;
    titleLayout: z.ZodEnum<{
        top: "top";
        bottom: "bottom";
        centre: "centre";
        none: "none";
    }>;
    featured: z.ZodBoolean;
}, z.core.$strip>;
type MovieInput = z.infer<typeof movieSchema>;
declare const cinemaSchema: z.ZodObject<{
    name: z.ZodString;
    city: z.ZodString;
    address: z.ZodString;
    amenities: z.ZodArray<z.ZodString>;
    imageUrl: z.ZodUnion<readonly [z.ZodURL, z.ZodLiteral<"">]>;
    active: z.ZodBoolean;
}, z.core.$strip>;
type CinemaInput = z.infer<typeof cinemaSchema>;
declare const screenSchema: z.ZodObject<{
    name: z.ZodString;
    format: z.ZodEnum<{
        Standard: "Standard";
        "Dolby Atmos": "Dolby Atmos";
        "IMAX 2D": "IMAX 2D";
        "IMAX 3D": "IMAX 3D";
    }>;
    rows: z.ZodNumber;
    cols: z.ZodNumber;
    premiumRows: z.ZodArray<z.ZodNumber>;
    reclinerRows: z.ZodArray<z.ZodNumber>;
    blockedSeats: z.ZodArray<z.ZodString>;
}, z.core.$strip>;
type ScreenInput = z.infer<typeof screenSchema>;
declare const showtimeSchema: z.ZodObject<{
    movieId: z.ZodString;
    screenId: z.ZodString;
    day: z.ZodString;
    time: z.ZodString;
    basePriceCents: z.ZodNumber;
}, z.core.$strip>;
type ShowtimeInput = z.infer<typeof showtimeSchema>;
declare const snackSchema: z.ZodObject<{
    name: z.ZodString;
    category: z.ZodEnum<{
        Combos: "Combos";
        Popcorn: "Popcorn";
        "Hot food": "Hot food";
        Drinks: "Drinks";
    }>;
    description: z.ZodString;
    basePriceCents: z.ZodNumber;
    sizes: z.ZodArray<z.ZodObject<{
        label: z.ZodString;
        deltaCents: z.ZodNumber;
    }, z.core.$strip>>;
    flavours: z.ZodArray<z.ZodString>;
    imageUrl: z.ZodUnion<readonly [z.ZodURL, z.ZodLiteral<"">]>;
    available: z.ZodBoolean;
}, z.core.$strip>;
type SnackInput = z.infer<typeof snackSchema>;

declare const createAdminSchema: z.ZodObject<{
    email: z.ZodEmail;
    password: z.ZodString;
    name: z.ZodString;
    cinemaId: z.ZodString;
}, z.core.$strip>;
type CreateAdminInput = z.infer<typeof createAdminSchema>;
declare const userAccessSchema: z.ZodObject<{
    role: z.ZodEnum<{
        user: "user";
        admin: "admin";
        superadmin: "superadmin";
    }>;
    cinemaId: z.ZodNullable<z.ZodString>;
}, z.core.$strip>;
type UserAccessInput = z.infer<typeof userAccessSchema>;
declare const promoSchema: z.ZodObject<{
    code: z.ZodString;
    label: z.ZodString;
    percentOff: z.ZodNumber;
    maxRedemptions: z.ZodNullable<z.ZodNumber>;
    expiresAt: z.ZodNullable<z.ZodString>;
}, z.core.$strip>;
type PromoInput = z.infer<typeof promoSchema>;
declare const settingsSchema: z.ZodObject<{
    feePercent: z.ZodNumber;
    taxPercent: z.ZodNumber;
    freeCancelHours: z.ZodNumber;
    partialCancelHours: z.ZodNumber;
    partialRefundPercent: z.ZodNumber;
    bookingsPaused: z.ZodBoolean;
}, z.core.$strip>;
type SettingsInput = z.infer<typeof settingsSchema>;

/** The sample accounts have made-up addresses, so their emails are never really sent. */
declare const isSampleEmail: (email: string) => boolean;

export { BOOKING_STATUSES, BOOKING_WINDOW_DAYS, type BookingInput, type BookingStatus, CINEMA_TIMEZONE, CURRENCY, type CancellationRules, type CinemaInput, type CreateAdminInput, type DateInput, FULFILMENTS, type Fulfilment, HOLD_MINUTES, type LoginInput, MAX_SEATS_PER_BOOKING, MAX_UPLOAD_MB, MOVIE_STATUSES, type MovieInput, type MovieStatus, PAYMENT_KINDS, PAYMENT_PROVIDERS, PAYMENT_STATUSES, POINTS_PER_DOLLAR, type PaymentKind, type PaymentProvider, type PaymentStatus, type PriceBreakdown, type PriceRules, type ProfileInput, type PromoInput, ROLE_RANK, type ReviewInput, SCREEN_FORMATS, SEAT_TIERS, SNACK_CATEGORIES, STRIPE_HOLD_MINUTES, type ScreenFormat, type ScreenInput, type SeatLayout, type SeatTier, type SettingsInput, type ShowtimeInput, type SignupInput, type SnackCategory, type SnackInput, type SnackLineInput, type SnackOrderInput, TIER_MULTIPLIER, TITLE_LAYOUTS, type TitleLayout, USER_ROLES, type UserAccessInput, type UserRole, addDays, bookingSchema, cinemaSchema, clockTime, compareSeats, createAdminSchema, dayAndMonth, dayKey, dayLabel, formatRuntime, formatUsd, fullDate, isSampleEmail, loginSchema, longDay, movieSchema, nepalInstant, parseSeat, pointsFor, priceOrder, profileSchema, promoSchema, refundPercentAt, reviewSchema, rowLetter, screenSchema, seatExists, seatLabel, seatPriceCents, sellableSeats, settingsSchema, showtimeSchema, signupSchema, snackLineSchema, snackOrderSchema, snackSchema, tierForRow, toDate, userAccessSchema, weekdayShort };
