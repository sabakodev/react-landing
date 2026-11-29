import Image, { type StaticImageData } from 'next/image'
import { TrackedLink } from '@/components/analytics/TrackedLink'
import ImageOTABYTE from '@/components/assets/partners/otabyte.svg'
import ImageDAHONO from '@/components/assets/partners/dahono.svg'
import ImageEXPLOITER from '@/components/assets/partners/exploiter.png'
import ImagePERFECT10 from '@/components/assets/partners/perfect10.png'
import ImageNETRA from '@/components/assets/partners/netra.svg'

type Partner = {
	name: string
	href: string
	image: StaticImageData
	/** Mark-only logos show the name beside them, as on the partner's own site */
	showName?: boolean
	/**
	 * Colour logos show their own colours on hover, also in dark mode. Black logos stay
	 * inverted in dark mode so they never disappear into the background.
	 */
	colour?: boolean
	/** Multi-colour logos turn to a one-colour silhouette while washed, so no part fades out in dark mode */
	mono?: boolean
}

function logoFilter({ colour, mono }: Partner) {
	const classes = ['dark:invert']
	if (colour) classes.push('dark:group-hover:invert-0 dark:group-focus-visible:invert-0')
	if (mono) classes.push('brightness-0 group-hover:brightness-100 group-focus-visible:brightness-100')
	return classes.join(' ')
}

const partners: Partner[] = [
	{ name: 'OtaByte', href: 'https://otabyte.net/', image: ImageOTABYTE, showName: true },
	{ name: 'Dahono', href: 'https://dahono.com/', image: ImageDAHONO, showName: true },
	{ name: 'ExploiterID', href: 'https://exploiter.id/', image: ImageEXPLOITER, showName: true, colour: true },
	{ name: 'Perfect10', href: 'https://perfect10.id/', image: ImagePERFECT10, colour: true, mono: true },
	{ name: 'Netra Runtime', href: 'https://netra.sh/', image: ImageNETRA },
]

/** Washed-out partner logos; each one regains its colour on hover or focus and links to the partner's site. */
export function PartnerLogos({ label = 'Partners' }: { label?: string }) {
	return (
		<section aria-labelledby="partners-heading" className="py-12 border-t border-(--border)">
			<div className="mx-auto max-w-7xl px-6 lg:px-8">
				<h2
					id="partners-heading"
					className="text-xs font-mono uppercase tracking-widest text-(--text-subtle) text-center mb-8"
				>
					{label}
				</h2>
				<ul className="flex flex-wrap items-center justify-center gap-x-12 gap-y-8" role="list">
					{partners.map((partner) => (
						<li key={partner.name}>
							<TrackedLink
								href={partner.href}
								label={partner.name}
								section="home-partners"
								target="_blank"
								rel="noopener"
								aria-label={`${partner.name} (opens in a new tab)`}
								className="group flex items-center gap-2 h-8 grayscale opacity-50 hover:grayscale-0 hover:opacity-100 focus-visible:grayscale-0 focus-visible:opacity-100 transition-all duration-300"
							>
								<Image
									src={partner.image}
									alt=""
									height={28}
									style={{ height: '28px', width: 'auto' }}
									className={logoFilter(partner)}
									unoptimized
								/>
								{partner.showName && (
									<span className="text-lg font-semibold tracking-tight text-(--text)">{partner.name}</span>
								)}
							</TrackedLink>
						</li>
					))}
				</ul>
			</div>
		</section>
	)
}
