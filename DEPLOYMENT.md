# Vercel Deployment Guide

## 1. Create PostgreSQL

Use Neon or Supabase PostgreSQL.

Recommended connection setup:

- `DATABASE_URL`: pooled connection URL for app runtime.
- `DIRECT_DATABASE_URL`: direct connection URL kept in `.env` for provider reference and local migration use.

Prisma 7 reads `DATABASE_URL` from `prisma.config.ts`.

## 2. Configure Vercel

In Vercel Project Settings, add:

```text
DATABASE_URL
NEXTAUTH_URL=https://your-domain.vercel.app
NEXTAUTH_SECRET
GOOGLE_CLIENT_ID
GOOGLE_CLIENT_SECRET
NEXT_PUBLIC_APP_URL=https://your-domain.vercel.app
MOCK_PAYMENT_PROVIDER=razorpay
```

For Google OAuth, add these redirect URIs in Google Cloud Console:

```text
http://localhost:3000/api/auth/callback/google
https://your-domain.vercel.app/api/auth/callback/google
```

## 3. Deploy

The project includes `vercel.json`; Vercel should detect Next.js automatically.

```bash
npm run build
```

## 4. Migrate And Seed

Before production use:

```bash
npm run prisma:deploy
npm run prisma:seed
```

For CI/CD, run migrations as a separate step before promoting traffic. For small teams, running `prisma:deploy` locally against the production database before deployment is acceptable.

## 5. Verify

- Visit `/pricing` and confirm membership plans load.
- Log in as `admin@fitforge.local` with `Password@123`.
- Confirm `/admin` loads analytics.
- Log in as `member@fitforge.local`, purchase a plan, hire a trainer, and download an invoice PDF.
