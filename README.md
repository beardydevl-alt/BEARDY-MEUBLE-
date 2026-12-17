# BEARDY MEUBLE

Premium ready-made furniture storefront for Algeria. French + Arabic, DZD, guest checkout, cash on delivery only, nationwide delivery, optional GPS delivery pin, product stock, and admin-managed orders.

## Stack
- Next.js 14 + TypeScript
- Tailwind CSS
- Supabase (database, authentication and product image storage)
- Vercel deployment

## Local setup
1. Install Node.js 20+.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and fill in Supabase project credentials.
4. Apply `supabase/schema.sql` in the Supabase SQL editor.
5. Run `npm run dev`.

The first storefront foundation is in place. Product catalogue, secure admin authentication/CRUD, order submission, stock reservation on admin confirmation, WhatsApp Business notifications and wilaya fee management require the connected Supabase project and credentials before they can be enabled safely.
