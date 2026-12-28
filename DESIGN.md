# NextGen Cinema design

## Idea

It should look and work like a real cinema's booking site. The layout follows what QFX, BigMovies, Event Cinemas, Everyman and Alamo Drafthouse share: a black header with a cinema picker, a large film banner, a quick booking bar, a poster grid, and showtimes as buttons. An earlier letter-board concept was dropped because Ronit found it too designed. Do not bring back a theme or a metaphor.

## Colour

Tokens live in `apps/web/src/app/globals.css`.

| Token                             | Value                  | Use                                     |
| --------------------------------- | ---------------------- | --------------------------------------- |
| `paper`, `mist`                   | `#ffffff`, `#f3f3f4`   | Pages and quiet panels                  |
| `ink`, `ink-soft`, `ink-mute`     | `#17181a` to `#63666c` | Text                                    |
| `red`                             | `#d0111b`              | The logo, the main action, chosen seats |
| `night`, `night-2`, `night-rule`  | `#111214` to `#383b41` | Header, footer, film banner, booking    |
| `standard`, `premium`, `recliner` | grey, blue, gold       | Seat classes only                       |
| `good`, `warn`                    | green, amber           | Staff states                            |

## Type

- **Inter** (`font-sans`) for everything, including the titles on posters. Ronit chose it. The `heading` utility with `title-xl`, `title-lg` and `title-md` for titles.
- Sizes are set in `globals.css`. Use the named steps (`text-xs` to `text-4xl`), never sizes in brackets.
- `card` is a white box with a fine grey border and 12px corners. Add `card-hover` when the whole card opens something. `panel` is the grey version for summaries and notes.
- Times, prices and seat numbers use `tabular`.

## Pieces

- `components/layouts/site-header.tsx`: the header. The chosen cinema is remembered (`hooks/use-my-cinema.ts`) and comes first in every list of times.
- `features/platform/components/film-banner.tsx` and `quick-book.tsx`: the top of the home page.
- `features/movies/components/film-card.tsx`: poster, facts and Book now. Used in every film grid, five across on a wide screen. The button is outlined and fills red with the card's hover, so a grid is not a wall of red.
- Film and cinema pages open with the picture filling a dark band, and the title, facts and main action on top of it.
- `components/ui/photo.tsx`: every picture. A film without a working poster shows its title instead.
- `features/showtimes/components/seat-map.tsx` and `seat-view.tsx`: numbered seats, and the screen as seen from the chosen seat.
- `features/bookings/components/ticket.tsx`: the ticket with its QR code.

## Motion

A short opening with the name, once per tab (`components/brand/intro.tsx`). Every new page fades in, lists arrive card by card (`stagger`), loading blocks shimmer, and a red line runs across the top while a page loads. Everything else answers the person using it (150 to 250ms). Reduced motion goes straight to the end state.

## Rules

- No small labels above headings, icon-card rows, gradient text, glass, number strips or purple.
- 4px corners on controls, 6px on panels.
- Buttons say what happens. Never invent ratings, prices or customer numbers.
- The staff area is a work tool: white ground, tables, and the day planner.
