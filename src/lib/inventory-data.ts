export type AvailabilityStatus = 'InStock' | 'LimitedAvailability' | 'SoldOut'

export interface TicketOffer {
	id: string
	section: string
	row: string
	quantity: number
	price: number
	currency: string
	availability: AvailabilityStatus
}

// Per-event inventory store. In production this would be a database or
// ticketing-service call keyed by event slug.
const INVENTORY: Record<string, TicketOffer[]> = {
	'lakers-vs-warriors-march-20-2026': [
		{ id: 't1', section: 'Floor A', row: '3', quantity: 2, price: 489, currency: 'USD', availability: 'LimitedAvailability' },
		{ id: 't2', section: 'Lower 114', row: '8', quantity: 4, price: 285, currency: 'USD', availability: 'InStock' },
		{ id: 't3', section: 'Lower 101', row: '12', quantity: 2, price: 312, currency: 'USD', availability: 'InStock' },
		{ id: 't4', section: 'Upper 310', row: '5', quantity: 6, price: 95, currency: 'USD', availability: 'InStock' },
		{ id: 't5', section: 'Lower 108', row: '1', quantity: 2, price: 675, currency: 'USD', availability: 'LimitedAvailability' },
	],
}

// Returns the server-render snapshot for an event.
// This is what crawlers see in the initial HTML.
export function getInitialInventoryBySlug(slug: string): TicketOffer[] {
	return INVENTORY[slug] ?? []
}

// Returns a simulated live snapshot. In production: a real ticketing-service call.
export function getFreshInventoryBySlug(slug: string): TicketOffer[] {
	return getInitialInventoryBySlug(slug).map(offer => ({
		...offer,
		price: offer.price + Math.floor(Math.random() * 21) - 10,
		availability:
			offer.availability === 'SoldOut'
				? 'SoldOut'
				: Math.random() < 0.15
					? 'LimitedAvailability'
					: offer.availability,
	}))
}
