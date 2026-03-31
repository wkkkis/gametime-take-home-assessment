'use client'

import { useEffect, useState } from 'react'

import type { TicketOffer, AvailabilityStatus } from '@/lib/inventory-data'

interface Props {
	initialInventory: TicketOffer[]
	slug: string
}

const LABEL: Record<AvailabilityStatus, string> = {
	InStock: 'Available',
	LimitedAvailability: 'Limited',
	SoldOut: 'Sold Out'
}

const BADGE: Record<AvailabilityStatus, string> = {
	InStock: 'bg-green-100 text-green-700',
	LimitedAvailability: 'bg-yellow-100 text-yellow-700',
	SoldOut: 'bg-gray-100 text-gray-700'
}

export default function LiveInventory({ initialInventory, slug }: Props) {
	// Initialise from the server-rendered snapshot - no loading flash.
	const [inventory, setInventory] = useState<TicketOffer[]>(initialInventory)
	const [lastFetched, setLastFetched] = useState<string | null>(null)

	useEffect(() => {
		let cancelled = false

		async function refresh() {
			try {
				const res = await fetch(`/api/events/${slug}/inventory`)
				if (!res.ok) return
				const data: TicketOffer[] = await res.json()
				if (!cancelled) {
					setInventory(data)
					setLastFetched(
						new Date().toLocaleTimeString([], {
							hour: '2-digit',
							minute: '2-digit'
						})
					)
				}
			} catch {
				// Fall back silently to the server-rendered snapshot.
			}
		}

		refresh()
		return () => {
			cancelled = true
		}
	}, [slug])

	return (
		<section aria-label="Ticket availability">
			<div className="flex items-baseline justify-between mb-3">
				<h2 className="text-xl font-bold">Tickets</h2>
				<p className="text-xs text-gray-400 dark:text-white">
					{lastFetched
						? `Updated at ${lastFetched}`
						: 'Prices and availability may change'}
				</p>
			</div>

			<ul
				role="list"
				className="divide-y divide-gray-100 border border-gray-200 rounded-md overflow-hidden"
			>
				{inventory.map(ticket => (
					<li
						key={ticket.id}
						className="flex items-center justify-between px-4 py-3 bg-white text-black"
					>
						<div className="flex flex-col">
							<span className="text-sm font-medium">{ticket.section}</span>
							<span className="text-xs0">Row {ticket.row}</span>
						</div>

						<div className="flex items-center gap-3 text-sm">
							<span className="text-xs">
								{ticket.quantity} {ticket.quantity === 1 ? 'ticket' : 'tickets'}
							</span>
							<span
								className={`text-xs font-semibold px-2 py-0.5 rounded ${BADGE[ticket.availability]}`}
							>
								{LABEL[ticket.availability]}
							</span>
							<span className="font-bold">
								${ticket.price.toLocaleString()}
								<span className="font-normal text-xs"> ea</span>
							</span>
						</div>
					</li>
				))}
			</ul>
		</section>
	)
}
