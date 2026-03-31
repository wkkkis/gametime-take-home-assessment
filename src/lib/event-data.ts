export interface Venue {
	name: string
	address: string
	city: string
	state: string
	zip: string
	country: string
}

export interface Performer {
	name: string
	type: 'SportsTeam' | 'MusicGroup' | 'Person'
}

export interface Event {
	slug: string
	title: string
	subtitle: string
	description: string
	startDate: string // ISO 8601
	doorTime: string
	venue: Venue
	performers: Performer[]
	sport: string
	canonicalUrl: string
}

export const lakersVsWarriors: Event = {
	slug: 'lakers-vs-warriors-march-20-2026',
	title: 'Lakers vs Warriors',
	subtitle: 'NBA Regular Season – March 20, 2026',
	description:
		"Watch the Los Angeles Lakers take on the Golden State Warriors at Crypto.com Arena on March 20, 2026. One of the NBA's most celebrated rivalries returns to downtown Los Angeles for a prime-time regular season showdown.",
	startDate: '2026-03-20T19:30:00-07:00',
	doorTime: '2026-03-20T18:00:00-07:00',
	venue: {
		name: 'Crypto.com Arena',
		address: '1111 S Figueroa St',
		city: 'Los Angeles',
		state: 'CA',
		zip: '90015',
		country: 'US'
	},
	performers: [
		{ name: 'Los Angeles Lakers', type: 'SportsTeam' },
		{ name: 'Golden State Warriors', type: 'SportsTeam' }
	],
	sport: 'Basketball',
	canonicalUrl: 'https://gametime.co/events/lakers-vs-warriors-march-20-2026'
}

// In production this list comes from a CMS or database.
const ALL_EVENTS: Event[] = [lakersVsWarriors]

export function getAllEvents(): Event[] {
	return ALL_EVENTS
}

export function getEventBySlug(slug: string): Event | undefined {
	return ALL_EVENTS.find(e => e.slug === slug)
}
