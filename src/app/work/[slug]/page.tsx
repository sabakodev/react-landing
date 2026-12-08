import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { TrackedLink } from '@/components/analytics/TrackedLink'
import { ArrowRight, ArrowLeft, Globe, Smartphone, Cpu } from 'lucide-react'
import { getWork, getWorks } from '@/lib/graphql/adapters/works'
import { notFound, permanentRedirect } from 'next/navigation'
import { OtherWorks } from '@/components/work/OtherWorks'
import { JsonLd } from '@/components/seo/JsonLd'
import { breadcrumb, caseStudy } from '@/lib/seo/jsonld'
import { pageMetadata } from '@/lib/seo/metadata'

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
	// A CMS outage must not fail the build; unlisted slugs render on demand (dynamicParams).
	try {
		const works = await getWorks()
		return works.map((w) => ({ slug: w.slug }))
	} catch (error) {
		console.error('Failed to fetch works for generateStaticParams:', error)
		return []
	}
}

export const revalidate = 86400

export async function generateMetadata(props: Props): Promise<Metadata> {
	const params = await props.params
	const work = await getWork(params.slug)
	if (!work) return { title: 'Project Not Found' }
	const meta = pageMetadata({ title: `${work.title} — Case Study`, description: work.description, path: `/work/${work.slug}` })
	if (!work.coverImage) return meta
	// The featured image replaces the default share image for this case study
	const images = [{ url: work.coverImage, alt: work.coverImageAlt }]
	return { ...meta, openGraph: { ...meta.openGraph, images }, twitter: { ...meta.twitter, images } }
}

const typeIcon: Record<string, React.ElementType> = {
	web: Globe,
	mobile: Smartphone,
	iot: Cpu,
}

const typeColor: Record<string, string> = {
	web: 'text-blue-500',
	mobile: 'text-purple-500',
	iot: 'text-green-500',
}

