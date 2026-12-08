import type { NextConfig } from "next"

// A folder of plain files for a private bucket. There is no Next.js server (ADR-0010).
const nextConfig: NextConfig = {
  output: "export",
}

export default nextConfig
