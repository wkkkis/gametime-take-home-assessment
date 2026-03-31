import { NextResponse } from 'next/server'
import { getEventBySlug } from '@/lib/event-data'
import { getFreshInventoryBySlug } from '@/lib/inventory-data'

export async function GET(
	_request: Request,
	{ params }: { params: Promise<{ slug: string }> }
) {
	// params is a Promise in Next.js 16
	const { slug } = await params

	if (!getEventBySlug(slug)) {
		return NextResponse.json({ error: 'Not found' }, { status: 404 })
	}

	// In production: a live ticketing-service call keyed by event slug
	return NextResponse.json(getFreshInventoryBySlug(slug), {
		headers: {
			// CDN can serve slightly-stale data under load, but not indefinitely
			'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60',
		},
	})
}
