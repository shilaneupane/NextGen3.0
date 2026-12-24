import type { AppRouteHandler } from '@/lib/types';
import { requireUser } from '@/lib/utils';
import type { Routes } from './checkout.routes';
import * as service from './checkout.service';

const getPayment: AppRouteHandler<Routes['getPayment']> = async (c) => {
  const user = requireUser(c.var.user);
  return c.json({ payment: await service.getPayment(user.id, c.req.valid('param').id) }, 200);
};

const startPayment: AppRouteHandler<Routes['startPayment']> = async (c) => {
  const user = requireUser(c.var.user);
  return c.json(await service.startPayment(user.id, c.req.valid('param').id), 200);
};

const payDemo: AppRouteHandler<Routes['payDemo']> = async (c) => {
  const user = requireUser(c.var.user);
  const { outcome } = c.req.valid('json');
  return c.json({ payment: await service.payDemo(user.id, c.req.valid('param').id, outcome) }, 200);
};

const confirmPayment: AppRouteHandler<Routes['confirmPayment']> = async (c) => {
  const user = requireUser(c.var.user);
  return c.json({ payment: await service.confirmPayment(user.id, c.req.valid('param').id) }, 200);
};

const stripeWebhook: AppRouteHandler<Routes['stripeWebhook']> = async (c) => {
  await service.handleStripeWebhook(await c.req.text(), c.req.header('stripe-signature'));
  return c.json({ received: true }, 200);
};

export const handlers = { getPayment, startPayment, payDemo, confirmPayment, stripeWebhook };
