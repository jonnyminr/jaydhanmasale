# Jaydhan Masale — Artisanal Indian Spices E-Commerce

A production-grade e-commerce storefront for stone-ground Indian masale, built with Next.js App Router, TypeScript, Tailwind CSS, Prisma + PostgreSQL, Auth.js, Razorpay, and Cloudinary.

> **Status**: Phase 2 (Auth Gate, Login Modal, Auth.js Credentials, Middleware & Seed) completed.

---

## Folder Structure

```text
prisma/
  schema.prisma          # PostgreSQL schema (Users, Categories, Products, Variants, Orders, Payments)
  seed.ts                # Seeds 5 categories, 18 active masale, and temporary dev users
public/
  images/spices/         # Curated spice artwork & product imagery
src/
  auth.config.ts         # Edge-compatible Auth.js config (30-day JWT, HTTP-only cookies)
  auth.ts                # Full Auth.js Credentials provider with rate limiting & bcrypt
  middleware.ts          # Protects all routes except "/" and enforces ADMIN role on /admin
  app/                   # Next.js App Router pages, layout, globals.css, /shop, /admin, /forbidden
  components/
    auth/                # Global capture-phase AuthGate, LoginModal (focus trap, Esc, show/hide)
    landing/             # Public landing page sections
    motion/              # Reduced-motion-safe Framer Motion wrappers
    providers/           # SessionProvider + AuthModalProvider + AuthGate
    shared/              # Brand logo, StoreHeader, UserMenu
    ui/                  # Reusable shadcn/ui primitives
  config/
    site.ts              # Central brand identity, FSSAI number, copy, and featured showcase config
  lib/
    format.ts            # INR paise formatting (Rs. 1,249) and weight labels (50g-500g)
    session.ts           # Safe server session helper
    utils.ts             # Tailwind class merge helper
  server/
    db.ts                # Prisma Client singleton
    rate-limit.ts        # Login failure rate limiter (5 attempts / 15 min per IP + username)
    services/            # Auth service & future customer registration scaffold
```

---

## Local Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env` and fill in your PostgreSQL, NextAuth, Razorpay, and Cloudinary keys:
   ```bash
   cp .env.example .env
   ```

3. **Push schema, seed database, and run dev server**
   ```bash
   npx prisma generate
   npx prisma db push
   npm run db:seed
   npm run dev
   ```

---

## Demo Credentials (Development Only)

`prisma/seed.ts` creates two temporary development accounts in Neon Postgres:
- **Customer**: mobile `9820012345` (log in via 6-digit OTP; redirects to `/shop`)
- **Admin**: mobile `9999999999` (log in via 6-digit OTP; redirects to `/admin`)

When no live SMS gateway (`SMS_API_KEY`) is configured, the modal displays a **Test Mode OTP** banner after clicking **Send OTP** so you can sign in immediately during development. New customers can also create an account directly in the modal (Name, Mobile Number, Password, Confirm Password) and are saved in Neon Postgres.

> **Important**: Configure a live SMS provider, update demo accounts, and enforce strong password/OTP policies before going live.

---

## Security & Pre-Launch Checklist (Preview)

- **Change these credentials and enforce a strong password policy before going live** (update `aryan` and `admin` passwords or delete demo accounts in production).
- Set a strong random 32+ character `NEXTAUTH_SECRET` in production.
- Update `src/config/site.ts` with your verified 14-digit FSSAI license number, GSTIN, and support contact details.
- Switch Razorpay keys from `rzp_test_*` to live keys and verify webhook signature secrets.
