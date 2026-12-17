-- BEARDY MEUBLE — initial database schema
create extension if not exists pgcrypto;
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(), name_fr text not null, name_ar text, slug text unique not null,
  sort_order int not null default 0, active boolean not null default true, created_at timestamptz not null default now()
);
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(), category_id uuid references public.categories(id) on delete set null,
  name_fr text not null, name_ar text, slug text unique not null, description_fr text, description_ar text,
  price numeric(12,2), starting_price boolean not null default false, compare_at_price numeric(12,2),
  stock_quantity int not null default 0 check (stock_quantity >= 0), active boolean not null default true,
  images text[] not null default '{}', created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  check (cardinality(images) <= 5)
);
create table if not exists public.delivery_fees (
  wilaya_code text primary key, wilaya_fr text not null, wilaya_ar text, fee numeric(12,2) not null default 0, active boolean not null default true
);
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(), order_number bigint generated always as identity,
  customer_name text not null, customer_phone text not null, wilaya_code text not null references public.delivery_fees(wilaya_code),
  commune text not null, delivery_address text not null, delivery_notes text,
  latitude double precision, longitude double precision, status text not null default 'new'
    check (status in ('new','confirmed','preparing','shipped','delivered','cancelled')),
  payment_method text not null default 'cod' check (payment_method = 'cod'), subtotal numeric(12,2) not null,
  delivery_fee numeric(12,2) not null, total numeric(12,2) not null, created_at timestamptz not null default now()
);
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(), order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null, product_name text not null,
  unit_price numeric(12,2) not null, quantity int not null check (quantity > 0)
);
