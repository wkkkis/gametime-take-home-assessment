import Link from 'next/link'

export default function NotFound() {
	return (
		<main className="max-w-2xl mx-auto px-4 py-8">
			<h1 className="text-2xl font-bold mb-2">Event not found</h1>
			<p className="text-gray-600 mb-6">
				This event doesn&apos;t exist or may have already ended.
			</p>
			<Link href="/nba-tickets" className="text-sm underline underline-offset-2">
				Browse NBA tickets
			</Link>
		</main>
	)
}
