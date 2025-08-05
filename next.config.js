/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      // ✅ Allow picsum.photos (for mock images)
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**',
      },
      // ✅ Allow Apple Music art domains (you'll need these)
      {
        protocol: 'https', 
        hostname: 'is*.mzstatic.com',
        pathname: '/**'
      },
      {
        protocol: 'https',
        hostname: 'a*.mzstatic.com',
        pathname: '/**'
      },
      {
        protocol: 'https',
        hostname: '*.mzstatic.com',  // Fallback for other variants
        pathname: '/**'
      }
    ],
    formats: ['image/webp', 'image/avif'], // 🎨 Apple-style optimization
  },
}
module.exports = nextConfig