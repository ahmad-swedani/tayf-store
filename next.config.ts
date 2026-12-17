import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
    images: {
        // Product, brand and note images come from the store API: R2
        // (img.swedani.com) and, for older products, Cloudinary.
        remotePatterns: [
            { protocol: 'https', hostname: 'img.swedani.com', pathname: '/**' },
            { protocol: 'https', hostname: 'res.cloudinary.com', pathname: '/**' },
        ],
    },
};

export default nextConfig;
