-- BEARDY MEUBLE production schema + security hardening
-- Run this entire file in Supabase SQL Editor. Safe to re-run.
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
alter table public.products add column if not exists discount_starts_at timestamptz;
alter table public.products add column if not exists discount_ends_at timestamptz;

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
create table if not exists public.admin_users (
 user_id uuid primary key references auth.users(id) on delete cascade,
 created_at timestamptz not null default now()
);

create or replace function public.is_beardy_admin()
returns boolean language sql stable security definer set search_path=public
as $$ select exists(select 1 from public.admin_users where user_id=auth.uid()); $$;

alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.delivery_fees enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.admin_users enable row level security;

drop policy if exists "Public active categories" on public.categories;
create policy "Public active categories" on public.categories for select using(active=true);
drop policy if exists "Public active products" on public.products;
create policy "Public active products" on public.products for select using(active=true);
drop policy if exists "Public delivery fees" on public.delivery_fees;
create policy "Public delivery fees" on public.delivery_fees for select using(active=true);

drop policy if exists "Authenticated staff manage categories" on public.categories;
drop policy if exists "Authenticated staff manage products" on public.products;
drop policy if exists "Authenticated staff manage delivery fees" on public.delivery_fees;
drop policy if exists "Staff view and manage orders" on public.orders;
drop policy if exists "Staff view and manage order lines" on public.order_items;
drop policy if exists "Guest create orders" on public.orders;
drop policy if exists "Guest add order lines" on public.order_items;

drop policy if exists "Admins manage categories" on public.categories;
drop policy if exists "Admins manage products" on public.products;
drop policy if exists "Admins manage delivery fees" on public.delivery_fees;
drop policy if exists "Admins manage orders" on public.orders;
drop policy if exists "Admins manage order lines" on public.order_items;
drop policy if exists "Admins read admin roster" on public.admin_users;
create policy "Admins manage categories" on public.categories for all to authenticated using(public.is_beardy_admin()) with check(public.is_beardy_admin());
create policy "Admins manage products" on public.products for all to authenticated using(public.is_beardy_admin()) with check(public.is_beardy_admin());
create policy "Admins manage delivery fees" on public.delivery_fees for all to authenticated using(public.is_beardy_admin()) with check(public.is_beardy_admin());
create policy "Admins manage orders" on public.orders for all to authenticated using(public.is_beardy_admin()) with check(public.is_beardy_admin());
create policy "Admins manage order lines" on public.order_items for all to authenticated using(public.is_beardy_admin()) with check(public.is_beardy_admin());
create policy "Admins read admin roster" on public.admin_users for select to authenticated using(user_id=auth.uid());

-- No public direct inserts/updates. Orders must use place_beardy_order() below.
revoke insert, update, delete on public.orders from anon;
revoke insert, update, delete on public.order_items from anon;
grant select, update on public.orders to authenticated;
grant select, insert, update, delete on public.order_items to authenticated;
grant select, insert, update, delete on public.categories, public.products, public.delivery_fees to authenticated;
grant select on public.admin_users to authenticated;

-- Reserve stock only when the admin confirms an order; restore it if a confirmed order is cancelled.
create or replace function public.apply_beardy_order_stock()
returns trigger language plpgsql security definer set search_path=public
as $$
declare line record; affected int;
begin
 if tg_op='UPDATE' and old.status not in ('confirmed','preparing','shipped','delivered') and new.status in ('confirmed','preparing','shipped','delivered') then
   for line in select product_id,quantity from public.order_items where order_id=new.id and product_id is not null loop
     update public.products set stock_quantity=stock_quantity-line.quantity, updated_at=now()
       where id=line.product_id and stock_quantity>=line.quantity;
     get diagnostics affected=row_count;
     if affected=0 then raise exception 'Stock insuffisant pour confirmer cette commande.'; end if;
   end loop;
 elsif tg_op='UPDATE' and old.status in ('confirmed','preparing','shipped','delivered') and new.status='cancelled' then
   update public.products p set stock_quantity=p.stock_quantity+oi.quantity,updated_at=now()
   from public.order_items oi where oi.order_id=new.id and oi.product_id=p.id;
 end if;
 return new;
end; $$;
drop trigger if exists beardy_order_stock on public.orders;
create trigger beardy_order_stock before update of status on public.orders
for each row when (old.status is distinct from new.status)
execute function public.apply_beardy_order_stock();

