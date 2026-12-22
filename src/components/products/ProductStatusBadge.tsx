import clsx from 'clsx'
import { PRODUCT_STATUS_LABEL } from '@/lib/products'
import type { ProductStatus } from '@/lib/products'

/**
 * Invite-only uses the filled brand badge (as "Popular" in PricingCatalog); live is a brand-outlined chip
 * with a status dot; public is a neutral outlined chip.
 */
export function ProductStatusBadge({ status }: { status: ProductStatus }) {
	return (
		<span
			className={clsx(
				'inline-flex items-center gap-2 px-3 py-1.5 text-[10px] font-mono uppercase tracking-widest',
				status === 'invite-only' && 'bg-(--brand) text-white',
				status === 'live' && 'border border-(--brand) text-(--brand)',
				status === 'public' && 'border border-(--border) bg-(--bg-subtle) text-(--text-muted)',
			)}
		>
			{status === 'live' && <span className="w-1.5 h-1.5 rounded-full bg-(--brand)" aria-hidden="true" />}
			{PRODUCT_STATUS_LABEL[status]}
		</span>
	)
}
