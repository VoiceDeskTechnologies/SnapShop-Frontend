import type { NextConfig } from 'next';

const config: NextConfig = {
  poweredByHeader: false,
  // Version the client assets and navigation requests per Render commit so
  // browsers can detect cached files from an older deployment.
  deploymentId: (process.env.NEXT_DEPLOYMENT_ID || process.env.RENDER_GIT_COMMIT || process.env.VERCEL_GIT_COMMIT_SHA)?.slice(0, 32),
  turbopack: { root: process.cwd() },
  transpilePackages: ['@snapshop/theme-contract'],
  experimental: { serverActions: { bodySizeLimit: '4mb' } },
};

export default config;
