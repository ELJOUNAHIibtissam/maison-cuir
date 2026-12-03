# Maison Ocre — Leather e-commerce (WhatsApp ordering) + admin

Online store for a leather brand, built with **Next.js 16 (App Router, Cache Components)**, **TypeScript**, **Tailwind CSS v4**, **Motion**, **Lucide** and **Supabase** (Postgres, Auth, Storage).
There is no cart, checkout or payment: every order is sent through a pre-filled WhatsApp message.
The catalogue (products, categories, images, variants) is stored in Supabase and managed from a secure admin dashboard at `/admin`.

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in the Supabase values (see below)
npm run dev                  # http://localhost:3000 — admin at /admin
npm run build && npm start
```

## Supabase setup (once)

1. **Create a project** at [supabase.com](https://supabase.com).
2. **Environment variables.** In *Project Settings → API*, copy the project URL and the **publishable** key (or the legacy *anon* key) into `.env.local`:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_…
   ```
   Never add the `service_role` / secret key: the application does not use it.
3. **Create the schema.** Open *SQL Editor*, paste and run [`supabase/migrations/20261203000000_catalog.sql`](supabase/migrations/20261203000000_catalog.sql).
   With the Supabase CLI you can run `supabase link` then `supabase db push` instead.
   This creates the tables, indexes, Row Level Security policies, the `catalog` Storage bucket and its policies.
4. **Import the existing catalogue (optional).** Run [`supabase/seed.sql`](supabase/seed.sql) in the SQL editor. It loads the 4 categories and 21 products the site shipped with (photos are Unsplash links). Stock starts at 0, so set it in the admin.
5. **Disable public sign-ups.** In *Authentication → Sign In / Providers*, turn off **Allow new users to sign up**. (Even if someone did sign up, a new account is a `customer` with no admin rights.)
6. **Create an administrator.**
   - *Authentication → Users → Add user → Create new user* (email + password, tick *Auto confirm*).
   - Then in the SQL editor:
     ```sql
     update public.profiles
     set role = 'admin', full_name = 'Your name'
     where id = (select id from auth.users where email = 'you@example.com');
     ```
   To remove access later, set `role = 'customer'`.
7. Restart `npm run dev` and sign in at **/admin/login**.

> `NEXT_PUBLIC_*` values are inlined at build time: set them in your hosting provider before building. The Supabase URL is also used to allow its Storage domain in `next/image`.

## Security model

| Layer | What it does |
| --- | --- |
| **Row Level Security** (database) | Visitors can only read *active* products of *active* categories (and their images/variants). Only users whose `profiles.role = 'admin'` can insert, update or delete anything. |
| **Role protection** | `profiles.role` cannot be changed through the API (column-level grants): admins are promoted with SQL only. |
| **Storage policies** | The `catalog` bucket is public-read; only admins can upload, replace or delete, and only in `products/` or `categories/`. Max 5 MB, JPG/PNG/WebP/AVIF. |
| **Server-side checks** | Every admin page and every Server Action re-verifies the session (`getClaims()`, JWT signature + expiry) and the admin role in `src/lib/auth/dal.ts`. Input is validated with zod on the server. |
| **Proxy** (`src/proxy.ts`) | Refreshes the session cookies on `/admin` requests and redirects visitors without a session to the login page. Admin responses are `no-store` and `noindex`. |
| **Keys** | Only the publishable key is used. No `service_role` key exists in the code or environment. |

## Admin dashboard (`/admin`)

- **Tableau de bord**: total/active/draft products, categories, recent additions, latest updates and low stock, all live from Supabase.
- **Produits**: search (name or reference), filter by category or status, sort by any column, pagination, quick view, publish/unpublish, edit and delete.
- **Product editor**: general info, MAD pricing with a promotional price, multiple images (drag & drop upload, reorder, choose the main image, alt text), colour × size variants with stock per variant (and a combination generator), leather type, material, dimensions and free-form specifications.
- **Catégories**: create, edit and delete; nested sub-categories, image, slug, display order, active/inactive.

