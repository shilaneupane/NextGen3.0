// src/lib/validation.ts
import { z } from "zod";
z.config({
  customError: (issue) => {
    if (issue.code === "too_small") {
      if (issue.origin === "string") return `Use at least ${issue.minimum} characters`;
      return issue.origin === "array" ? `Add at least ${issue.minimum}` : `At least ${issue.minimum}`;
    }
    if (issue.code === "too_big") {
      if (issue.origin === "string") return `Use at most ${issue.maximum} characters`;
      return issue.origin === "array" ? `At most ${issue.maximum} allowed` : `At most ${issue.maximum}`;
    }
    if (issue.code === "invalid_type" && issue.expected === "int") return "Use a whole number";
    return void 0;
  }
});

// src/lib/constants.ts
var USER_ROLES = ["user", "admin", "superadmin"];
var ROLE_RANK = { user: 0, admin: 1, superadmin: 2 };
var MOVIE_STATUSES = ["now_showing", "coming_soon", "archived"];
var TITLE_LAYOUTS = ["top", "bottom", "centre", "none"];
var SCREEN_FORMATS = ["Standard", "Dolby Atmos", "IMAX 2D", "IMAX 3D"];
var SEAT_TIERS = ["standard", "premium", "recliner"];
var TIER_MULTIPLIER = {
  standard: 1,
  premium: 1.2,
  recliner: 1.5
};
var SNACK_CATEGORIES = ["Combos", "Popcorn", "Hot food", "Drinks"];
var FULFILMENTS = ["seat", "counter"];
var BOOKING_STATUSES = ["pending", "confirmed", "cancelled", "expired"];
var PAYMENT_KINDS = ["tickets", "snacks"];
var PAYMENT_STATUSES = ["pending", "paid", "failed", "refunded"];
var PAYMENT_PROVIDERS = ["stripe", "demo", "free"];
var CURRENCY = "usd";
var CINEMA_TIMEZONE = "Asia/Kathmandu";
var MAX_SEATS_PER_BOOKING = 8;
var HOLD_MINUTES = 10;
var STRIPE_HOLD_MINUTES = 31;
var BOOKING_WINDOW_DAYS = 7;
var POINTS_PER_DOLLAR = 2;
var MAX_UPLOAD_MB = { image: 5 };

// src/lib/money.ts
var formatUsd = (cents) => new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: cents % 100 === 0 ? 0 : 2
}).format(cents / 100);
var formatRuntime = (minutes) => {
  const hours2 = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (!hours2) return `${rest} min`;
  return rest ? `${hours2} hr ${rest} min` : `${hours2} hr`;
};

