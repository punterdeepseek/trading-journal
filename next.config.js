/** @type {import('next').NextConfig} */
const nextConfig = {
    experimental: {
        serverActions: {
            bodySizeLimit: '10mb', // Allow larger PDF uploads
        },
    },
}

module.exports = nextConfig
