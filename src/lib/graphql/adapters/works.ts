/**
 * WordPress GraphQL API adapter — Works / Portfolio.
 *
 * Live data comes from WPGraphQL (NEXT_PUBLIC_WP_GRAPHQL_URL), followed by the archived
 * works below (past projects that were never entered in WordPress). An archived work
 * whose title also exists in WordPress is dropped in favour of the WordPress copy.
 * In production, CMS/transport errors are re-thrown so ISR keeps serving the
 * last good page instead of caching an empty list or a 404.
 */

import { wpClient, hasWpEndpoint } from '@/lib/graphql/client'
import { rewriteMediaUrls } from '@/lib/graphql/mediaUrl'
import { GET_WORKS, GET_WORK_BY_SLUG } from '@/lib/graphql/queries/works'
import type {
	WorksQueryResponse,
	WorkBySlugQueryResponse,
	WPWork,
	WPWorkCard,
} from '@/lib/graphql/types'

// ---------------------------------------------------------------------------
// Normalized shape — matches the existing Work type from @/lib/api/works
// ---------------------------------------------------------------------------

export type EngagementKind = 'client' | 'client-confidential' | 'research' | 'advisory'

const ENGAGEMENT_KINDS: EngagementKind[] = ['client', 'client-confidential', 'research', 'advisory']

const ENGAGEMENT_LABELS: Partial<Record<EngagementKind, string>> = {
	research: 'Research & prototype',
	advisory: 'Advisory engagement',
}

export type Work = {
	id: string
	slug: string
	title: string
	/** Client name — or, for confidential work, the anonymized descriptor (never the real name) */
	client: string
	year: string
	type: 'web' | 'mobile' | 'iot'
	category: string
	description: string
	challenge?: string
	solution?: string
	outcome?: string
	tags: string[]
	featured: boolean
	coverImage?: string
	/** Alt text of the featured image (falls back to the title) */
	coverImageAlt?: string
	/** Rendered HTML body from WordPress (detail query only) */
	content?: string
	/** WordPress categories — used to link works to catalog services */
	categories: { name: string; slug: string }[]
	/** ISO date of the last WordPress edit */
	modified?: string
	engagementKind: EngagementKind
	/** Visible label for research / advisory works */
	engagementLabel?: string
}

// ---------------------------------------------------------------------------
// Archived works: real past projects that live in code, not WordPress.
// Moving one into WordPress (same title) makes the WordPress copy win.
// ---------------------------------------------------------------------------

