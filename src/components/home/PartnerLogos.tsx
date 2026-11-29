import Image, { type StaticImageData } from 'next/image'
import { ArrowUpRight } from 'lucide-react'
import { TrackedLink } from '@/components/analytics/TrackedLink'
import { Reveal } from '@/components/ui/Reveal'
import ImageOTABYTE from '@/components/assets/clients/otabyte.png'
import ImageDAHONO from '@/components/assets/partners/dahono.svg'
import ImagePERFECT10 from '@/components/assets/partners/perfect10.png'
import ImageNETRA from '@/components/assets/partners/netra.svg'

const UTM = 'utm_source=sabako.id&utm_medium=referral&utm_campaign=partners'

type Logo =
	/** Full lockup or wordmark image */
	| { kind: 'image'; image: StaticImageData }
	/** Square mark with the name set beside it, as on the partner's own site */
	| { kind: 'mark'; image: StaticImageData }
	/** Name only, in the partner's own typeface */
	| { kind: 'text'; className: string }

type Partner = {
	name: string
	domain: string
	blurb: string
	logo: Logo
	/** Colour logo: shows its own colours on hover, also in dark mode, and is a one-colour silhouette while washed */
	colour?: boolean
}

const partners: Partner[] = [
	{
		name: 'OtaByte',
		domain: 'otabyte.net',
		blurb: 'Indie game studio and VTuber agency.',
		logo: { kind: 'image', image: ImageOTABYTE },
	},
	{
		name: 'Dahono',
		domain: 'dahono.com',
		blurb: 'AI infrastructure, payments and business compliance.',
		logo: { kind: 'mark', image: ImageDAHONO },
	},
	{
		name: 'ExploiterID',
		domain: 'exploiter.id',
		blurb: 'CVE monitoring API and open security tools.',
		logo: { kind: 'text', className: "font-['Helvetica_Neue',Helvetica,Arial,sans-serif] font-bold text-xl tracking-tight" },
	},
	{
		name: 'Perfect10',
		domain: 'perfect10.id',
		blurb: 'AI agents and workflow automation for business.',
		logo: { kind: 'image', image: ImagePERFECT10 },
		colour: true,
	},
	{
		name: 'Netra Runtime',
		domain: 'netra.sh',
		blurb: 'AI inference hosted in Indonesia.',
		logo: { kind: 'image', image: ImageNETRA },
	},
]

const LOGO_HEIGHT = 24

function imageFilter(colour?: boolean) {
	// Black logos stay inverted in dark mode so they never vanish into the background
	return colour
		? 'brightness-0 dark:invert group-hover:brightness-100 group-hover:invert-0 group-focus-visible:brightness-100 group-focus-visible:invert-0'
		: 'dark:invert'
}

function PartnerLogo({ partner }: { partner: Partner }) {
	const { logo } = partner
	if (logo.kind === 'text') {
		return <span className={`text-(--text) leading-none ${logo.className}`}>{partner.name}</span>
	}
	const image = (
		<Image
			src={logo.image}
			alt={logo.kind === 'mark' ? '' : partner.name}
			height={LOGO_HEIGHT}
			style={{ height: `${LOGO_HEIGHT}px`, width: 'auto' }}
			className={imageFilter(partner.colour)}
			unoptimized
		/>
	)
	if (logo.kind === 'image') return image
	return (
		<span className="flex items-center gap-2">
			{image}
			<span className="text-lg font-semibold tracking-tight text-(--text) leading-none">{partner.name}</span>
		</span>
	)
}

/** Partner cards: washed logo, what the partner does, and a UTM-tagged link to their site. */
export function PartnerLogos() {
	return (
		<section className="pb-28" aria-labelledby="partners-heading">
			<div className="mx-auto max-w-7xl px-6 lg:px-8">
				<Reveal>
					<div className="mb-12">
						<p className="text-xs font-mono uppercase tracking-widest text-(--brand) mb-3">Partners</p>
						<h2 id="partners-heading" className="text-4xl font-bold text-(--text) max-w-lg leading-tight">
							Companies we build with.
						</h2>
					</div>
				</Reveal>

				<ul
					className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-px bg-(--border) border border-(--border)"
					role="list"
				>
					{partners.map((partner, i) => (
						<li
							key={partner.name}
							className={`bg-(--bg) ${i === partners.length - 1 ? 'sm:col-span-2 lg:col-span-1' : ''}`}
						>
							<TrackedLink
								href={`https://${partner.domain}/?${UTM}`}
								label={partner.name}
								section="home-partners"
								target="_blank"
								rel="noopener"
								className="group h-full p-6 flex flex-col hover:bg-(--bg-subtle) focus-visible:bg-(--bg-subtle) transition-colors"
							>
								<span className="h-8 mb-6 flex items-center grayscale opacity-50 group-hover:grayscale-0 group-hover:opacity-100 group-focus-visible:grayscale-0 group-focus-visible:opacity-100 transition-all duration-300">
									<PartnerLogo partner={partner} />
								</span>
								<span className="text-sm text-(--text-muted) leading-relaxed mb-6 flex-1">{partner.blurb}</span>
								<span className="inline-flex items-center gap-1.5 text-xs font-mono text-(--text-subtle) group-hover:text-(--brand) transition-colors">
									{partner.domain}
									<ArrowUpRight size={12} aria-hidden="true" />
									<span className="sr-only">(opens in a new tab)</span>
								</span>
							</TrackedLink>
						</li>
					))}
				</ul>
			</div>
		</section>
	)
}
