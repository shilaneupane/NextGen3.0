import { env } from '@/config/env.config';
import { renderTicketPdf, type TicketDetails } from '@/documents/ticket-pdf';
import CancelledEmail, { type CancelledEmailProps } from '@/emails/cancelled';
import TicketEmail, { type TicketEmailProps } from '@/emails/ticket';
import WelcomeEmail from '@/emails/welcome';
import { OUTBOX_DIR } from '@/lib/constants';
import { logger } from '@/lib/logger';
import { render } from '@react-email/components';
import { isSampleEmail } from '@repo/shared';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import nodemailer from 'nodemailer';
import QRCode from 'qrcode';
import type { ReactElement } from 'react';
import { Resend } from 'resend';

type InlineImage = { cid: string; filename: string; content: Buffer };
type Attachment = { filename: string; content: Buffer };
type Message = {
  to: string;
  subject: string;
  element: ReactElement;
  images?: InlineImage[];
  files?: Attachment[];
};

/** `previewUrl` is set only when no email service is connected and the message was saved to a file. */
export type MailResult = { delivered: boolean; previewUrl: string | null };

const resend = env.mailProvider === 'resend' ? new Resend(env.RESEND_API_KEY) : null;
const smtp =
  env.mailProvider === 'smtp'
    ? nodemailer.createTransport({
        host: env.SMTP_HOST,
        port: env.SMTP_PORT,
        secure: env.SMTP_PORT === 465,
        requireTLS: env.SMTP_PORT !== 465,
        auth: { user: env.SMTP_USER, pass: env.SMTP_PASS }
      })
    : null;

/** `MAIL_FROM` may be a plain address, or a name with an address in angle brackets. */
const sender = env.MAIL_FROM?.includes('<')
  ? env.MAIL_FROM
  : `NextGen Cinema <${env.MAIL_FROM ?? ''}>`;

const saveToOutbox = async (subject: string, html: string, images: InlineImage[]) => {
  if (env.isProduction) return null;
  const page = images.reduce(
    (body, image) =>
      body.replaceAll(
        `cid:${image.cid}`,
        `data:image/png;base64,${image.content.toString('base64')}`
      ),
    html
  );
  const name = `${Date.now()}-${subject
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 60)}.html`;
  const folder = path.resolve(process.cwd(), OUTBOX_DIR);
  await mkdir(folder, { recursive: true });
  await writeFile(path.join(folder, name), page);
  return `${env.API_URL}/${OUTBOX_DIR}/${name}`;
};

const send = async ({
  to,
  subject,
  element,
  images = [],
  files = []
}: Message): Promise<MailResult> => {
  try {
    const [html, text] = await Promise.all([render(element), render(element, { plainText: true })]);
    const isSample = isSampleEmail(to);
    if (smtp && !isSample) {
      await smtp.sendMail({
        from: sender,
        to,
        subject,
        html,
        text,
        attachments: [...images, ...files]
      });
      return { delivered: true, previewUrl: null };
    }
    if (resend && !isSample) {
      const { error } = await resend.emails.send({
        from: sender,
        to,
        subject,
        html,
        text,
        attachments: [
          ...images.map((i) => ({
            filename: i.filename,
            content: i.content,
            contentId: i.cid
          })),
          ...files
        ]
      });
      if (error) throw new Error(error.message);
      return { delivered: true, previewUrl: null };
    }
    const previewUrl = await saveToOutbox(subject, html, images);
    logger.info({ subject, previewUrl }, 'Message saved to the outbox, not sent');
    return { delivered: false, previewUrl };
  } catch (error) {
    logger.error({ err: error, subject }, 'Email was not sent');
    return { delivered: false, previewUrl: null };
  }
};

export const sendWelcomeEmail = ({ to, name }: { to: string; name: string }) =>
  send({
    to,
    subject: 'Your NextGen Cinema account is ready',
    element: WelcomeEmail({ name, moviesUrl: `${env.FRONTEND_URL}/movies` })
  });

const ticketQr = (ticketToken: string) =>
  QRCode.toBuffer(ticketToken, { width: 480, margin: 2, errorCorrectionLevel: 'M' });

export const createTicketPdf = async (ticketToken: string, ticket: TicketDetails) =>
  renderTicketPdf(ticket, await ticketQr(ticketToken));

export const sendTicketEmail = async (
  to: string,
  ticketToken: string,
  props: Omit<TicketEmailProps, 'qrSrc'>
) => {
  const qr = await ticketQr(ticketToken);
  // A ticket without its PDF is still a ticket, so a problem there must not stop the email.
  const pdf = await renderTicketPdf(props, qr).catch((error: unknown) => {
    logger.error({ err: error, code: props.code }, 'The PDF ticket was not made');
    return null;
  });
  return send({
    to,
    subject: `Your ticket for ${props.movieTitle}, ${props.time} (${props.code})`,
    element: TicketEmail({ ...props, qrSrc: 'cid:ticket-qr' }),
    images: [{ cid: 'ticket-qr', filename: `${props.code}.png`, content: qr }],
    files: pdf ? [{ filename: `NextGen-ticket-${props.code}.pdf`, content: pdf }] : []
  });
};

export const sendCancelledEmail = (to: string, props: CancelledEmailProps) =>
  send({ to, subject: `Booking ${props.code} is cancelled`, element: CancelledEmail(props) });
