/**
 * Centralized GraphQL client for WordPress (WPGraphQL plugin required).
 *
 * Setup:
 *   1. Install the WPGraphQL plugin on your WordPress site.
 *   2. Add to your .env.local:
 *        NEXT_PUBLIC_WP_GRAPHQL_URL=https://your-wordpress-site.com/graphql
 *   3. Drop in the real endpoint — the mocked API adapters will auto-switch.
 *
 * @see https://www.wpgraphql.com/
 */

import { GraphQLClient } from 'graphql-request'

const endpoint = process.env.NEXT_PUBLIC_WP_GRAPHQL_URL ?? ''

/** Cache tag on every WordPress request; see app/api/revalidate */
export const WP_CACHE_TAG = 'wordpress'

/** Shared singleton client. Reuse across all query files. */
export const wpClient = new GraphQLClient(endpoint, {
	headers: {
		'Content-Type': 'application/json',
	},
	// Prefer cached responses in RSC fetch where possible
	fetch: (url, init) =>
		fetch(url, {
			...init,
			// Daily ISR fallback; /api/revalidate expires the tag as soon as WordPress saves
			next: { revalidate: 86400, tags: [WP_CACHE_TAG] },
		}),
})

/**
 * Check whether a live WP endpoint is configured.
 * Use this guard in API adapters to decide mock vs. live.
 */
export function hasWpEndpoint(): boolean {
	return Boolean(endpoint)
}
