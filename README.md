# FitForge Gym Management System

Production-ready Next.js App Router gym management system with role-based auth, Prisma/PostgreSQL, member dashboards, trainer workflows, admin analytics, mock payments, PDF invoices, and responsive CSS module styling.

## Stack

- Next.js 16 App Router, React 19, TypeScript
- NextAuth.js credentials and Google OAuth with JWT sessions
- PostgreSQL on Neon or Supabase with Prisma ORM 7
- Prisma PostgreSQL driver adapter for serverless-friendly Vercel runtime
- Zod validation, route-level rate limiting, sanitization, and shared API error handling
- React Query for dashboard data mutations and refreshes
- Plain CSS modules plus global design tokens

## Quick Start

```bash
npm install
cp .env.example .env
```

Create a PostgreSQL database in Neon or Supabase and set `DATABASE_URL` in `.env`. For Supabase/Neon, use the pooled URL for the app and the direct URL when running migrations if your provider recommends it.

```bash
npm run prisma:deploy
npm run prisma:seed
npm run dev
```

Open `http://localhost:3000`.

## Demo Accounts

All seeded accounts use:

```text
Password@123
```

- Admin: `admin@fitforge.local`
- Member: `member@fitforge.local`
- Trainers: `maya.trainer@fitforge.local`, `kabir.trainer@fitforge.local`, `sara.trainer@fitforge.local`

## Features

- Register, login, forgot-password mock flow, Google OAuth, persistent JWT sessions
- Admin, trainer, and member role protection through `proxy.ts`
- Member profile editing and profile image upload
- Four membership plans with mock Razorpay-style purchase flow and expiry tracking
- Trainer browsing, reviews, ratings, monthly fees, and hiring flow
- Trainer dashboard for assigned users, workout uploads, diet uploads, attendance marking, and messaging
- Diet plan purchasing, macro display, and generated PDF diet charts
- Workout schedules with categories, videos/images, difficulty, and progress goals
- Daily check-in/check-out with admin attendance monitoring
- Payment history and generated PDF invoices
- Admin analytics, user management API, CRUD APIs for plans, trainers, workouts, and diet plans
- Dark/light mode, responsive layout, sidebar navigation, charts, toasts, loading states

## Environment Variables

See `.env.example`.

Required for production:

```text
DATABASE_URL
NEXTAUTH_URL
NEXTAUTH_SECRET
GOOGLE_CLIENT_ID
GOOGLE_CLIENT_SECRET
NEXT_PUBLIC_APP_URL
```

Generate a secret:

```bash
openssl rand -base64 32
```

## Database

The Prisma schema is in `prisma/schema.prisma`; the initial migration is in `prisma/migrations/20260526133000_init`.

Common commands:

```bash
npm run prisma:generate
npm run prisma:migrate
npm run prisma:deploy
npm run prisma:seed
```

Prisma 7 uses `prisma.config.ts` for the connection URL and generates the client into `generated/prisma`.

## API Routes

- `POST /api/auth/register`
- `POST /api/auth/forgot-password`
- `GET/PATCH /api/profile`
- `GET/POST /api/memberships`
- `PATCH/DELETE /api/memberships/:id`
- `POST /api/memberships/:id/purchase`
- `GET/POST /api/trainers`
- `PATCH/DELETE /api/trainers/:id`
- `POST /api/trainers/:id/hire`
- `GET/POST /api/payments`
- `GET /api/payments/:id/invoice`
- `GET/POST /api/attendance`
- `GET/POST /api/workout-plans`
- `PATCH/DELETE /api/workout-plans/:id`
- `GET/POST /api/diet-plans`
- `PATCH/DELETE /api/diet-plans/:id`
- `POST /api/diet-plans/:id/purchase`
- `GET /api/diet-plans/:id/download`
- `GET/POST /api/reviews`
- `GET/POST /api/messages`
- `GET /api/admin/analytics`
- `GET/PATCH /api/admin/users`

## Vercel Deployment

1. Push this repository to GitHub.
2. Import the project in Vercel.
3. Add all production environment variables from `.env.example`.
4. Use a Neon or Supabase PostgreSQL connection string with SSL enabled.
5. Run migrations before first traffic:

```bash
npm run prisma:deploy
npm run prisma:seed
```

You can run those from a local machine pointed at production, from CI, or from Vercel's build/deploy hooks if your team allows deploy-time migrations.

The Vercel build command is:

```bash
npm run build
```

`npm run build` runs `prisma generate` before `next build`.

## Notes

- Payments are intentionally mocked in test mode and generate real database payment records plus PDF invoices.
- Email validation and forgot password are mocked, ready to connect to a provider such as Resend or SendGrid.
- The app uses npm `overrides` for patched transitive packages so `npm audit --omit=dev` is clean.
