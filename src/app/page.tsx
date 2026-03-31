import Link from 'next/link'

export default function HomePage() {
	return (
		<main className="max-w-xl mx-auto px-4 py-16">
			<h1 className="text-3xl font-bold mb-2">Gametime</h1>
			<p className="text-gray-500 mb-10">
				Last-minute tickets to the games and shows you love.
			</p>

			<section aria-label="Featured events">
				<h2 className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-3">
					Featured Events
				</h2>
				<ul
					role="list"
					className="space-y-2 list-none p-0 m-0"
				>
					<li>
						<Link
							href="/events/lakers-vs-warriors-march-20-2026"
							className="text-gray-900 dark:text-white font-medium underline underline-offset-2"
						>
							Lakers vs Warriors – March 20, 2026 · Los Angeles, CA
						</Link>
					</li>
				</ul>
			</section>
		</main>
	)
}
