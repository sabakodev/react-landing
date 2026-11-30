/** @type {import('next').NextConfig} */
const nextConfig = {
	reactStrictMode: true,
	images: {
		remotePatterns: [
			{ protocol: 'https', hostname: 'images.unsplash.com' },
			{ protocol: 'https', hostname: 'tailwindui.com' },
			{ protocol: 'https', hostname: 'cms.sabako.id' },
			{ protocol: 'https', hostname: 'cdn.sabako.id' },
		],

	},
}

module.exports = nextConfig
