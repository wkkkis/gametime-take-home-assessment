# Gametime - Event Page SEO & Crawlability

An event page for the Gametime-style take-home. Focus: rendering strategy,
crawlable HTML, structured data, and practical inventory freshness.

## Running locally

```bash
yarn dev
# http://localhost:3000/events/lakers-vs-warriors-march-20-2026
```

---

## Rendering model

**Hybrid: ISR for stable event content, client-side refresh for live
inventory.**

The two concerns have different requirements and are handled at separate layers:

- **ISR (Incremental Static Regeneration)** handles the event shell — title,
  date, venue, description, and an initial ticket snapshot.
  `generateStaticParams` pre-renders all known events as static HTML at build
  time. `export const revalidate = 300` tells Next.js to regenerate in the
  background every 5 minutes. The page is served from the CDN edge on every
  request.
- **Client-side refresh** handles inventory freshness. After the page loads,
  `LiveInventory` fetches `/api/events/[slug]/inventory` and updates the ticket
  list. This keeps prices current without forcing a server render on every
  visit.

The split matters: event metadata changes rarely (or never) and should be cached
aggressively. Inventory can change by the minute and benefits from a live fetch.
Coupling them forces the wrong tradeoff in either direction.

**Why ISR and not pure CSR?**

A fully client-rendered page sends a near-empty HTML document to the browser.
JavaScript has to download, parse, execute, and finish a data fetch before any
meaningful content is visible. Googlebot does execute JavaScript, but it does so
asynchronously — pages are queued for a second-wave render, which can take days.
For a competitive query like "Lakers vs Warriors tickets March 20", you cannot
afford to wait. The meaningful content — event title, date, venue, ticket prices
— must be in the initial HTML response, not produced by JavaScript after the
fact. Pure CSR is a ranking disadvantage by design.

**Why ISR and not fully dynamic SSR on every request?**

`force-dynamic` re-renders the entire page on every request. For an event page,
the title, date, venue, and description never change. Hitting the server on
every request just to serve identical content that could have been edge-cached
is wasteful at scale. ISR gets you the best of both: the page is served from the
CDN edge (fast), the static HTML is periodically refreshed (accurate enough for
event metadata), and any remaining freshness requirement for live pricing is
handled at the inventory layer.

---

## What Googlebot sees

When Googlebot fetches `GET /events/lakers-vs-warriors-march-20-2026`, the raw
HTML response contains — without executing any JavaScript:

- `<title>Lakers vs Warriors Tickets – March 20, 2026 | Gametime</title>`
- `<meta name="description">` with venue and city
- Canonical `<link>` and Open Graph tags
- Two `<script type="application/ld+json">` blocks (SportsEvent +
  BreadcrumbList)
- `<h1>Lakers vs Warriors</h1>`
- `<time datetime="2026-03-20T19:30:00-07:00">` with the human-readable date and
  time
- `<address>` with venue name and city/state
- A `<ul>` of ticket offers: section, row, quantity, price, and availability
  status — all as plain text in `<li>` elements
- Semantic page landmarks: `<main>`, `<article>`, `<header>`, `<section>`,
  `<nav>`

Disable JavaScript in your browser. The page is fully readable.

**What changes after hydration**

`LiveInventory` is a `"use client"` component, but Next.js server-renders it
using the `inventory` prop — so the initial HTML already contains a full ticket
list. After React hydrates, `useEffect` fires, fetches
`/api/events/[slug]/inventory`, and updates the prices and availability in
place. A "Updated at HH:MM" label appears. The event header, description, venue,
and structured data do not change.

The SEO-critical content — event details, venue, ticket offers — is fully
present in the initial HTML response. The page is crawlable and indexable
without requiring JavaScript execution. The client-side refresh is an
enhancement for live users, not a dependency for discoverability.

---

## Structured data

Both schemas are in `src/lib/schema.ts` and injected as
`<script type="application/ld+json">` in the Server Component — present in raw
HTML, no JS needed.

### `SportsEvent`

```
@type: SportsEvent
eventStatus: EventScheduled           ← required for Google Event rich results
eventAttendanceMode: OfflineEvent...  ← required for Google Event rich results
name, description, startDate, doorTime, sport, image, url
location → Place → PostalAddress
performer → [SportsTeam, SportsTeam]
organizer → Organization (NBA)
offers → [Offer] per available section
  each Offer: price, priceCurrency, availability (schema.org URL form), seller
```

