/**
 * WordPress uploads moved from cms.sabako.id/wp-content/uploads to img.sabako.id/uploads;
 * the old paths now 404. Rewrites any leftover old upload URL (featured images, or
 * <img src> stored in post HTML) so a stale link in the CMS never shows a broken image.
 */
const OLD_UPLOADS = /https?:\/\/cms\.sabako\.id\/wp-content\/uploads\//g
const NEW_UPLOADS = 'https://img.sabako.id/uploads/'

export function rewriteMediaUrls<T extends string | undefined>(value: T): T {
	return (value ? value.replace(OLD_UPLOADS, NEW_UPLOADS) : value) as T
}
