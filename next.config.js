/** @type {import('next').NextConfig} */
const nextConfig = {
	reactStrictMode: true,
	images: {
		remotePatterns: [
			{ protocol: 'https', hostname: 'images.unsplash.com' },
			{ protocol: 'https', hostname: 'tailwindui.com' },
			{ protocol: 'https', hostname: 'cms.sabako.id' },
			{ protocol: 'https', hostname: 'img.sabako.id' },
		],

	},
	async redirects() {
		return [
			// ERP case study slug renamed in WordPress
			{ source: '/work/wsoososo', destination: '/work/enterprise-erp', permanent: true },
		]
	},
}

module.exports = nextConfig
