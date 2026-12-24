import type {
  BookingSchema,
  CheckInResultSchema,
  CinemaSchema,
  HeldBookingSchema,
  HomeSchema,
  ManagedBookingsSchema,
  ManagedUserSchema,
  MovieSchema,
  NotificationListSchema,
  PaymentSchema,
  PayoutsSchema,
  PlatformConfigSchema,
  PromoSchema,
  QuoteSchema,
  ReportSchema,
  ReviewSchema,
  ScreenSchema,
  SeatMapSchema,
  SettingsSchema,
  ShowtimeSchema,
  MenuSnackSchema,
  UserSchema,
  UsersPageSchema
} from '@repo/api';

export namespace Types {
  type User = UserSchema;
  type ManagedUser = ManagedUserSchema;
  type UsersPage = UsersPageSchema;
  type Movie = MovieSchema;
  type Cinema = CinemaSchema;
  type Screen = ScreenSchema;
  type Showtime = ShowtimeSchema;
  type SeatMap = SeatMapSchema;
  type Snack = MenuSnackSchema;
  type Booking = BookingSchema;
  type ManagedBookings = ManagedBookingsSchema;
  type Quote = QuoteSchema;
  type HeldBooking = HeldBookingSchema;
  type CheckInResult = CheckInResultSchema;
  type Payment = PaymentSchema;
  type Payouts = PayoutsSchema;
  type Promo = PromoSchema;
  type Review = ReviewSchema;
  type NotificationList = NotificationListSchema;
  type Report = ReportSchema;
  type Settings = SettingsSchema;
  type PlatformConfig = PlatformConfigSchema;
  type Home = HomeSchema;
}
