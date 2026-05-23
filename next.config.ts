import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    // Allows any local network IP only during development mode
    allowedDevOrigins: process.env.NODE_ENV === 'development' ? ['*'] : [],
};

export default nextConfig;