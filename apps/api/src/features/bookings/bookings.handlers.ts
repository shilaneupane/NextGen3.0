import type { AppRouteHandler } from '@/lib/types';
import { requireRole, requireUser } from '@/lib/utils';
import type { Routes } from './bookings.routes';
import * as service from './bookings.service';

const quoteBooking: AppRouteHandler<Routes['quoteBooking']> = async (c) =>
  c.json(await service.quote(c.req.valid('json')), 200);

const createBooking: AppRouteHandler<Routes['createBooking']> = async (c) => {
  const user = requireUser(c.var.user);
  return c.json(await service.createBooking(user.id, c.req.valid('json')), 201);
};

const listMine: AppRouteHandler<Routes['listMine']> = async (c) => {
  const user = requireUser(c.var.user);
  return c.json({ bookings: await service.listMine(user.id) }, 200);
};

const listManaged: AppRouteHandler<Routes['listManaged']> = async (c) => {
  const user = requireRole(c.var.user, 'admin');
  return c.json(await service.listManaged(user, c.req.valid('query')), 200);
};

const checkIn: AppRouteHandler<Routes['checkIn']> = async (c) => {
  const user = requireRole(c.var.user, 'admin');
  return c.json(await service.checkIn(user, c.req.valid('json').ticket), 200);
};

const getBooking: AppRouteHandler<Routes['getBooking']> = async (c) => {
  const user = requireUser(c.var.user);
  return c.json({ booking: await service.getMine(user.id, c.req.valid('param').id) }, 200);
};

const releaseHold: AppRouteHandler<Routes['releaseHold']> = async (c) => {
  const user = requireUser(c.var.user);
  await service.releaseHold(user.id, c.req.valid('param').id);
  return c.json({ success: true as const }, 200);
};

const orderSnacks: AppRouteHandler<Routes['orderSnacks']> = async (c) => {
  const user = requireUser(c.var.user);
  return c.json(
    await service.orderSnacks(user.id, c.req.valid('param').id, c.req.valid('json')),
    201
  );
};

const cancelBooking: AppRouteHandler<Routes['cancelBooking']> = async (c) => {
  const user = requireUser(c.var.user);
  return c.json({ booking: await service.cancelMine(user.id, c.req.valid('param').id) }, 200);
};

const emailTicket: AppRouteHandler<Routes['emailTicket']> = async (c) => {
  const user = requireUser(c.var.user);
  return c.json(await service.emailMine(user.id, c.req.valid('param').id), 200);
};

const downloadTicket: AppRouteHandler<Routes['downloadTicket']> = async (c) => {
  const user = requireUser(c.var.user);
  const { filename, pdf } = await service.downloadMine(user.id, c.req.valid('param').id);
  return c.body(new Uint8Array(pdf), 200, {
    'Content-Type': 'application/pdf',
    'Content-Disposition': `attachment; filename="${filename}"`,
    'Cache-Control': 'private, no-store'
  });
};

const refundBooking: AppRouteHandler<Routes['refundBooking']> = async (c) => {
  const user = requireRole(c.var.user, 'admin');
  return c.json({ booking: await service.refundManaged(user, c.req.valid('param').id) }, 200);
};

export const handlers = {
  quoteBooking,
  createBooking,
  listMine,
  listManaged,
  checkIn,
  getBooking,
  releaseHold,
  orderSnacks,
  cancelBooking,
  emailTicket,
  downloadTicket,
  refundBooking
};
