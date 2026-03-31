import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import Link from 'next/link'

import LiveInventory from '@/components/live-inventory'

import { buildEventSchema, buildBreadcrumbSchema } from '@/lib/schema'
import { getInitialInventoryBySlug } from '@/lib/inventory-data'
import { getEventBySlug, getAllEvents } from '@/lib/event-data'

import { eventTime, longDate, shortDate } from '@/shared/helpers/dates'
import { jsonLd } from '@/shared/helpers/string'

// ISR: pre-render all known events at build time, regenerate every 5 minutes.
// Stable event content (title, venue, description) is served from the CDN edge.
// Live inventory freshness is handled separately by the client-side refresh layer.
export const revalidate = 300

export function generateStaticParams() {
	return getAllEvents().map(event => ({ slug: event.slug }))
}

// ── Metadata ─────────────────────────────────────────────────────────────────

export async function generateMetadata({
	params
}: {
	params: Promise<{ slug: string }>
}): Promise<Metadata> {
	const { slug } = await params
	const event = getEventBySlug(slug)
	if (!event) return {}

	return {
		title: `${event.title} Tickets – ${shortDate(event.startDate)} | Gametime`,
		description: `Buy ${event.title} tickets for ${shortDate(event.startDate)} at ${event.venue.name} in ${event.venue.city}. Find the best seats and prices. Last-minute deals available.`,
		alternates: { canonical: event.canonicalUrl },
		openGraph: {
			title: `${event.title} Tickets – ${shortDate(event.startDate)}`,
			description: `${event.venue.name}, ${event.venue.city}. Find the best seats and prices.`,
			url: event.canonicalUrl,
			siteName: 'Gametime',
			type: 'website'
		},
		twitter: {
			card: 'summary',
			title: `${event.title} Tickets – ${shortDate(event.startDate)}`,
			description: `${event.venue.name}, ${event.venue.city}.`
		}
	}
}

// ── Page ─────────────────────────────────────────────────────────────────────

export default async function EventPage({
	params
}: {
	params: Promise<{ slug: string }>
}) {
	const { slug } = await params
	const event = getEventBySlug(slug)
	if (!event) notFound()

	// Inventory is keyed by slug. The same snapshot populates the server HTML
	// and seeds the client component's initial state — no loading flash.
	const inventory = getInitialInventoryBySlug(slug)

	return (
		<>
			{/* JSON-LD – present in raw HTML; crawlers read this without executing JS */}
			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{
					__html: jsonLd(buildEventSchema(event, inventory))
				}}
			/>
			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{
					__html: jsonLd(buildBreadcrumbSchema(event))
				}}
			/>

			<main className="max-w-2xl mx-auto px-4 py-8">
				<nav
					aria-label="Breadcrumb"
					className="mb-8"
				>
					<ol className="flex flex-wrap items-center gap-1.5 text-sm text-gray-500 list-none p-0 m-0">
						<li>
							<Link
								href="/"
								className="hover:text-gray-900 dark:hover:text-white transition-colors"
							>
								Gametime
							</Link>
						</li>
						<li aria-hidden="true">›</li>
						<li>
							<Link
								href="/nba-tickets"
								className="hover:text-gray-900 dark:hover:text-white transition-colors"
							>
								NBA Tickets
							</Link>
						</li>
						<li aria-hidden="true">›</li>
						<li
							aria-current="page"
							className="text-gray-900 dark:text-white"
						>
							{event.title}
						</li>
					</ol>
				</nav>

				<article>
					<header className="pb-6 mb-6 border-b border-gray-200">
						<h1 className="text-3xl font-bold tracking-tight mb-1">
							{event.title}
						</h1>
						<p className="text-gray-500 mb-4">{event.subtitle}</p>

						<div className="space-y-1 text-sm">
							<time
								dateTime={event.startDate}
								className="block font-medium"
							>
								{longDate(event.startDate)} · {eventTime(event.startDate)}
							</time>
							<address className="not-italic text-gray-500">
								{event.venue.name} · {event.venue.city}, {event.venue.state}
							</address>
						</div>
					</header>

					<section
						aria-label="About this event"
						className="mb-8"
					>
						<p className="text-gray-600 dark:text-white leading-relaxed">
							{event.description}
						</p>
					</section>

					{/*
						LiveInventory is a Client Component, but Next.js server-renders it
						using the inventory prop — crawlers see a full ticket list in the
						initial HTML with no JS required. After hydration it fetches fresh
						inventory and updates in place.
					*/}
					<LiveInventory
						initialInventory={inventory}
						slug={slug}
					/>
				</article>
			</main>
		</>
	)
}
