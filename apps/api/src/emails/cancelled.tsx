import { Text } from '@react-email/components';
import { formatUsd } from '@repo/shared';
import { EmailLayout, emailStyles } from './email-layout';

export type CancelledEmailProps = {
  name: string;
  code: string;
  movieTitle: string;
  when: string;
  reason: string;
  refundCents: number;
};

export default function CancelledEmail(props: CancelledEmailProps) {
  return (
    <EmailLayout preview={`Booking ${props.code} is cancelled`}>
      <Text style={emailStyles.heading}>Your booking is cancelled</Text>
      <Text style={emailStyles.text}>
        {props.name}, booking {props.code} for {props.movieTitle} ({props.when}) is cancelled.{' '}
        {props.reason}
      </Text>
      <Text style={emailStyles.text}>
        Refund: <strong>{formatUsd(props.refundCents)}</strong>
        {props.refundCents > 0 ? '. It goes back to the card you paid with.' : '.'}
      </Text>
    </EmailLayout>
  );
}

CancelledEmail.PreviewProps = {
  name: 'Aarav',
  code: 'NG-7KQ2MX',
  movieTitle: 'The Himalayan Odyssey',
  when: 'Friday 25 December, 18:45',
  reason: 'You cancelled it more than 4 hours before the show.',
  refundCents: 6534
} satisfies CancelledEmailProps;