**What signals this sends:** Google can surface this event in the Events rich
result in search, showing the date, venue, and ticket availability directly in
the SERP. The `SportsEvent` type lets Google understand this is a sports
matchup. The `Offer` nodes with `availability` tell Google tickets are
purchasable, which qualifies the page for ticket-related rich results. Without
`eventStatus` and `eventAttendanceMode`, the schema is valid per spec but Google
silently skips the rich snippet.

### `BreadcrumbList`

Three items: Home → NBA Tickets → event page. Mirrors the visible `<nav>`
breadcrumb. Sends a signal to Google about the site's hierarchy and enables the
breadcrumb path in the SERP snippet.

The JSON-LD values are run through a unicode-escape function (`jsonLd()`) before
injection to prevent any `</script>` sequence in event data from breaking out of
the script tag.

---

## How stale inventory is handled

| Layer                                                   | What it does                                                                              |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `initialInventory`                                      | A static snapshot used in the server render and as the initial client state               |
| ISR `revalidate = 300`                                  | Regenerates the server-rendered snapshot every 5 minutes                                  |
| `LiveInventory` (client)                                | Initialises from the server snapshot (no loading flash), then fetches fresh data on mount |
| `GET /api/events/[slug]/inventory`                      | Returns `getFreshInventory()` — in production, a live ticketing-service call              |
| `Cache-Control: s-maxage=30, stale-while-revalidate=60` | API route: CDN absorbs traffic spikes with slightly-stale data, but not indefinitely      |

Crawlers always get real inventory in the initial HTML. Live users get updated
pricing seconds after the page loads, without it affecting first paint. The two
concerns — crawlability and freshness — are handled independently at the right
layer.

---

## Tradeoffs

**Static `initialInventory` instead of a live server-side fetch.** In production
the Server Component would call the ticketing service at render time (with
caching via React's `cache()`) so the server-rendered HTML reflects actual
pricing. Here it's a constant, which keeps the demo focused on the architecture
rather than async data plumbing.

**Single fetch on mount, no polling.** Sufficient to demonstrate the pattern.
For a high-demand event approaching tip-off, polling every 30–60 seconds or a
WebSocket connection would be appropriate.

**`[slug]` route with one registered event.** The dynamic routing,
`generateStaticParams`, `generateMetadata`, and `notFound()` handling are all
wired up exactly as they would be in production. Adding more events is a
one-line change to the `ALL_EVENTS` array in `event-data.ts`.

---

## What I'd do differently with more time

- **Live server-side inventory fetch** — replace the static snapshot with a real
  `fetch()` in the Server Component, wrapped in `React.cache()` to deduplicate
  within a single render, so the server HTML is always current at the ISR
  interval.
- **`<Suspense>` boundary around `LiveInventory`** — stream the ticket section
  independently so the event shell is delivered immediately even if the
  inventory call is slow.
- **`next/image`** for the event hero with proper `sizes`, `priority`, and a
  blur placeholder.
- **Base URL from environment** — `NEXT_PUBLIC_BASE_URL` instead of the
  hardcoded `gametime.co` domain in event data and schema.
- **`robots.txt` and `sitemap.xml`** — both are trivially generated in Next.js
  App Router via file conventions; they should exist for any real deployment.

---

## File structure

```
src/
  app/
    page.tsx                          # Home (links to events)
    globals.css                       # Base styles only
    nba-tickets/
      page.tsx                        # Category stub — satisfies breadcrumb hierarchy
    events/[slug]/
      page.tsx                        # Event page — ISR, generateStaticParams,
                                      # generateMetadata, semantic HTML, JSON-LD
      not-found.tsx                   # Shown for unknown slugs via notFound()
    api/events/[slug]/inventory/
      route.ts                        # Inventory endpoint (params is a Promise in Next.js 16)
  components/
    live-inventory.tsx                # "use client" — inventory refresh post-hydration
  lib/
    event-data.ts                     # Event type, mock data, getEventBySlug/getAllEvents
    inventory-data.ts                 # TicketOffer type, INVENTORY store,
                                      # getInitialInventoryBySlug/getFreshInventoryBySlug
    schema.ts                         # JSON-LD builders (SportsEvent, BreadcrumbList)
```
