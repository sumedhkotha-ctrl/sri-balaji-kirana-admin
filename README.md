# Sri Balaji Kirana — Complete Grocery E-Commerce Application

A production-ready, full-stack Indian neighbourhood grocery e-commerce platform built with **Next.js (App Router, TypeScript)**, **Tailwind CSS**, **Framer Motion**, and **Supabase** (PostgreSQL, Auth, Storage, Realtime, and Row Level Security), featuring direct **WhatsApp Click-to-Chat ordering** and a unified **Shop Owner Admin Dashboard**.

---

## Architecture Overview

- **Single Next.js Application**: Both Customer Storefront and Owner Admin Dashboard run in one Next.js project sharing the same Supabase database, storage, and store settings.
- **Customer Routes**:
  - `/` — Homepage (Hero, Balaji Devotional Branding, Featured Categories, Popular Staples, Special Offers, Newly Added, Why Choose Us, Contact/WhatsApp)
  - `/products` — Search by name/category, category filter, price & alphabetical sorting, in-stock filter, clear filters
  - `/categories` — Dynamic category showcase with live item counts
  - `/cart` — Persistent shopping cart with stock validation & server-verified WhatsApp ordering
  - `/about` — Neighbourhood heritage & quality promise
  - `/contact` — Live store address, opening hours, phone, and WhatsApp chat
- **Admin Routes (Protected via Supabase Auth + `profiles.role = 'admin'`)**:
  - `/admin/login` — Secure owner sign-in (public admin signup is disabled)
  - `/admin/dashboard` — Live KPI cards, category distribution chart, low-stock alerts, recent order intents, and quick Store Online/Offline toggle
  - `/admin/products` — Full CRUD, pricing, units, stock, featured/special-offer flags, and Supabase Storage image upload
  - `/admin/categories` — Create, edit, reorder, upload category images, enable/disable, and safe deletion protection
  - `/admin/inventory` — Stock adjustments with automatic `is_available = false` trigger at zero stock and `inventory_logs` audit trail
  - `/admin/orders` — Track WhatsApp order intents (`pending_whatsapp_confirmation` -> `confirmed_by_owner` -> `preparing` -> `ready` -> `completed` / `cancelled`) with optional atomic stock deduction
  - `/admin/settings` — Store Online/Offline control, custom offline message, WhatsApp number, opening/closing times, shop branding, and Balaji devotional image upload

---

## 1. Environment Variables

Copy `.env.example` to `.env.local` and fill in your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-public-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-secret-key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

> **Security Note:** Never expose `SUPABASE_SERVICE_ROLE_KEY` with a `NEXT_PUBLIC_` prefix. It is used strictly inside server-side API routes (`/api/orders`).

---

## 2. Supabase Database & Storage Setup

1. Create a new project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in your Supabase Dashboard and execute:
   - `supabase/migrations/001_initial_schema.sql` (creates tables, indexes, triggers, `is_admin()`, `adjust_product_stock()`, RLS policies, `store-assets` bucket, and Realtime publication).
   - `supabase/seed.sql` *(optional for development/testing)* — inserts initial `store_settings`, 14 starter grocery categories, and sample products.
3. **Create Your Admin Owner Account**:
   - In Supabase Dashboard -> **Authentication -> Users**, click **Add User** (email + password) and disable public signups if desired under **Authentication -> Providers -> Email**.
   - Run the following SQL in the SQL Editor (replacing the email with your owner email) to grant admin role:

```sql
update public.profiles
set role = 'admin'
where email = 'owner@sribalajikirana.in';
```

---

## 3. Local Development & Testing

```bash
pnpm install
pnpm dev
```

Run quality checks and automated tests:

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

---

## 4. Vercel Deployment

1. Push this repository to GitHub / GitLab / Bitbucket.
2. Import the repository in **Vercel** (`Framework Preset: Next.js`).
3. Add all 4 environment variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SITE_URL`) in **Vercel Project Settings -> Environment Variables**.
4. Deploy! Every admin update immediately revalidates pages and broadcasts over Supabase Realtime to connected customers.