const archivedWorks: Work[] = ([
	{
		id: 'iaas-infrastructure-optimization',
		slug: 'iaas-infrastructure-optimization',
		title: 'L7-Resilient Infrastructure for an IaaS Platform',
		client: 'IaaS Provider',
		year: '2025',
		type: 'web',
		category: 'Cloud Infrastructure',
		description:
			'Infrastructure optimisation and Layer 7 protection for an IaaS platform serving billions of requests a day, built on Kubernetes, DigitalOcean Kubernetes (DOKS) and Cloudflare.',
		challenge:
			'Billions of requests a day, most of them transactional and blended with attack traffic. Caching at random would break transactional requests, blocking blindly would turn away real users, and a monolithic architecture had to be sized for peak load around the clock.',
		solution:
			'Rather than recreating a CDN, we built on top of one. We connected Cloudflare, DOKS and Kubernetes for orchestration and moved the monolith to orchestrated horizontal scaling that keeps server utilisation matched to demand. Cache is tiered across the CDN by file type and request type, so static assets are served from the edge while transactional requests always reach the origin.',
		outcome:
			"The platform now withstands Layer 7 attacks: its largest recorded DDoS peaked at about 12 billion requests in one hour. Its customers' apps are also served faster than before.",
		tags: ['Kubernetes', 'DOKS', 'Cloudflare', 'Horizontal Scaling', 'L7 DDoS Mitigation', 'Tiered Caching'],
		featured: true,
	},
	{
		id: 'enterprise-erp',
		slug: 'enterprise-erp',
		title: 'Enterprise Resource Planning System',
		client: 'Government Agency',
		year: '2024',
		type: 'web',
		category: 'Web Application',
		description: 'End-to-end ERP platform serving a large government agency across procurement, HR, and finance modules.',
		challenge: 'The agency operated on disconnected legacy tools with no unified data layer, causing delays in reporting and compliance.',
		solution: 'We designed a modular ERP with a shared Postgres backbone, a React frontend, and a Node.js API layer with role-based access.',
		outcome: 'Reduced reporting time by 70%, unified 1,200+ staff onto one platform, and passed government data-sovereignty audit.',
		tags: ['React', 'Node.js', 'PostgreSQL', 'Docker'],
		featured: true,
	},
	{
		id: 'smart-building',
		slug: 'smart-building',
		title: 'Smart Building Energy Management',
		client: 'Property Developer',
		year: '2023',
		type: 'iot',
		category: 'IoT Solution',
		description: 'IoT platform for monitoring and controlling energy consumption across 12 commercial buildings.',
		challenge: 'No visibility into floor-level energy usage; electricity bills were 40% above industry benchmarks.',
		solution: 'ESP32-based sensor nodes with MQTT, a TimescaleDB time-series backend, and a Next.js dashboard for facility managers.',
		outcome: 'Energy consumption reduced by 31% in the first 6 months; ROI achieved within 14 months.',
		tags: ['ESP32', 'MQTT', 'TimescaleDB', 'Next.js'],
		featured: true,
	},
	{
		id: 'hr-saas',
		slug: 'hr-saas',
		title: 'HR SaaS Platform',
		client: 'HR Tech Startup',
		year: '2023',
		type: 'web',
		category: 'SaaS Platform',
		description: 'Multi-tenant HR platform with payroll, attendance, and performance review modules.',
		tags: ['Next.js', 'Prisma', 'PostgreSQL', 'Stripe'],
		featured: false,
	},
	{
		id: 'inventory-mobile',
		slug: 'inventory-mobile',
		title: 'Warehouse Inventory App',
		client: 'Retail Chain',
		year: '2023',
		type: 'mobile',
		category: 'Mobile Application',
		description: 'Barcode-scanning inventory management app for warehouse staff across 8 distribution centers.',
		tags: ['React Native', 'Expo', 'REST API'],
		featured: false,
	},
	{
		id: 'aquaculture-iot',
		slug: 'aquaculture-iot',
		title: 'Smart Aquaculture Monitoring',
		client: 'Fishery Cooperative',
		year: '2023',
		type: 'iot',
		category: 'IoT Solution',
		description: 'Water quality monitoring system for shrimp ponds using IoT sensors and automated alerts.',
		tags: ['Arduino', 'MQTT', 'InfluxDB', 'React'],
		featured: false,
	},
] satisfies Omit<Work, 'categories' | 'engagementKind'>[]).map((w) => ({ ...w, categories: [], engagementKind: 'client' }))

// ---------------------------------------------------------------------------
// Adapter helpers
// ---------------------------------------------------------------------------

/** Outside production a failing CMS falls back to the archived works instead of throwing. */
const isProduction = process.env.NODE_ENV === 'production'

const sameTitle = (a: Work, b: Work) => a.title.trim().toLowerCase() === b.title.trim().toLowerCase()

/** WordPress works first, then archived works WordPress does not already have. */
function withArchived(live: Work[]): Work[] {
	return [...live, ...archivedWorks.filter((a) => !live.some((w) => sameTitle(w, a)))]
}

const PAGE_SIZE = 100
/** Safety cap: at most PAGE_SIZE * MAX_PAGES works are fetched */
const MAX_PAGES = 20

function toEngagementKind(raw: string | string[] | undefined): EngagementKind {
	const value = Array.isArray(raw) ? raw[0] : raw
	return ENGAGEMENT_KINDS.includes(value as EngagementKind) ? (value as EngagementKind) : 'client'
}

