import type { Metadata } from 'next'
import Link from 'next/link'

import { getAllEvents } from '@/lib/event-data'

export const metadata: Metadata = {
	title: 'NBA Tickets | Gametime',
	description:
		'Find last-minute NBA tickets. Browse upcoming games and buy seats near you.'
}

export default function NBATicketsPage() {
	const events = getAllEvents().filter(e => e.sport === 'Basketball')

	return (
		<main className="max-w-2xl mx-auto px-4 py-8">
			<nav
				aria-label="Breadcrumb"
				className="mb-8"
			>
				<ol className="flex items-center gap-1.5 text-sm text-gray-500 list-none p-0 m-0">
					<li>
						<Link
							href="/"
							className="hover:text-gray-900 transition-colors"
						>
							Gametime
						</Link>
					</li>
					<li aria-hidden="true">›</li>
					<li
						aria-current="page"
						className="text-gray-900 dark:text-white"
					>
						NBA Tickets
					</li>
				</ol>
			</nav>

			<h1 className="text-3xl font-bold tracking-tight mb-6">NBA Tickets</h1>

			<ul
				role="list"
				className="divide-y divide-gray-100 border border-gray-200 rounded-md overflow-hidden"
			>
				{events.map(event => (
					<li key={event.slug}>
						<Link
							href={`/events/${event.slug}`}
							className="flex flex-col px-4 py-3 hover:bg-gray-50 transition-colors"
						>
							<span className="font-medium">{event.title}</span>
							<span className="text-sm text-gray-500">{event.subtitle}</span>
						</Link>
					</li>
				))}
			</ul>
		</main>
	)
}
