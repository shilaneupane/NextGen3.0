import type { Types } from '@/types';
import { Dialog } from '@base-ui/react/dialog';

export type ConfirmPayload = {
  title: string;
  description: string;
  confirmLabel: string;
  tone?: 'danger' | 'primary';
  onConfirm: () => Promise<unknown> | void;
};

export type ReviewEditorPayload = { movieId: string; movieTitle: string; review?: Types.Review };
export type TrailerPayload = { title: string; url: string };
export type ShowtimeEditorPayload = {
  cinema: Types.Cinema;
  screenId: string;
  day: string;
  time: string;
};
export type PriceEditorPayload = Types.Showtime;
export type MovieEditorPayload = { movie?: Types.Movie };
export type SnackEditorPayload = { snack?: Types.Snack };
export type CinemaEditorPayload = { cinema?: Types.Cinema };
export type ScreenEditorPayload = { cinemaId: string; screen?: Types.Screen };

export const dialogHandlers = {
  confirm: Dialog.createHandle<ConfirmPayload>(),
  reviewEditor: Dialog.createHandle<ReviewEditorPayload>(),
  trailer: Dialog.createHandle<TrailerPayload>(),
  showtimeEditor: Dialog.createHandle<ShowtimeEditorPayload>(),
  priceEditor: Dialog.createHandle<PriceEditorPayload>(),
  movieEditor: Dialog.createHandle<MovieEditorPayload>(),
  snackEditor: Dialog.createHandle<SnackEditorPayload>(),
  cinemaEditor: Dialog.createHandle<CinemaEditorPayload>(),
  screenEditor: Dialog.createHandle<ScreenEditorPayload>(),
  adminEditor: Dialog.createHandle<null>(),
  accessEditor: Dialog.createHandle<Types.ManagedUser>(),
  promoEditor: Dialog.createHandle<null>()
};

export const confirmAction = (payload: ConfirmPayload) =>
  dialogHandlers.confirm.openWithPayload(payload);