const WORK_TYPES: Work['type'][] = ['web', 'mobile', 'iot']

function normalizeWpWork(w: WPWork | WPWorkCard): Work {
	const f = w.workField
	const engagementKind = toEngagementKind(f?.engagementKind)
	const client =
		engagementKind === 'client-confidential'
			? f?.clientDescriptor || 'Confidential client'
			: f?.client ?? ''
	const rawType = Array.isArray(f?.type) ? f?.type[0] : f?.type
	return {
		id: String(w.databaseId),
		slug: w.slug,
		title: w.title,
		client,
		year: w.date?.split('-')[0] ?? '',
		type: WORK_TYPES.includes(rawType as Work['type']) ? (rawType as Work['type']) : 'web',
		category: w.categories?.nodes?.[0]?.name ?? '',
		description: (w.excerpt ?? '').replace(/<[^>]+>/g, '').trim(),
		challenge: f?.challenge || undefined,
		solution: f?.solution || undefined,
		outcome: f?.copy || undefined,
		tags: w.tags?.nodes?.map((t) => t.name) ?? [],
		// The CMS has no "featured" flag; every published work counts as featured
		featured: true,
		coverImage: rewriteMediaUrls(w.featuredImage?.node?.sourceUrl),
		coverImageAlt: w.featuredImage?.node?.altText || w.title,
		content: rewriteMediaUrls((w as WPWork).content) || undefined,
		categories: w.categories?.nodes?.map((c) => ({ name: c.name, slug: c.slug })) ?? [],
		modified: w.modified,
		engagementKind,
		engagementLabel: ENGAGEMENT_LABELS[engagementKind],
	}
}

async function fetchAllWorks(): Promise<Work[]> {
	const works: Work[] = []
	let after: string | null = null
	for (let page = 0; page < MAX_PAGES; page++) {
		const data: WorksQueryResponse = await wpClient.request<WorksQueryResponse>(GET_WORKS, { first: PAGE_SIZE, after })
		works.push(...data.works.nodes.map(normalizeWpWork))
		const { hasNextPage, endCursor } = data.works.pageInfo
		// Stop on a missing or repeated cursor so a misbehaving API cannot loop
		if (!hasNextPage || !endCursor || endCursor === after) break
		after = endCursor
	}
	return works
}

// ---------------------------------------------------------------------------
// Public API — mirrors existing @/lib/api/works interface
// ---------------------------------------------------------------------------

/**
 * WordPress works plus archived works. In production a CMS or transport error is
 * re-thrown (ISR keeps the last good page); in development it falls back to the archive.
 */
export async function getWorks(opts?: { featured?: boolean; limit?: number }): Promise<Work[]> {
	let live: Work[] = []
	if (hasWpEndpoint()) {
		try {
			live = await fetchAllWorks()
		} catch (error) {
			if (isProduction) throw error
		}
	}

	let result = withArchived(live)
	if (opts?.featured) result = result.filter((w) => w.featured)
	if (opts?.limit) result = result.slice(0, opts.limit)
	return result
}

/**
 * A WordPress work by slug, else an archived work by slug. An archived slug whose project
 * now also exists in WordPress returns the WordPress work, so the caller can redirect to it.
 * Returns null only when neither has the slug. In production CMS errors are re-thrown.
 */
export async function getWork(slug: string): Promise<Work | null> {
	if (hasWpEndpoint()) {
		try {
			const data = await wpClient.request<WorkBySlugQueryResponse>(GET_WORK_BY_SLUG, { slug })
			if (data.work) return normalizeWpWork(data.work)
		} catch (error) {
			if (isProduction) throw error
		}
	}
	const archived = archivedWorks.find((w) => w.slug === slug)
	if (!archived) return null
	if (hasWpEndpoint()) {
		const live = (await getWorks()).find((w) => w.slug !== slug && sameTitle(w, archived))
		if (live) return live
	}
	return archived
}
