import { Body, Container, Head, Hr, Html, Preview, Section, Text } from '@react-email/components';
import type { ReactNode } from 'react';

const ink = '#111214';

export const emailStyles = {
  heading: {
    fontFamily: 'Inter, Helvetica, Arial, sans-serif',
    fontSize: '30px',
    lineHeight: '34px',
    fontWeight: 700,
    color: ink,
    margin: '0 0 14px'
  },
  text: { fontSize: '16px', lineHeight: '25px', color: ink, margin: '0 0 14px' },
  label: { fontSize: '13px', lineHeight: '18px', color: '#55585f', margin: '0' },
  value: { fontSize: '17px', lineHeight: '23px', fontWeight: 700, color: ink, margin: '0 0 14px' },
  muted: { fontSize: '13px', lineHeight: '20px', color: '#55585f', margin: '0' },
  button: {
    backgroundColor: '#d0111b',
    color: '#ffffff',
    padding: '13px 22px',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: 700,
    textDecoration: 'none',
    display: 'inline-block'
  }
} as const;

export function EmailLayout({ preview, children }: { preview: string; children: ReactNode }) {
  return (
    <Html lang="en">
      <Head />
      <Preview>{preview}</Preview>
      <Body
        style={{
          backgroundColor: '#f1f1f2',
          fontFamily: 'Inter, Helvetica, Arial, sans-serif',
          margin: 0,
          padding: '28px 12px'
        }}
      >
        <Container
          style={{
            maxWidth: '560px',
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            border: '1px solid #dcdde0'
          }}
        >
          <Section
            style={{
              backgroundColor: '#111214',
              padding: '18px 32px',
              borderRadius: '11px 11px 0 0'
            }}
          >
            <Text
              style={{
                ...emailStyles.heading,
                fontSize: '22px',
                lineHeight: '26px',
                color: '#ffffff',
                margin: 0
              }}
            >
              NextGen Cinema
            </Text>
          </Section>
          <Section style={{ padding: '32px' }}>{children}</Section>
          <Hr
            style={{ borderColor: '#dcdde0', margin: '0 auto', width: '496px', maxWidth: '88%' }}
          />
          <Text style={{ ...emailStyles.muted, padding: '16px 32px 28px' }}>
            You are getting this because of your NextGen Cinema account.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}
