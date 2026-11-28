# Sri Balaji Kirana - Deployment Instructions

Your Next.js 16 application is tested, fully optimized, and builds cleanly with `next build`:
- Customer storefront routes: `/`, `/products`, `/categories`, `/cart`, `/about`, `/contact`
- Protected admin routes: `/admin/dashboard`, `/admin/products`, `/admin/catalogue-review`, `/admin/inventory`, `/admin/orders`, `/admin/settings`

## Option 1: Deploy with Vercel CLI (Instant via Terminal)

Open your terminal in this project folder and run:
```bash
npx vercel login
```
Follow the browser authentication prompt to sign in to your Vercel account.
Once logged in, run:
```bash
npx vercel --prod
```

### Environment Variables to add in Vercel:
- `NEXT_PUBLIC_SUPABASE_URL`: Your Supabase Project URL (from .env.local)
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Your Supabase Anon Key (from .env.local)
- `SUPABASE_SERVICE_ROLE_KEY`: Your Supabase Service Role Secret (from .env.local)
- `NEXT_PUBLIC_SITE_URL`: Your production Vercel URL (e.g. `https://sri-balaji-kirana.vercel.app`)

## Option 2: Deploy 2 Websites (Customer Store & Admin Portal)
If you want two distinct URLs:
1. **Primary / Customer Store**: Deploy the project with default root URL (e.g., `https://sri-balaji-kirana.vercel.app`)
2. **Dedicated Admin Portal**: Deploy a second project linked to the same repo or set a custom domain/subdomain on Vercel:
   - Customer Store: `https://sri-balaji-kirana.vercel.app`
   - Owner Admin Portal: `https://admin-sri-balaji-kirana.vercel.app` (configured to point to `/admin` or rewritten via Next.js)
