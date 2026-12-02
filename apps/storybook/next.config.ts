import { loadRegionFile } from '@awaisa/region/node'
import type { NextConfig } from 'next'

// Storybook's Next framework reads this for what the web's own next.config.ts inlines into
// components: the installation's region (the repository's example outside a real setup).
const region = loadRegionFile({
  file: process.env.REGION_FILE,
  from: import.meta.dirname,
  allowExample: true,
}).region

const nextConfig: NextConfig = {
  env: { NEXT_PUBLIC_REGION: JSON.stringify(region) },
}

export default nextConfig
