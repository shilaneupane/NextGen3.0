import { Button, Text } from '@react-email/components';
import { EmailLayout, emailStyles } from './email-layout';

export type WelcomeEmailProps = { name: string; moviesUrl: string };

export default function WelcomeEmail({ name, moviesUrl }: WelcomeEmailProps) {
  return (
    <EmailLayout preview="Your account is ready">
      <Text style={emailStyles.heading}>Welcome, {name}</Text>
      <Text style={emailStyles.text}>
        Your account is ready. Pick a film, choose your seats and order snacks. We send the ticket
        to this address after you pay.
      </Text>
      <Button href={moviesUrl} style={emailStyles.button}>
        See what's on
      </Button>
    </EmailLayout>
  );
}

WelcomeEmail.PreviewProps = { name: 'Aarav', moviesUrl: 'http://localhost:3700/movies' };