-- Atomic guest checkout: server reads trusted prices and delivery fees, inserts order + lines together.
create or replace function public.place_beardy_order(
 p_customer_name text,p_customer_phone text,p_wilaya_code text,p_commune text,p_delivery_address text,
 p_delivery_notes text,p_latitude double precision,p_longitude double precision,p_items jsonb
) returns table(order_id uuid,order_number bigint,subtotal numeric,delivery_fee numeric,total numeric)
language plpgsql security definer set search_path=public
as $$
declare v_order_id uuid; v_number bigint; v_subtotal numeric(12,2):=0; v_fee numeric(12,2); item jsonb; v_product public.products%rowtype; v_qty int;
begin
 if nullif(trim(p_customer_name),'') is null or nullif(trim(p_customer_phone),'') is null or
    nullif(trim(p_commune),'') is null or nullif(trim(p_delivery_address),'') is null then
   raise exception 'Veuillez remplir les informations obligatoires.';
 end if;
 if trim(p_customer_phone) !~ '^0[5-7][0-9]{8}$' then raise exception 'Numéro de téléphone algérien invalide.'; end if;
 if p_items is null or jsonb_typeof(p_items)<>'array' or jsonb_array_length(p_items)=0 then raise exception 'Votre panier est vide.'; end if;
 select fee into v_fee from public.delivery_fees where wilaya_code=p_wilaya_code and active=true;
 if v_fee is null then raise exception 'Veuillez choisir une wilaya valide.'; end if;
 for item in select value from jsonb_array_elements(p_items) loop
   v_qty:=greatest(0,least(99,coalesce((item->>'quantity')::int,0)));
   select * into v_product from public.products where id=(item->>'product_id')::uuid and active=true;
   if not found or v_qty<1 then raise exception 'Un produit du panier est invalide.'; end if;
   if v_product.stock_quantity<v_qty then raise exception 'Stock insuffisant pour: %',v_product.name_fr; end if;
   v_subtotal:=v_subtotal+(v_product.price*v_qty);
 end loop;
 insert into public.orders(customer_name,customer_phone,wilaya_code,commune,delivery_address,delivery_notes,latitude,longitude,status,payment_method,subtotal,delivery_fee,total)
 values(trim(p_customer_name),trim(p_customer_phone),p_wilaya_code,trim(p_commune),trim(p_delivery_address),nullif(trim(p_delivery_notes),''),p_latitude,p_longitude,'new','cod',v_subtotal,v_fee,v_subtotal+v_fee)
 returning id,orders.order_number into v_order_id,v_number;
 for item in select value from jsonb_array_elements(p_items) loop
   v_qty:=(item->>'quantity')::int;
   select * into v_product from public.products where id=(item->>'product_id')::uuid and active=true;
   insert into public.order_items(order_id,product_id,product_name,unit_price,quantity)
   values(v_order_id,v_product.id,v_product.name_fr,v_product.price,v_qty);
 end loop;
 return query select v_order_id,v_number,v_subtotal,v_fee,v_subtotal+v_fee;
end; $$;
revoke all on function public.place_beardy_order(text,text,text,text,text,text,double precision,double precision,jsonb) from public;
grant execute on function public.place_beardy_order(text,text,text,text,text,text,double precision,double precision,jsonb) to anon,authenticated;

