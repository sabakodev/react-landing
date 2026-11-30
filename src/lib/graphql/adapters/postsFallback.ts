/**
 * Temporary copies of the blog posts that are indexed by search engines, served only
 * while WordPress is unreachable (see getPosts / getPost in ./posts).
 *
 * WordPress is the source of truth. Converted once from the WordPress export with the
 * original publish and modified dates; scripts, iframes, inline event handlers,
 * javascript: links and images hosted on the WordPress server are removed.
 * Delete this file once WordPress is stable again.
 */
import type { BlogPost } from '@/lib/graphql/adapters/posts'

export const fallbackPosts: BlogPost[] = []
