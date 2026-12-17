# BEARDY MEUBLE

Premium ready-made furniture storefront for Algeria. French + Arabic, DZD, guest checkout, cash on delivery only, nationwide delivery, GPS delivery pin, product stock and admin-managed orders.

## Stack
- Next.js 14 + TypeScript
- Tailwind CSS + Framer Motion
- Supabase database, Auth and product image storage
- Vercel production deployment

## One-time Supabase setup (required before taking live orders)
1. Open the Supabase project linked to this website.
2. Open **SQL Editor**.
3. Run the complete contents of `supabase/schema.sql`.
4. In **Authentication → Users**, create the owner's admin login with email and password.
5. Copy that user's UUID.
6. In SQL Editor, run:
   ```sql
   insert into public.admin_users(user_id)
   values ('PASTE_AUTH_USER_UUID_HERE')
   on conflict do nothing;
   ```
7. Open `/admin`, sign in, add real products and images, and configure delivery fees for the 69 wilayas. All 69 wilayas are preloaded but disabled until an admin sets a delivery fee and activates each one.

The schema enables public read access only to active products, categories, delivery fees and product images. Admin write access is restricted to UUIDs listed in `admin_users`. Guest orders are submitted through the atomic `place_beardy_order` database function; the database calculates prices and delivery fees itself. Stock is reduced when an order is confirmed by an admin and restored if a confirmed order is cancelled.

## Environment variables
Set these in Vercel for Production, Preview and Development:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Never put a Supabase service-role key in a `NEXT_PUBLIC_*` variable or browser code.

## Storefront
- `/` homepage and brand presentation
- `/boutique` catalogue, category filters, cart and COD checkout
- `/admin` admin login, products, categories, discounts, wilaya delivery fees and order management
- Product image limit: 5 per product
- Contact: +213 553 186 650 / WhatsApp +213 553 188 6650

## Local development
```bash
npm install
npm run dev
```