-- Current Algerian administrative list: 69 wilayas (2026). New entries start inactive until delivery prices are set by the admin.
insert into public.delivery_fees(wilaya_code,wilaya_fr,wilaya_ar,fee,active) values
('01','Adrar','أدرار',0,false),
('02','Chlef','الشلف',0,false),
('03','Laghouat','الأغواط',0,false),
('04','Oum El Bouaghi','أم البواقي',0,false),
('05','Batna','باتنة',0,false),
('06','Béjaïa','بجاية',0,false),
('07','Biskra','بسكرة',0,false),
('08','Béchar','بشار',0,false),
('09','Blida','البليدة',0,false),
('10','Bouira','البويرة',0,false),
('11','Tamanrasset','تمنراست',0,false),
('12','Tébessa','تبسة',0,false),
('13','Tlemcen','تلمسان',0,false),
('14','Tiaret','تيارت',0,false),
('15','Tizi Ouzou','تيزي وزو',0,false),
('16','Alger','الجزائر',0,false),
('17','Djelfa','الجلفة',0,false),
('18','Jijel','جيجل',0,false),
('19','Sétif','سطيف',0,false),
('20','Saïda','سعيدة',0,false),
('21','Skikda','سكيكدة',0,false),
('22','Sidi Bel Abbès','سيدي بلعباس',0,false),
('23','Annaba','عنابة',0,false),
('24','Guelma','قالمة',0,false),
('25','Constantine','قسنطينة',0,false),
('26','Médéa','المدية',0,false),
('27','Mostaganem','مستغانم',0,false),
('28','M''Sila','المسيلة',0,false),
('29','Mascara','معسكر',0,false),
('30','Ouargla','ورقلة',0,false),
('31','Oran','وهران',0,false),
('32','El Bayadh','البيض',0,false),
('33','Illizi','إليزي',0,false),
('34','Bordj Bou Arréridj','برج بوعريريج',0,false),
('35','Boumerdès','بومرداس',0,false),
('36','El Tarf','الطارف',0,false),
('37','Tindouf','تندوف',0,false),
('38','Tissemsilt','تيسمسيلت',0,false),
('39','El Oued','الوادي',0,false),
('40','Khenchela','خنشلة',0,false),
('41','Souk Ahras','سوق أهراس',0,false),
('42','Tipaza','تيبازة',0,false),
('43','Mila','ميلة',0,false),
('44','Aïn Defla','عين الدفلى',0,false),
('45','Naâma','النعامة',0,false),
('46','Aïn Témouchent','عين تموشنت',0,false),
('47','Ghardaïa','غرداية',0,false),
('48','Relizane','غليزان',0,false),
('49','Timimoun','تيميمون',0,false),
('50','Bordj Badji Mokhtar','برج باجي مختار',0,false),
('51','Ouled Djellal','أولاد جلال',0,false),
('52','Béni Abbès','بني عباس',0,false),
('53','In Salah','عين صالح',0,false),
('54','In Guezzam','عين قزام',0,false),
('55','Touggourt','تقرت',0,false),
('56','Djanet','جانت',0,false),
('57','El M''Ghair','المغير',0,false),
('58','El Meniaa','المنيعة',0,false),
('59','Aflou','أفلو',0,false),
('60','Barika','بريكة',0,false),
('61','El Kantara','القنطرة',0,false),
('62','Bir El Ater','بئر العاتر',0,false),
('63','El Aricha','العريشة',0,false),
('64','Ksar Chellala','قصر الشلالة',0,false),
('65','Aïn Oussara','عين وسارة',0,false),
('66','Messaad','مسعد',0,false),
('67','Ksar El Boukhari','قصر البخاري',0,false),
('68','Bou Saâda','بوسعادة',0,false),
('69','El Abiodh Sidi Cheikh','الأبيض سيدي الشيخ',0,false)
on conflict(wilaya_code) do nothing;

insert into public.categories(name_fr,name_ar,slug,sort_order) values
('Meubles TV','طاولات التلفاز','meubles-tv',1),('Armoires','خزائن','armoires',2),('Dressings','غرف الملابس','dressings',3),
('Bureaux','مكاتب','bureaux',4),('Chambres à coucher','غرف النوم','chambres',5),('Cuisines','مطابخ','cuisines',6),
('Tables et consoles','طاولات ووحدات','tables-consoles',7),('Meubles de rangement','أثاث التخزين','rangement',8),('Autres meubles','أثاث آخر','autres',9)
on conflict(slug) do nothing;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('products','products',true,5242880,array['image/jpeg','image/png','image/webp'])
on conflict(id) do update set public=true,file_size_limit=5242880,allowed_mime_types=array['image/jpeg','image/png','image/webp'];
drop policy if exists "Public read product images" on storage.objects;
drop policy if exists "Authenticated upload product images" on storage.objects;
drop policy if exists "Authenticated update product images" on storage.objects;
drop policy if exists "Authenticated delete product images" on storage.objects;
drop policy if exists "Admins upload product images" on storage.objects;
drop policy if exists "Admins update product images" on storage.objects;
drop policy if exists "Admins delete product images" on storage.objects;
create policy "Public read product images" on storage.objects for select using(bucket_id='products');
create policy "Admins upload product images" on storage.objects for insert to authenticated with check(bucket_id='products' and public.is_beardy_admin());
create policy "Admins update product images" on storage.objects for update to authenticated using(bucket_id='products' and public.is_beardy_admin()) with check(bucket_id='products' and public.is_beardy_admin());
create policy "Admins delete product images" on storage.objects for delete to authenticated using(bucket_id='products' and public.is_beardy_admin());

