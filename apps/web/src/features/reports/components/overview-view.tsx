'use client';

import { BarChart } from '@/components/bar-chart';
import { PageHeader } from '@/components/layouts/dashboard-shell';
import { ButtonLink } from '@/components/ui/button';
import { NativeSelect } from '@/components/ui/input';
import { ErrorState, Skeleton } from '@/components/ui/misc';
import { CinemaPicker } from '@/features/cinemas/components/cinema-picker';
import { useCinemas } from '@/features/cinemas/hooks/use-cinemas';
import { useReport } from '@/features/reports/hooks/use-report';
import { pluralize } from '@/lib/utils';
import type { Types } from '@/types';
import { clockTime, dayAndMonth, formatUsd, nepalInstant } from '@repo/shared';
import { parseAsInteger, parseAsString, useQueryStates } from 'nuqs';

const PERIODS = [7, 14, 30, 90];

const wholeUsd = (cents: number) => formatUsd(Math.round(cents / 100) * 100);

function ShareTable({ title, rows }: { title: string; rows: Types.Report['movies'] }) {
  const max = Math.max(1, ...rows.map((row) => row.netCents));
  return (
    <section>
      <h2 className="text-lg font-semibold">{title}</h2>
      {rows.length ? (
        <table className="mt-3 w-full text-left">
          <thead className="sr-only">
            <tr>
              <th>Name</th>
              <th>Tickets</th>
              <th>Sales</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-rule border-t">
                <th scope="row" className="py-3 pr-4 font-medium">
                  {row.name}
                  <span
                    className="bg-ink/35 mt-1.5 block h-1.5"
                    style={{ width: `${(row.netCents / max) * 100}%` }}
                  />
                </th>
                <td className="text-ink-soft tabular py-3 pr-4 text-right align-top whitespace-nowrap">
                  {pluralize(row.tickets, 'ticket')}
                </td>
                <td className="tabular py-3 text-right align-top font-semibold">
                  {wholeUsd(row.netCents)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="text-ink-soft mt-3">No sales in this period.</p>
      )}
    </section>
  );
}

function TodayShows({ shows }: { shows: Types.Report['today'] }) {
  return (
    <section>
      <h2 className="text-lg font-semibold">Today&rsquo;s shows</h2>
      {shows.length ? (
        <ul className="mt-3">
          {shows.map((show) => {
            const sold = show.seatsTotal - show.seatsLeft;
            return (
              <li
                key={show.showtimeId}
                className="border-rule grid grid-cols-[4.25rem_minmax(0,1fr)_auto] items-center gap-3 border-t py-2.5"
              >
                <span className="heading tabular text-xl">{clockTime(show.startsAt)}</span>
                <span className="min-w-0">
                  <span className="block truncate font-medium">{show.movieTitle}</span>
                  <span className="text-ink-soft block truncate text-sm">
                    {show.cinemaName}, {show.screenName}
                  </span>
                </span>
                <span className="tabular text-right text-sm">
                  {sold} of {show.seatsTotal}
                  <span aria-hidden className="bg-rule mt-1 block h-1.5 w-20">
                    <span
                      className="bg-ink block h-full"
                      style={{ width: `${(sold / show.seatsTotal) * 100}%` }}
                    />
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="mt-3 space-y-4">
          <p className="text-ink-soft">No films are planned today.</p>
          <ButtonLink href="/admin/showtimes" variant="outline">
            Plan showtimes
          </ButtonLink>
        </div>
      )}
    </section>
  );
}

export function OverviewView() {
  const [{ days, cinema: slug }, setState] = useQueryStates({
    days: parseAsInteger.withDefault(14),
    cinema: parseAsString.withDefault('')
  });
  const { data: cinemas = [] } = useCinemas('manage');
  const cinema = cinemas.find((c) => c.slug === slug);
  const {
    data: report,
    error,
    refetch
  } = useReport(PERIODS.includes(days) ? days : 14, cinema?.id);

  return (
    <>
      <PageHeader
        title="Sales"
        actions={
          <>
            <CinemaPicker
              cinemas={cinemas}
              value={cinema?.slug ?? ''}
              allLabel="All cinemas"
              onChange={(next) => void setState({ cinema: next || null })}
            />
            <NativeSelect
              aria-label="Period"
              value={days}
              className="w-auto"
              onChange={(e) => void setState({ days: Number(e.target.value) })}
            >
              {PERIODS.map((period) => (
                <option key={period} value={period}>
                  Last {period} days
                </option>
              ))}
            </NativeSelect>
          </>
        }
      />
      {error ? <ErrorState message={error.message} onRetry={() => void refetch()} /> : null}
      {!report && !error ? <Skeleton className="h-120" aria-busy /> : null}
      {report ? (
        <div className="grid gap-x-14 gap-y-12 xl:grid-cols-[minmax(0,1fr)_25rem]">
          <div className="min-w-0 space-y-12">
            <div>
              <p className="heading title-xl tabular">{wholeUsd(report.netCents)}</p>
              <p className="text-ink-soft mt-3 max-w-[62ch] text-lg">
                From {pluralize(report.ticketsSold, 'ticket')} in{' '}
                {pluralize(report.bookings, 'booking')}, after refunds. Snacks brought in{' '}
                {wholeUsd(report.snackCents)}.{' '}
                {report.cancelled
                  ? `${pluralize(report.cancelled, 'booking')} ${report.cancelled === 1 ? 'was' : 'were'} cancelled, and ${wholeUsd(report.refundedCents)} went back to customers.`
                  : 'Nothing was cancelled.'}
              </p>
            </div>
            <BarChart
              label="Sales by day"
              format={wholeUsd}
              data={report.daily.map((d) => ({
                key: d.day,
                label: dayAndMonth(nepalInstant(d.day, '12:00')),
                value: d.netCents
              }))}
            />
            <ShareTable title="Films" rows={report.movies} />
            {report.cinemas.length > 1 ? (
              <ShareTable title="Cinemas" rows={report.cinemas} />
            ) : null}
          </div>
          <TodayShows shows={report.today} />
        </div>
      ) : null}
    </>
  );
}
