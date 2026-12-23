import type { NextConfig } from 'next';

const config: NextConfig = {
  poweredByHeader: false,
  turbopack: { root: process.cwd() },
  transpilePackages: ['@snapshop/theme-contract'],
  experimental: { serverActions: { bodySizeLimit: '4mb' } },
};

export default config;
