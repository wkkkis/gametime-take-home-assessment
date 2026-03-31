// ── Formatting helpers ────────────────────────────────────────────────────────

export function shortDate(iso: string): string {
	return new Date(iso).toLocaleDateString('en-US', {
		timeZone: 'America/Los_Angeles',
		month: 'long',
		day: 'numeric',
		year: 'numeric'
	})
}

export function longDate(iso: string): string {
	return new Date(iso).toLocaleDateString('en-US', {
		timeZone: 'America/Los_Angeles',
		weekday: 'long',
		month: 'long',
		day: 'numeric',
		year: 'numeric'
	})
}

export function eventTime(iso: string): string {
	return new Date(iso).toLocaleTimeString('en-US', {
		timeZone: 'America/Los_Angeles',
		hour: 'numeric',
		minute: '2-digit',
		timeZoneName: 'short'
	})
}
