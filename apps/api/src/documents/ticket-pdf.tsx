import { logger } from '@/lib/logger';
import {
  Document,
  Font,
  Image,
  Page,
  renderToBuffer,
  StyleSheet,
  Text,
  View
} from '@react-pdf/renderer';
import { formatUsd } from '@repo/shared';
import { createRequire } from 'node:module';
import type { ReactNode } from 'react';

export type TicketDetails = {
  code: string;
  movieTitle: string;
  certificate: string;
  cinemaName: string;
  cinemaAddress: string;
  screenName: string;
  day: string;
  time: string;
  seats: string[];
  snacks: { qty: number; name: string; detail: string }[];
  snackHandover: string;
  totalCents: number;
};

const require = createRequire(import.meta.url);

/** Inter like the website, with a second font for titles and names written in Devanagari. */
const loadFonts = () => {
  try {
    const inter = {
      400: require.resolve('@fontsource/inter/files/inter-latin-400-normal.woff'),
      700: require.resolve('@fontsource/inter/files/inter-latin-700-normal.woff')
    };
    const interExt = {
      400: require.resolve('@fontsource/inter/files/inter-latin-ext-400-normal.woff'),
      700: require.resolve('@fontsource/inter/files/inter-latin-ext-700-normal.woff')
    };
    const nepali = {
      400: require.resolve('@fontsource/noto-sans-devanagari/files/noto-sans-devanagari-devanagari-400-normal.woff'),
      700: require.resolve('@fontsource/noto-sans-devanagari/files/noto-sans-devanagari-devanagari-700-normal.woff')
    };
    for (const [family, files] of Object.entries({ Inter: inter, InterExt: interExt, nepali })) {
      Font.register({
        family,
        fonts: [
          { src: files[400], fontWeight: 400 },
          { src: files[700], fontWeight: 700 }
        ]
      });
    }
    return ['Inter', 'InterExt', 'nepali'];
  } catch (error) {
    logger.warn({ err: error }, 'The ticket fonts were not found, so the PDF uses Helvetica');
    return ['Helvetica'];
  }
};

const fontFamily = loadFonts();
Font.registerHyphenationCallback((word) => [word]);

const colour = {
  ink: '#17181a',
  soft: '#55585f',
  rule: '#dcdde0',
  night: '#111214',
  red: '#d0111b'
};

const styles = StyleSheet.create({
  page: {
    paddingBottom: 56,
    fontFamily,
    fontSize: 11,
    lineHeight: 1.45,
    color: colour.ink,
    backgroundColor: '#fff'
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colour.night,
    color: '#fff',
    paddingVertical: 16,
    paddingHorizontal: 48,
    fontSize: 15,
    lineHeight: 1.3,
    fontWeight: 700
  },
  brand: {
    marginLeft: 5,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 3,
    backgroundColor: colour.red
  },
  body: { paddingHorizontal: 48, paddingTop: 30 },
  title: { marginBottom: 3, fontSize: 26, lineHeight: 1.25, fontWeight: 700, letterSpacing: -0.4 },
  soft: { color: colour.soft },
  box: { marginTop: 16, border: `1pt solid ${colour.rule}`, borderRadius: 8 },
  row: { flexDirection: 'row' },
  cell: { flex: 1, paddingVertical: 10, paddingHorizontal: 14 },
  snacks: { paddingVertical: 10, paddingHorizontal: 14 },
  divider: { borderTop: `1pt solid ${colour.rule}` },
  strong: { marginVertical: 1, fontSize: 15, lineHeight: 1.4, fontWeight: 700 },
  entry: { marginTop: 18, alignItems: 'center' },
  qr: { width: 200, height: 200 },
  code: { fontSize: 18, lineHeight: 1.4, fontWeight: 700, letterSpacing: 0.6 },
  footer: { position: 'absolute', left: 48, right: 48, bottom: 28, fontSize: 8, color: colour.soft }
});

function Cell({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <View style={styles.cell}>
      <Text style={styles.soft}>{label}</Text>
      <Text style={styles.strong}>{value}</Text>
      {note ? <Text style={styles.soft}>{note}</Text> : null}
    </View>
  );
}

function Line({ children }: { children: ReactNode }) {
  return <View style={[styles.row, styles.divider]}>{children}</View>;
}

function TicketPdf({ ticket, qr }: { ticket: TicketDetails; qr: Buffer }) {
  return (
    <Document title={`Ticket ${ticket.code}`} author="NextGen Cinema">
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text>NextGen</Text>
          <Text style={styles.brand}>Cinema</Text>
        </View>
        <View style={styles.body}>
          <Text style={styles.title}>{ticket.movieTitle}</Text>
          <Text style={styles.soft}>
            {ticket.certificate ? `Certificate ${ticket.certificate}` : ''}
          </Text>
          <View style={styles.box}>
            <View style={styles.row}>
              <Cell label="Starts" value={ticket.time} note={ticket.day} />
              <Cell
                label={ticket.seats.length === 1 ? 'Seat' : 'Seats'}
                value={ticket.seats.join(', ')}
                note={ticket.screenName}
              />
            </View>
            <Line>
              <Cell label="Cinema" value={ticket.cinemaName} note={ticket.cinemaAddress} />
            </Line>
          </View>
          <View style={styles.entry} wrap={false}>
            <Image src={{ data: qr, format: 'png' }} style={styles.qr} />
            <Text style={styles.code}>{ticket.code}</Text>
            <Text style={styles.soft}>Show this code at the door. It works once.</Text>
          </View>
          {ticket.snacks.length ? (
            <View style={[styles.box, styles.snacks]}>
              <Text style={styles.soft}>Snacks, {ticket.snackHandover}</Text>
              {ticket.snacks.map((snack) => (
                <Text key={`${snack.name}-${snack.detail}`}>
                  {snack.qty} x {snack.name} ({snack.detail})
                </Text>
              ))}
            </View>
          ) : null}
        </View>
        <Text style={styles.footer} fixed>
          Total paid {formatUsd(ticket.totalCents)}. All times are Nepal time.
        </Text>
      </Page>
    </Document>
  );
}

export const renderTicketPdf = (ticket: TicketDetails, qr: Buffer) =>
  renderToBuffer(<TicketPdf ticket={ticket} qr={qr} />);
