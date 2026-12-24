import type { TicketDetails } from '@/documents/ticket-pdf';
import { Button, Column, Img, Row, Section, Text } from '@react-email/components';
import { formatUsd } from '@repo/shared';
import { EmailLayout, emailStyles } from './email-layout';

export type TicketEmailProps = TicketDetails & {
  name: string;
  ticketUrl: string;
  qrSrc: string;
};

export default function TicketEmail(props: TicketEmailProps) {
  return (
    <EmailLayout
      preview={`${props.movieTitle}, ${props.day} at ${props.time}. Seats ${props.seats.join(', ')}`}
    >
      <Text style={emailStyles.heading}>{props.movieTitle}</Text>
      <Text style={emailStyles.text}>
        {props.name}, your booking is confirmed. Show this code at the door. Your ticket is also
        attached as a PDF.
      </Text>
      <Section style={{ textAlign: 'center', padding: '4px 0 20px' }}>
        <Img
          src={props.qrSrc}
          width="220"
          height="220"
          alt={`QR code for booking ${props.code}`}
          style={{ margin: '0 auto', border: '1px solid #dcdde0' }}
        />
        <Text style={{ ...emailStyles.heading, fontSize: '24px', margin: '12px 0 0' }}>
          {props.code}
        </Text>
      </Section>
      <Row>
        <Column style={{ width: '50%', verticalAlign: 'top' }}>
          <Text style={emailStyles.label}>Starts</Text>
          <Text style={emailStyles.value}>
            {props.time}
            <br />
            {props.day}
          </Text>
        </Column>
        <Column style={{ width: '50%', verticalAlign: 'top' }}>
          <Text style={emailStyles.label}>Seats</Text>
          <Text style={emailStyles.value}>
            {props.seats.join(', ')}
            <br />
            {props.screenName}
          </Text>
        </Column>
      </Row>
      <Text style={emailStyles.label}>Cinema</Text>
      <Text style={emailStyles.value}>
        {props.cinemaName}
        <br />
        {props.cinemaAddress}
      </Text>
      {props.snacks.length ? (
        <>
          <Text style={emailStyles.label}>Snacks: {props.snackHandover}</Text>
          {props.snacks.map((snack) => (
            <Text
              key={`${snack.name}-${snack.detail}`}
              style={{ ...emailStyles.text, margin: '0 0 4px' }}
            >
              {snack.qty} x {snack.name} ({snack.detail})
            </Text>
          ))}
        </>
      ) : null}
      <Text style={{ ...emailStyles.text, margin: '18px 0' }}>
        Total paid: <strong>{formatUsd(props.totalCents)}</strong>
      </Text>
      <Button href={props.ticketUrl} style={emailStyles.button}>
        Open your ticket
      </Button>
    </EmailLayout>
  );
}

TicketEmail.PreviewProps = {
  name: 'Aarav',
  code: 'NG-7KQ2MX',
  movieTitle: 'The Himalayan Odyssey',
  certificate: 'PG',
  cinemaName: 'NextGen City Center',
  cinemaAddress: 'Level 4, CG Landmark Mall, Bharatpur',
  screenName: 'Audi 1',
  day: 'Friday 25 December',
  time: '18:45',
  seats: ['G5', 'G6'],
  snacks: [{ qty: 1, name: 'Signature Caramel Tub', detail: 'Large tub, Golden caramel' }],
  snackHandover: 'brought to your seat',
  totalCents: 6534,
  ticketUrl: 'http://localhost:3700/tickets/demo',
  qrSrc: 'https://react.email/static/logo-without-background.png'
} satisfies TicketEmailProps;