export default async function WorkCaseStudyPage(props: Props) {
	const params = await props.params
	const work = await getWork(params.slug)
	if (!work) notFound()
	// An archived address whose project now lives in WordPress under another slug
	if (work.slug !== params.slug) permanentRedirect(`/work/${work.slug}`)

	const Icon = typeIcon[work.type] ?? Globe

	return (
		<article>
			<JsonLd
				data={[
					caseStudy(work),
					breadcrumb([
						{ name: 'Home', path: '/' },
						{ name: 'Work', path: '/work' },
						{ name: work.title, path: `/work/${work.slug}` },
					]),
				]}
			/>
			{/* Header */}
			<header className="border-b border-(--border) pt-32 pb-16">
				<div className="mx-auto max-w-7xl px-6 lg:px-8">
					<Link
						href="/work"
						className="inline-flex items-center gap-1.5 text-xs font-mono text-(--text-subtle) hover:text-(--text) transition-colors mb-10 group"
					>
						<ArrowLeft size={12} className="transition-transform group-hover:-translate-x-1" />
						All Projects
					</Link>

					<div className="flex items-center gap-3 mb-6">
						<div className={`p-2 border border-(--border) ${typeColor[work.type]}`}>
							<Icon size={18} aria-hidden="true" />
						</div>
						{work.category && (
							<span className={`text-xs font-mono uppercase tracking-widest ${typeColor[work.type]}`}>
								{work.category}
							</span>
						)}
						<span className="text-xs font-mono text-(--text-subtle)">
							{work.category ? '· ' : ''}
							{work.year}
						</span>
						{work.engagementLabel && (
							<span className="px-2 py-0.5 text-xs font-mono border border-(--border) text-(--text-muted)">
								{work.engagementLabel}
							</span>
						)}
					</div>

					<h1 className="text-5xl font-bold text-(--text) max-w-3xl leading-tight">
						{work.title}
					</h1>
					{work.client && (
						<p className="mt-4 text-base text-(--text-muted) font-medium">
							{work.client}
						</p>
					)}

					<div className="flex flex-wrap gap-2 mt-8">
						{work.tags.map((tag) => (
							<span
								key={tag}
								className="px-2.5 py-1 text-xs border border-(--border) text-(--text-muted) bg-(--bg-subtle) font-mono"
							>
								{tag}
							</span>
						))}
					</div>
				</div>
			</header>

			{/* Featured image */}
			{work.coverImage && (
				<div className="border-b border-(--border)">
					<div className="mx-auto max-w-7xl px-6 lg:px-8 py-10">
						<div className="relative w-full aspect-video lg:aspect-[21/9] overflow-hidden bg-(--bg-subtle) border border-(--border)">
							<Image
								src={work.coverImage}
								alt={work.coverImageAlt ?? work.title}
								fill
								className="object-cover"
								priority
								sizes="(max-width: 1280px) 100vw, 1216px"
							/>
						</div>
					</div>
				</div>
			)}

			{/* Overview */}
			<section className="py-16 border-b border-(--border)" aria-label="Project overview">
				<div className="mx-auto max-w-7xl px-6 lg:px-8">
					<div className="max-w-3xl">
						<p className="text-xs font-mono uppercase tracking-widest text-(--brand) mb-4">Overview</p>
						<p className="text-xl text-(--text-muted) leading-relaxed">{work.description}</p>
					</div>
				</div>
			</section>

			{/* Body — WP HTML rendered */}
			{work.content && (
				<section className="py-16 border-b border-(--border)" aria-label="Project details">
					<div className="mx-auto max-w-7xl px-6 lg:px-8">
						<div
							className="wp-content prose prose-neutral dark:prose-invert max-w-3xl text-(--text-muted) leading-relaxed"
							dangerouslySetInnerHTML={{ __html: work.content }}
						/>
					</div>
				</section>
			)}

			{/* Challenge / Solution / Outcome */}
			{(work.challenge || work.solution || work.outcome) && (
				<section className="border-b border-(--border)" aria-label="Case study details">
					<div className="mx-auto max-w-7xl divide-y divide-(--border)">
						{work.challenge && (
							<div className="px-6 lg:px-8 py-16 grid grid-cols-1 lg:grid-cols-12 gap-8">
								<div className="lg:col-span-3">
									<p className="text-xs font-mono uppercase tracking-widest text-(--text-subtle)">
										The Challenge
									</p>
								</div>
								<div className="lg:col-span-9">
									<p className="text-(--text-muted) leading-relaxed">{work.challenge}</p>
								</div>
							</div>
						)}
						{work.solution && (
							<div className="px-6 lg:px-8 py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 bg-(--bg-subtle)">
								<div className="lg:col-span-3">
									<p className="text-xs font-mono uppercase tracking-widest text-(--text-subtle)">
										Our Solution
									</p>
								</div>
								<div className="lg:col-span-9">
									<p className="text-(--text-muted) leading-relaxed">{work.solution}</p>
								</div>
							</div>
						)}
						{work.outcome && (
							<div className="px-6 lg:px-8 py-16 grid grid-cols-1 lg:grid-cols-12 gap-8">
								<div className="lg:col-span-3">
									<p className="text-xs font-mono uppercase tracking-widest text-(--brand)">
										The Outcome
									</p>
								</div>
								<div className="lg:col-span-9">
									<p className="text-(--text) leading-relaxed font-medium">{work.outcome}</p>
								</div>
							</div>
						)}
					</div>
				</section>
			)}

			{/* CTA */}
			<section className="py-20 bg-(--bg-subtle)" aria-label="Start a project">
				<div className="mx-auto max-w-7xl px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
					<div>
						<p className="text-xs font-mono uppercase tracking-widest text-(--text-subtle) mb-2">
							Build with us
						</p>
						<p className="text-2xl font-bold text-(--text)">
							Ready to start your project?
						</p>
					</div>
					<div className="flex flex-wrap gap-3">
						<TrackedLink
							href="/contact"
							label="Get in Touch"
							section="work-detail-cta"
							className="inline-flex items-center gap-2 px-6 py-3 bg-(--text) text-(--bg) text-sm font-medium hover:opacity-80 transition-opacity group"
						>
							Get in Touch
							<ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
						</TrackedLink>
						<Link
							href="/work"
							className="inline-flex items-center gap-2 px-6 py-3 border border-(--border) text-(--text) text-sm font-medium hover:bg-(--bg) transition-colors"
						>
							View All Work
						</Link>
					</div>
				</div>
			</section>

			<OtherWorks current={work.id} />
		</article>
	)
}
