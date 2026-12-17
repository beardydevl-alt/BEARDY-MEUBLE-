-- BEARDY MEUBLE production schema
create extension if not exists pgcrypto;
create table if not exists public.categories (
 id uuid primary key default gen_random_uuid(), name_fr text not null, name_ar text, slug text unique not null,
 sort_order int not null default 0, active boolean not null default true, created_at timestamptz default now()
);
create table if not exists public.products (
 id uuid primary key default gen_random_uuid(), category_id uuid references public.categories(id) on delete set null,
 name_fr text not null, name_ar text, slug text unique not null, description_fr text, description_ar text,
 price numeric(12,2) not null default 0 check(price>=0), starting_price boolean default false,
 compare_at_price numeric(12,2), stock_quantity int not null default 0 check(stock_quantity>=0),
 active boolean default true, is_new boolean default false, images text[] not null default '{}',
 created_at timestamptz default now(), updated_at timestamptz default now(), check(cardinality(images)<=5)
);
create table if not exists public.delivery_fees (
 wilaya_code text primary key, wilaya_fr text not null, wilaya_ar text, fee numeric(12,2) not null default 0 check(fee>=0), active boolean default true
);
create table if not exists public.orders (
 id uuid primary key default gen_random_uuid(), order_number bigint generated always as identity unique,
 customer_name text not null, customer_phone text not null, wilaya_code text not null references public.delivery_fees(wilaya_code),
 commune text not null, delivery_address text not null, delivery_notes text, latitude double precision, longitude double precision,
 status text not null default 'new' check(status in ('new','confirmed','preparing','shipped','delivered','cancelled')),
 payment_method text not null default 'cod' check(payment_method='cod'), subtotal numeric(12,2) not null,
 delivery_fee numeric(12,2) not null, total numeric(12,2) not null, created_at timestamptz default now()
);
create table if not exists public.order_items (
 id uuid primary key default gen_random_uuid(), order_id uuid not null references public.orders(id) on delete cascade,
 product_id uuid references public.products(id) on delete set null, product_name text not null,
 unit_price numeric(12,2) not null, quantity int not null check(quantity>0)
);
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.delivery_fees enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
drop policy if exists "Public active categories" on public.categories;
create policy "Public active categories" on public.categories for select using(active=true);
drop policy if exists "Public active products" on public.products;
create policy "Public active products" on public.products for select using(active=true);
drop policy if exists "Public delivery fees" on public.delivery_fees;
create policy "Public delivery fees" on public.delivery_fees for select using(active=true);
drop policy if exists "Authenticated staff manage categories" on public.categories;
create policy "Authenticated staff manage categories" on public.categories for all to authenticated using(true) with check(true);
drop policy if exists "Authenticated staff manage products" on public.products;
create policy "Authenticated staff manage products" on public.products for all to authenticated using(true) with check(true);
drop policy if exists "Authenticated staff manage delivery fees" on public.delivery_fees;
create policy "Authenticated staff manage delivery fees" on public.delivery_fees for all to authenticated using(true) with check(true);
drop policy if exists "Guest create orders" on public.orders;
create policy "Guest create orders" on public.orders for insert to anon, authenticated with check(status='new' and payment_method='cod');
drop policy if exists "Staff view and manage orders" on public.orders;
create policy "Staff view and manage orders" on public.orders for all to authenticated using(true) with check(true);
drop policy if exists "Guest add order lines" on public.order_items;
create policy "Guest add order lines" on public.order_items for insert to anon, authenticated with check(true);
drop policy if exists "Staff view and manage order lines" on public.order_items;
create policy "Staff view and manage order lines" on public.order_items for all to authenticated using(true) with check(true);
insert into public.categories(name_fr,name_ar,slug,sort_order) values
('Meubles TV','طاولات التلفاز','meubles-tv',1),('Armoires','خزائن','armoires',2),('Dressings','غرف الملابس','dressings',3),
('Bureaux','مكاتب','bureaux',4),('Chambres à coucher','غرف النوم','chambres',5),('Cuisines','مطابخ','cuisines',6),
('Tables et consoles','طاولات ووحدات','tables-consoles',7),('Meubles de rangement','أثاث التخزين','rangement',8),('Autres meubles','أثاث آخر','autres',9)
on conflict(slug) do nothing;
-- Create a public Storage bucket for product images.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('products','products',true,5242880,array['image/jpeg','image/png','image/webp'])
on conflict(id) do nothing;
drop policy if exists "Public read product images" on storage.objects;
create policy "Public read product images" on storage.objects for select using(bucket_id='products');
drop policy if exists "Authenticated upload product images" on storage.objects;
create policy "Authenticated upload product images" on storage.objects for insert to authenticated with check(bucket_id='products');
drop policy if exists "Authenticated update product images" on storage.objects;
create policy "Authenticated update product images" on storage.objects for update to authenticated using(bucket_id='products') with check(bucket_id='products');
drop policy if exists "Authenticated delete product images" on storage.objects;
create policy "Authenticated delete product images" on storage.objects for delete to authenticated using(bucket_id='products');