When an admin saves, the public catalogue cache is expired (`updateTag("catalog")`), so the shop shows the change immediately.

## How WhatsApp ordering works

1. The customer picks a colour, a size (when the product has one) and a quantity.
2. "Commander sur WhatsApp" builds a message with the product name, reference, colour, size, quantity, unit price (the promotional price when there is one), total and product URL.
3. The button is a real `https://wa.me/<number>?text=…` link: it opens the WhatsApp app on mobile and WhatsApp Web on desktop.

If a size is required but not chosen, the order is blocked and a message asks the customer to choose one.

## Where to change things

| What | Where |
| --- | --- |
| Products, categories, prices, colours, sizes, stock, photos | **Admin dashboard** at `/admin` |
| **WhatsApp number**, brand name, email, address, opening hours, social links | `src/config/site.ts` |
| Order message wording | `src/lib/whatsapp.ts` |
| Colours, fonts, design tokens | `src/app/globals.css` (`@theme`) |
| Editorial photos (hero, sections) | `src/lib/images.ts` |
| Suggestions offered in the product editor (colours, size presets, leather types…) | `src/lib/admin/presets.ts` |
| Database schema, RLS, Storage policies | `supabase/migrations/` |

The WhatsApp number goes in `siteConfig.whatsapp.phoneNumber`, in international format with digits only (e.g. `212612345678`).
Set `NEXT_PUBLIC_SITE_URL` in production so the sitemap, metadata and product links use your domain.

## Database

| Table | Purpose |
| --- | --- |
| `profiles` | One row per auth user: `full_name`, `role` (`customer` \| `admin`). Created automatically by a trigger. |
| `categories` | `name`, `slug`, `description`, image, `parent_id` (sub-categories), `is_active`, `display_order`. |
| `products` | `name`, `slug`, `sku`, short/full description, `category_id`, `price`, `sale_price`, `material`, `leather_type`, `dimensions`, `specifications` (JSONB), `size_label`, `badges`, `status` (`draft` \| `active`). |
| `product_images` | `image_url`, `storage_path`, `alt`, `is_primary` (one per product), `display_order`. |
| `product_variants` | `color`, `color_hex`, `size`, `sku`, `stock_quantity`, `display_order`. Unique colour × size per product. |
| `product_summaries` (view) | Admin listing: total stock, variant count, primary image, category name. Runs with the caller's RLS. |
| `admin_save_product()` | Saves a product with its variants and images in one transaction and returns the Storage files to delete. |

After a schema change, regenerate the TypeScript types:
`npx supabase gen types typescript --project-id <id> > src/lib/supabase/database.types.ts`

## Structure

```
src/
  app/
    (site)/            public shop: / · /boutique · /boutique/[slug] · /a-propos · /contact
    admin/login        admin sign-in
    admin/(panel)/     dashboard · /produits · /produits/nouveau · /produits/[id] · /categories
    sitemap.ts, robots.ts, not-found.tsx
  proxy.ts             session refresh + redirect for /admin
  components/
    admin/             admin shell, UI kit, overlays, toasts, product & category editors
    home/ layout/ product/ shop/ contact/ ui/   public site components
  lib/
    supabase/          clients (server, browser, public cached), env, DB types, proxy helper
    auth/dal.ts        who is an admin (used by every admin page and action)
    admin/             queries, Server Actions, zod schemas, Storage helpers, presets
    products.ts        cached public catalogue (Supabase → shop)
  types/catalog.ts     public catalogue types
supabase/
  migrations/          schema, RLS, Storage policies
  seed.sql             original catalogue import
```

## Notes

- Images are uploaded straight from the browser to Supabase Storage with the admin's session (the Storage policies enforce the admin role). If an editor uploads photos and then leaves without saving, those files stay in the bucket. They are harmless and can be cleaned up from the Storage dashboard.
- A product cannot be published without at least one image, and a category that still contains products cannot be deleted.
