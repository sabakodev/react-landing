import { timingSafeEqual } from 'node:crypto'
import { revalidatePath, revalidateTag } from 'next/cache'
import { NextRequest, NextResponse } from 'next/server'
import { WP_CACHE_TAG } from '@/lib/graphql/client'

export const dynamic = 'force-dynamic'

function secretMatches(given: string | null): boolean {
	const expected = process.env.REVALIDATE_SECRET
	if (!expected || !given) return false
	const a = Buffer.from(given)
	const b = Buffer.from(expected)
	return a.length === b.length && timingSafeEqual(a, b)
}

/**
 * WordPress webhook: called on save / publish / unpublish / delete of a post or work
 * (see docs/wordpress/sabako-revalidate.php). Expires all cached WordPress data and every
 * cached page, so the edited page, lists, sitemap, llms.txt and /id pages all refresh on
 * their next request. Auth: `Authorization: Bearer <REVALIDATE_SECRET>`.
 */
export async function POST(req: NextRequest) {
	if (!process.env.REVALIDATE_SECRET) {
		return NextResponse.json({ error: 'Revalidation is not configured' }, { status: 503 })
	}
	const auth = req.headers.get('authorization')
	const token = auth?.startsWith('Bearer ') ? auth.slice(7) : null
	if (!secretMatches(token)) {
		return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
	}

	// Body is informational only (logged); everything is refreshed regardless
	const body = (await req.json().catch(() => null)) as { type?: unknown; slug?: unknown } | null
	const type = typeof body?.type === 'string' ? body.type.slice(0, 32) : 'unknown'
	const slug = typeof body?.slug === 'string' ? body.slug.slice(0, 200) : ''

	revalidateTag(WP_CACHE_TAG, { expire: 0 })
	revalidatePath('/', 'layout')
	console.info(`Revalidated after WordPress change: ${type} ${slug}`)

	return NextResponse.json({ revalidated: true, at: new Date().toISOString() })
}
