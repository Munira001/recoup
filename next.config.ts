import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingIncludes: { "/api/claim-pack": ["./src/lib/luxor/claim_pack.py", "./public/logos/*.svg"] },
  env: {
    NEXT_PUBLIC_SUPABASE_URL: process.env.SUPABASE_URL ?? "",
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY ?? "",
  },
  async rewrites() {
    return { beforeFiles: [{ source: "/tracker", destination: "/tracker/index.html" }], afterFiles: [], fallback: [] };
  },
};

export default nextConfig;
