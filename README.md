# The Liquid Department — Luxury Event Booking & Catering Platform

Official luxury hospitality, bar catering, and event booking web application for **The Liquid Department** (`@theliquiddepartment`).

## Tech Stack
- **Framework**: Next.js 14 (App Router), React 18, TypeScript
- **Styling**: Tailwind CSS (`Cormorant Garamond` + `Manrope` via `next/font/google`, Obsidian/Crimson/Gold palette)
- **3D & Motion**: Three.js, React Three Fiber, React Three Drei, GSAP ScrollTrigger, Lenis, Framer Motion
- **Backend & Database**: Supabase PostgreSQL (with Row Level Security), Supabase Auth, Supabase Storage, plus automatic local JSON + `/public/uploads` preview fallback when Supabase keys are not yet configured
- **Forms & Email**: React Hook Form, Zod, Resend transactional email API
- **Testing**: Vitest (unit tests) & Playwright (end-to-end tests)

---

## Project Structure
- `src/app/(public)/` — Public website pages (`/`, `/about`, `/services`, `/services/[slug]`, `/experiences`, `/gallery`, `/book`, `/contact`, `/privacy-policy`, `/terms`)
- `src/app/admin/` — Private administrator routes (`/admin/login`, `/admin/dashboard`, `/admin/proposal/[id]`)
- `src/app/api/` — Public & protected admin API routes (`/api/enquiries`, `/api/contact`, `/api/availability`, `/api/admin/*`)
- `src/components/3d/` — Scroll-controlled Three.js / R3F 5-stage cocktail hero experience
- `src/components/booking/` — 4-step booking wizard, Smart Event Planner, Availability Checker
- `src/components/admin/` — Admin dashboard & printable proposal generator
- `src/lib/` — Data repository (`data-store.ts`), Auth (`auth.ts`), Email (`email.ts`), Zod schemas (`validations.ts`), Rate limiting (`rate-limit.ts`), WhatsApp builder (`whatsapp.ts`)
- `supabase/migrations/001_initial_schema.sql` — Full PostgreSQL schema, indexes, triggers, storage bucket, and RLS policies

---

## Quick Start (Local Development)

1. **Install dependencies** using `pnpm`:
   ```bash
   pnpm install
   ```

2. **Configure environment variables**:
   ```bash
   cp .env.example .env.local
   ```
   - For **local preview without Supabase**, set `LOCAL_ADMIN_EMAIL`, `LOCAL_ADMIN_PASSWORD`, and `LOCAL_SESSION_SECRET` in `.env.local` to enable `/admin/login`.
   - For **production**, configure `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_ALLOWLIST_EMAILS`, and `RESEND_API_KEY`.

3. **Run development server**:
   ```bash
   pnpm dev
   ```

---

## Supabase Configuration & Migrations

1. Create a Supabase project at [supabase.com](https://supabase.com).
2. Run `supabase/migrations/001_initial_schema.sql` via the Supabase SQL Editor (or `supabase db push`).
3. Create your administrator user in **Supabase Authentication → Users** (disable public signups in Supabase Auth settings).
4. Insert that user into `public.admin_profiles`:
   ```sql
   INSERT INTO public.admin_profiles (id, email, name, role, is_active)
   VALUES ('<AUTH_USER_UUID>', 'admin@yourdomain.com', 'Owner', 'super-admin', true);
   ```
5. Add the same email to `ADMIN_ALLOWLIST_EMAILS` in `.env.local` / Vercel.

---

## Email Integration (Resend)

1. Create an API key at [resend.com](https://resend.com) and verify your sending domain.
2. Set `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, and `ADMIN_ENQUIRY_EMAIL`.
3. Every enquiry dispatches a branded confirmation email to the customer and an alert to the admin. Delivery status is tracked in `email_logs` with one-click retry inside `/admin/dashboard`.

---

## Media Upload Instructions

- Log into `/admin/login` → **Media & Gallery**.
- Drag and drop `.jpg`, `.png`, `.webp`, `.avif` (≤10MB) or `.mp4`, `.webm` (≤50MB) files.
- Files upload to the Supabase Storage `media` bucket (when configured) or `public/uploads/` in local preview mode.
- See [BRAND_ASSETS_CHECKLIST.md](./BRAND_ASSETS_CHECKLIST.md) for the complete list of owner assets to supply.

---

## Vercel Deployment Guide

1. Push the repository to GitHub/GitLab/Bitbucket.
2. Import the project in Vercel and add all environment variables from `.env.example` (do not set `LOCAL_ADMIN_*` in production).
3. Set `NEXT_PUBLIC_SITE_URL` to your production domain (for canonical tags, Open Graph, and `sitemap.xml`).
4. Deploy — `pnpm build` builds the production bundle automatically.

---

## Verification & Testing

```bash
pnpm typecheck    # TypeScript check
pnpm lint         # ESLint check
pnpm test:unit    # Vitest unit tests
pnpm build        # Production Next.js build
pnpm test         # Playwright E2E tests (requires built app & browser binaries)
```
