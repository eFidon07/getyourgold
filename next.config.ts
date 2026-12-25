import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    localPatterns: [
      { pathname: "/products/**", search: "" },
      { pathname: "/uploads/**", search: "" },
      { pathname: "/hero.webp", search: "" },
    ],
  },
  experimental: {
    // Leaves room for an 8 MB photo plus the other form fields.
    serverActions: { bodySizeLimit: "9mb" },
  },
};

export default nextConfig;
