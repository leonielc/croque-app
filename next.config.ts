import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    logging: {
    fetches: {
        fullUrl: true,
    },
    },
    // Explicitly allow localhost and your specific network subnet or use the Next.js wildcard format
    allowedDevOrigins: process.env.DEV_ORIGIN ? ["localhost", process.env.DEV_ORIGIN] : ["localhost"]
};

export default nextConfig;