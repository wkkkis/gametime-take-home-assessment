import type { TicketOffer } from './inventory-data'
import type { Event } from './event-data'

const SCHEMA_AVAILABILITY: Record<string, string> = {
	InStock: 'https://schema.org/InStock',
	LimitedAvailability: 'https://schema.org/LimitedAvailability',
	SoldOut: 'https://schema.org/SoldOut'
}

export function buildEventSchema(event: Event, inventory: TicketOffer[]) {
	return {
		'@context': 'https://schema.org',
		'@type': 'SportsEvent',
		// eventStatus and eventAttendanceMode are required for Google Event rich results
		eventStatus: 'https://schema.org/EventScheduled',
		eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
		name: event.title,
		description: event.description,
		startDate: event.startDate,
		doorTime: event.doorTime,
		sport: event.sport,
		url: event.canonicalUrl,
		location: {
			'@type': 'Place',
			name: event.venue.name,
			address: {
				'@type': 'PostalAddress',
				streetAddress: event.venue.address,
				addressLocality: event.venue.city,
				addressRegion: event.venue.state,
				postalCode: event.venue.zip,
				addressCountry: event.venue.country
			}
		},
		performer: event.performers.map(p => ({
			'@type': p.type,
			name: p.name
		})),
		organizer: {
			'@type': 'Organization',
			name: 'NBA',
			url: 'https://www.nba.com'
		},
		offers: inventory
			.filter(t => t.availability !== 'SoldOut')
			.map(ticket => ({
				'@type': 'Offer',
				name: `${ticket.section}, Row ${ticket.row}`,
				price: ticket.price.toString(),
				priceCurrency: ticket.currency,
				availability: SCHEMA_AVAILABILITY[ticket.availability],
				url: event.canonicalUrl,
				seller: { '@type': 'Organization', name: 'Gametime' }
			}))
	}
}

export function buildBreadcrumbSchema(event: Event) {
	return {
		'@context': 'https://schema.org',
		'@type': 'BreadcrumbList',
		itemListElement: [
			{
				'@type': 'ListItem',
				position: 1,
				name: 'Home',
				item: 'https://gametime.co'
			},
			{
				'@type': 'ListItem',
				position: 2,
				name: 'NBA Tickets',
				item: 'https://gametime.co/nba-tickets'
			},
			{
				'@type': 'ListItem',
				position: 3,
				name: event.title,
				item: event.canonicalUrl
			}
		]
	}
}