// src/lib/time.ts
var OFFSET = "+05:45";
var toDate = (value) => {
  if (value instanceof Date) return value;
  return new Date(
    value.includes("T") ? value : value.replace(" ", "T").replace(/([+-]\d{2})$/, "$1:00")
  );
};
var part = (options, locale = "en-GB") => {
  const formatter = new Intl.DateTimeFormat(locale, { timeZone: CINEMA_TIMEZONE, ...options });
  return (value) => formatter.format(toDate(value));
};
var dayKey = part({ year: "numeric", month: "2-digit", day: "2-digit" }, "en-CA");
var clockTime = part({ hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
var weekdayShort = part({ weekday: "short" });
var dayAndMonth = part({ day: "numeric", month: "short" });
var longDay = part({ weekday: "long", day: "numeric", month: "long" });
var fullDate = part({ day: "numeric", month: "short", year: "numeric" });
var nepalInstant = (day, time) => /* @__PURE__ */ new Date(`${day}T${time}:00${OFFSET}`);
var addDays = (day, amount) => {
  const date = /* @__PURE__ */ new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
};
var dayLabel = (day, today = dayKey(/* @__PURE__ */ new Date())) => {
  if (day === today) return "Today";
  if (day === addDays(today, 1)) return "Tomorrow";
  return weekdayShort(nepalInstant(day, "12:00"));
};

// src/lib/seats.ts
var rowLetter = (row) => String.fromCharCode(65 + row);
var seatLabel = (row, col) => `${rowLetter(row)}${col + 1}`;
var parseSeat = (label) => {
  const match = /^([A-Z])(\d{1,2})$/.exec(label);
  if (!match?.[1] || !match[2]) return null;
  return { row: match[1].charCodeAt(0) - 65, col: Number(match[2]) - 1 };
};
var tierForRow = (row, layout) => {
  if (layout.reclinerRows.includes(row)) return "recliner";
  if (layout.premiumRows.includes(row)) return "premium";
  return "standard";
};
var seatPriceCents = (basePriceCents, tier) => Math.round(basePriceCents * TIER_MULTIPLIER[tier]);
var seatExists = (label, layout) => {
  const seat = parseSeat(label);
  if (!seat) return false;
  return seat.row >= 0 && seat.row < layout.rows && seat.col >= 0 && seat.col < layout.cols && !layout.blockedSeats.includes(label);
};
var compareSeats = (a, b) => {
  const first = parseSeat(a);
  const second = parseSeat(b);
  if (!first || !second) return a.localeCompare(b);
  return first.row - second.row || first.col - second.col;
};
var sellableSeats = (layout) => layout.rows * layout.cols - layout.blockedSeats.length;

// src/lib/pricing.ts
var percentOf = (cents, percent2) => Math.round(cents * percent2 / 100);
var priceOrder = (subtotalCents, { feePercent, taxPercent }, discountPercent = 0) => {
  const discountCents = percentOf(subtotalCents, discountPercent);
  const taxable = subtotalCents - discountCents;
  const feeCents = percentOf(taxable, feePercent);
  const taxCents = percentOf(taxable, taxPercent);
  return {
    subtotalCents,
    discountCents,
    feeCents,
    taxCents,
    totalCents: taxable + feeCents + taxCents
  };
};
var pointsFor = (cents) => Math.round(cents / 100 * POINTS_PER_DOLLAR);
var refundPercentAt = (startsAt, rules, now = /* @__PURE__ */ new Date()) => {
  const hours2 = (toDate(startsAt).getTime() - now.getTime()) / 36e5;
  if (hours2 >= rules.freeCancelHours) return 100;
  if (hours2 >= rules.partialCancelHours) return rules.partialRefundPercent;
  return 0;
};

// src/schemas/auth.schema.ts
import { z as z2 } from "zod";
var loginSchema = z2.object({
  email: z2.email("Enter a valid email address"),
  password: z2.string().min(8, "Passwords are at least 8 characters")
});
var signupSchema = loginSchema.extend({
  name: z2.string().trim().min(2, "Enter your name").max(80)
});
var profileSchema = z2.object({
  name: z2.string().trim().min(2, "Enter your name").max(80),
  phone: z2.string().trim().max(20).regex(/^[+\d\s-]*$/, "Use digits, spaces, + or -")
});

// src/schemas/booking.schema.ts
import { z as z3 } from "zod";
var snackLineSchema = z3.object({
  snackId: z3.string().min(1),
  size: z3.string().min(1).max(60),
  flavour: z3.string().max(60),
  qty: z3.number().int().min(1).max(10)
});
var bookingSchema = z3.object({
  showtimeId: z3.string().min(1),
  seats: z3.array(z3.string().regex(/^[A-Z]\d{1,2}$/)).min(1, "Choose at least one seat").max(MAX_SEATS_PER_BOOKING, `You can book up to ${MAX_SEATS_PER_BOOKING} seats at a time`).refine((seats) => new Set(seats).size === seats.length, "Each seat can only be chosen once"),
  snacks: z3.array(snackLineSchema).max(20),
  fulfilment: z3.enum(FULFILMENTS),
  promoCode: z3.string().trim().max(24).optional()
});
var snackOrderSchema = z3.object({
  snacks: z3.array(snackLineSchema).min(1, "Add a snack first").max(20),
  fulfilment: z3.enum(FULFILMENTS)
});
var reviewSchema = z3.object({
  rating: z3.number().int().min(1).max(10),
  body: z3.string().trim().min(4, "Write a few words").max(1e3)
});

// src/schemas/catalog.schema.ts
import { z as z4 } from "zod";
var url = z4.union([z4.url("Enter a full link"), z4.literal("")]);
var shortList = (max) => z4.array(z4.string().trim().min(1).max(60)).max(max);
var movieSchema = z4.object({
  title: z4.string().trim().min(1, "Enter a title").max(120),
  tagline: z4.string().trim().max(160),
  synopsis: z4.string().trim().min(10, "Write a short synopsis").max(3e3),
  genres: shortList(6).min(1, "Add a genre"),
  language: z4.string().trim().min(2, "Enter the language").max(60),
  durationMinutes: z4.number("Enter the running time").int().min(20).max(400),
  certificate: z4.string().trim().min(1, "Enter a certificate").max(10),
  status: z4.enum(MOVIE_STATUSES),
  releaseDate: z4.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a release date"),
  director: z4.string().trim().max(120),
  castNames: shortList(12),
  formats: z4.array(z4.enum(SCREEN_FORMATS)).min(1, "Choose a format"),
  posterUrl: url,
  stillUrl: url,
  trailerUrl: url,
  accent: z4.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a colour like #f0a63c"),
  titleLayout: z4.enum(TITLE_LAYOUTS),
  featured: z4.boolean()
});
var cinemaSchema = z4.object({
  name: z4.string().trim().min(3, "Enter a name").max(100),
  city: z4.string().trim().min(2, "Enter a city").max(60),
  address: z4.string().trim().min(3, "Enter an address").max(200),
  amenities: shortList(8),
  imageUrl: url,
  active: z4.boolean()
});
var rowList = z4.array(z4.number().int().min(0).max(25)).max(26);
var screenSchema = z4.object({
  name: z4.string().trim().min(2, "Name the screen").max(60),
  format: z4.enum(SCREEN_FORMATS),
  rows: z4.number("Enter the number of rows").int().min(4, "At least 4 rows").max(12, "At most 12 rows"),
  cols: z4.number("Enter the seats per row").int().min(6, "At least 6 seats").max(16, "At most 16 seats"),
  premiumRows: rowList,
  reclinerRows: rowList,
  blockedSeats: z4.array(z4.string().regex(/^[A-Z]\d{1,2}$/)).max(200)
});
var showtimeSchema = z4.object({
  movieId: z4.string().min(1, "Choose a film"),
  screenId: z4.string().min(1, "Choose a screen"),
  day: z4.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a day"),
  time: z4.string().regex(/^\d{2}:\d{2}$/, "Choose a time"),
  basePriceCents: z4.number("Enter a price").int().min(100, "At least $1").max(2e4, "At most $200")
});
var snackSchema = z4.object({
  name: z4.string().trim().min(2, "Name the snack").max(80),
  category: z4.enum(SNACK_CATEGORIES),
  description: z4.string().trim().max(240),
  basePriceCents: z4.number("Enter a price").int().min(50).max(2e4),
  sizes: z4.array(
    z4.object({
      label: z4.string().trim().min(1, "Name the size").max(60),
      deltaCents: z4.number("Enter an amount").int().min(0).max(2e4)
    })
  ).min(1, "Add a size").max(5),
  flavours: shortList(8),
  imageUrl: url,
  available: z4.boolean()
});

// src/schemas/admin.schema.ts
import { z as z5 } from "zod";
var createAdminSchema = signupSchema.extend({
  cinemaId: z5.string().min(1, "Choose a cinema")
});
var userAccessSchema = z5.object({
  role: z5.enum(USER_ROLES),
  cinemaId: z5.string().nullable()
});
var promoSchema = z5.object({
  code: z5.string().trim().min(4, "At least 4 characters").max(24).regex(/^[A-Z0-9-]+$/, "Use capital letters, numbers and dashes"),
  label: z5.string().trim().min(3, "Describe the offer").max(80),
  percentOff: z5.number("Enter a percentage").int().min(1).max(100),
  maxRedemptions: z5.number().int().min(1).max(1e5).nullable(),
  expiresAt: z5.string().nullable()
});
var percent = z5.number("Enter a percentage").int().min(0).max(100);
var hours = z5.number("Enter the hours").int().min(0).max(168);
var settingsSchema = z5.object({
  feePercent: percent,
  taxPercent: percent,
  freeCancelHours: hours,
  partialCancelHours: hours,
  partialRefundPercent: percent,
  bookingsPaused: z5.boolean()
}).refine((v) => v.partialCancelHours <= v.freeCancelHours, {
  path: ["partialCancelHours"],
  message: "This must be the same as or less than the full refund hours"
});

// src/lib/sample-accounts.ts
var isSampleEmail = (email) => email.endsWith("@nextgencinema.app");
export {
  BOOKING_STATUSES,
  BOOKING_WINDOW_DAYS,
  CINEMA_TIMEZONE,
  CURRENCY,
  FULFILMENTS,
  HOLD_MINUTES,
  MAX_SEATS_PER_BOOKING,
  MAX_UPLOAD_MB,
  MOVIE_STATUSES,
  PAYMENT_KINDS,
  PAYMENT_PROVIDERS,
  PAYMENT_STATUSES,
  POINTS_PER_DOLLAR,
  ROLE_RANK,
  SCREEN_FORMATS,
  SEAT_TIERS,
  SNACK_CATEGORIES,
  STRIPE_HOLD_MINUTES,
  TIER_MULTIPLIER,
  TITLE_LAYOUTS,
  USER_ROLES,
  addDays,
  bookingSchema,
  cinemaSchema,
  clockTime,
  compareSeats,
  createAdminSchema,
  dayAndMonth,
  dayKey,
  dayLabel,
  formatRuntime,
  formatUsd,
  fullDate,
  isSampleEmail,
  loginSchema,
  longDay,
  movieSchema,
  nepalInstant,
  parseSeat,
  pointsFor,
  priceOrder,
  profileSchema,
  promoSchema,
  refundPercentAt,
  reviewSchema,
  rowLetter,
  screenSchema,
  seatExists,
  seatLabel,
  seatPriceCents,
  sellableSeats,
  settingsSchema,
  showtimeSchema,
  signupSchema,
  snackLineSchema,
  snackOrderSchema,
  snackSchema,
  tierForRow,
  toDate,
  userAccessSchema,
  weekdayShort
};
//# sourceMappingURL=index.js.map