-- ADMIN BOOTSTRAP (run after creating the owner in Supabase Authentication):
-- Replace YOUR_AUTH_USER_UUID with the Auth user's UUID, then run:
-- insert into public.admin_users(user_id) values ('YOUR_AUTH_USER_UUID') on conflict do nothing;
 then raise exception 'Numéro de téléphone algérien invalide.'; end if;
 if p_items is null or jsonb_typeof(p_items)<>'array' or jsonb_array_length(p_items)=0 then raise exception 'Votre panier est vide.'; end if;
 select fee into v_fee from public.delivery_fees where wilaya_code=p_wilaya_code and active=true;
 if v_fee is null then raise exception 'Veuillez choisir une wilaya valide.'; end if;
 for item in select value from jsonb_array_elements(p_items) loop
   v_qty:=greatest(0,least(99,coalesce((item->>'quantity')::int,0)));
   select * into v_product from public.products where id=(item->>'product_id')::uuid and active=true;
   if not found or v_qty<1 then raise exception 'Un produit du panier est invalide.'; end if;
   if v_product.stock_quantity<v_qty then raise exception 'Stock insuffisant pour: %',v_product.name_fr; end if;
   v_subtotal:=v_subtotal+(v_product.price*v_qty);
 end loop;
 insert into public.orders(customer_name,customer_phone,wilaya_code,commune,delivery_address,delivery_notes,latitude,longitude,status,payment_method,subtotal,delivery_fee,total)
 values(trim(p_customer_name),trim(p_customer_phone),p_wilaya_code,trim(p_commune),trim(p_delivery_address),nullif(trim(p_delivery_notes),''),p_latitude,p_longitude,'new','cod',v_subtotal,v_fee,v_subtotal+v_fee)
 returning id,orders.order_number into v_order_id,v_number;
 for item in select value from jsonb_array_elements(p_items) loop
   v_qty:=(item->>'quantity')::int;
   select * into v_product from public.products where id=(item->>'product_id')::uuid and active=true;
   insert into public.order_items(order_id,product_id,product_name,unit_price,quantity)
   values(v_order_id,v_product.id,v_product.name_fr,v_product.price,v_qty);
 end loop;
 return query select v_order_id,v_number,v_subtotal,v_fee,v_subtotal+v_fee;
end; $$;
revoke all on function public.place_beardy_order(text,text,text,text,text,text,double precision,double precision,jsonb) from public;
grant execute on function public.place_beardy_order(text,text,text,text,text,text,double precision,double precision,jsonb) to anon,authenticated;

insert into public.categories(name_fr,name_ar,slug,sort_order) values
('Meubles TV','طاولات التلفاز','meubles-tv',1),('Armoires','خزائن','armoires',2),('Dressings','غرف الملابس','dressings',3),
('Bureaux','مكاتب','bureaux',4),('Chambres à coucher','غرف النوم','chambres',5),('Cuisines','مطابخ','cuisines',6),
('Tables et consoles','طاولات ووحدات','tables-consoles',7),('Meubles de rangement','أثاث التخزين','rangement',8),('Autres meubles','أثاث آخر','autres',9)
on conflict(slug) do nothing;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('products','products',true,5242880,array['image/jpeg','image/png','image/webp'])
on conflict(id) do update set public=true,file_size_limit=5242880,allowed_mime_types=array['image/jpeg','image/png','image/webp'];
drop policy if exists "Public read product images" on storage.objects;
drop policy if exists "Authenticated upload product images" on storage.objects;
drop policy if exists "Authenticated update product images" on storage.objects;
drop policy if exists "Authenticated delete product images" on storage.objects;
drop policy if exists "Admins upload product images" on storage.objects;
drop policy if exists "Admins update product images" on storage.objects;
drop policy if exists "Admins delete product images" on storage.objects;
create policy "Public read product images" on storage.objects for select using(bucket_id='products');
create policy "Admins upload product images" on storage.objects for insert to authenticated with check(bucket_id='products' and public.is_beardy_admin());
create policy "Admins update product images" on storage.objects for update to authenticated using(bucket_id='products' and public.is_beardy_admin()) with check(bucket_id='products' and public.is_beardy_admin());
create policy "Admins delete product images" on storage.objects for delete to authenticated using(bucket_id='products' and public.is_beardy_admin());

-- ADMIN BOOTSTRAP (run after creating the owner in Supabase Authentication):
-- Replace YOUR_AUTH_USER_UUID with the Auth user's UUID, then run:
-- insert into public.admin_users(user_id) values ('YOUR_AUTH_USER_UUID') on conflict do nothing;
