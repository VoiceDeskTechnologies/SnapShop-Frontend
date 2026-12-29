# SnapShop Web

Next.js dashboard, admin interface and hosted storefront application.

## Setup

```bash
npm ci
npm run dev
```

Copy `.env.example` to `.env.local` and set the Supabase project URL and anon key, API base URL, and canonical web URL. `OBSERVABILITY_INGEST_SECRET` is a server-only secret and must match the backend setting. Never add service role keys or backend provider secrets here.

## Deployment

Deploy this repository as a Next.js app. Set the project root to this folder (the repository root after splitting), use `npm ci` for install and `npm run build` for build. Add the variables from `.env.example` in the hosting provider. Set `NEXT_PUBLIC_API_URL` to the deployed API origin.

The theme contract is included under `packages/theme-contract` and installed with a local file dependency, so this app does not need the backend repository to install or build.

Set the Supabase Auth Site URL to the production web origin and add its exact `/auth/recovery` URL to the Auth redirect allowlist. Verify the reset email with a test account. Next.js uses the configured web origin for `/robots.txt` and `/sitemap.xml`.
