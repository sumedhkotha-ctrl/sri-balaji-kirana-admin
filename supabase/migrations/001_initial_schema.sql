-- Sri Balaji Kirana - Complete Database Schema, Functions, Triggers, RLS & Realtime
-- Run this migration in your Supabase SQL Editor or via Supabase CLI.

-- Enable required extensions
create extension if not exists pgcrypto;

-- 1. PROFILES TABLE (Admin & User Roles)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  role text not null default 'customer' check (role in ('admin', 'customer')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. CATEGORIES TABLE
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  description text,
  image_url text,
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. PRODUCTS TABLE
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories(id) on delete restrict,
  name text not null,
  slug text not null unique,
  description text,
  image_url text,
  price numeric(10, 2) not null check (price >= 0),
  compare_at_price numeric(10, 2) check (compare_at_price is null or compare_at_price >= 0),
  unit text not null default '1 kg',
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  min_stock_level integer not null default 5 check (min_stock_level >= 0),
  is_available boolean not null default true,
  is_featured boolean not null default false,
  is_special_offer boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. STORE SETTINGS TABLE (Singleton configuration controlled by Admin)
create table if not exists public.store_settings (
  id uuid primary key default gen_random_uuid(),
  singleton_key boolean not null default true unique check (singleton_key = true),
  shop_name text not null default 'Sri Balaji Kirana and General Store',
  tagline text not null default 'Your trusted neighborhood grocery store, serving Bhudevi Hills, Jagadgirigutta with everyday essentials.',
  description text not null default 'Sri Balaji Kirana and General Store has been serving customers around Bhudevi Hills, Jagadgirigutta with everyday groceries, snacks, beverages, household essentials, and more.',
  logo_url text not null default '/images/sri-balaji-devotional.jpg',
  balaji_image_url text not null default '/images/sri-balaji-devotional.jpg',
  whatsapp_number text not null default '919390128224',
  contact_number text not null default '+91 93901 28224',
  email text not null default 'care@sribalajikirana.in',
  address text not null default 'Bhudevi Hills, Jagadgirigutta, Hyderabad, Telangana',
  opening_time text not null default '07:00',
  closing_time text not null default '22:00',
  opening_hours_label text not null default '7:00 AM – 10:00 PM',
  is_online boolean not null default true,
  offline_message text not null default 'Sorry! We are currently not accepting online orders. Please visit us later. Thank you for choosing Sri Balaji Kirana.',
  announcement_text text not null default 'Fresh Sona Masoori Rice, Farm Toor Dal & Pure Cow Ghee available today — Order directly via WhatsApp!',
  announcement_active boolean not null default true,
  facebook_url text,
  instagram_url text,
  google_maps_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. ORDERS TABLE (WhatsApp Order Intents & Manual Owner Tracking)
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  customer_name text not null,
  customer_phone text not null,
  fulfillment_type text not null default 'delivery' check (fulfillment_type in ('delivery', 'pickup')),
  delivery_address text,
  notes text,
  total_amount numeric(10, 2) not null check (total_amount >= 0),
  item_count integer not null check (item_count > 0),
  status text not null default 'pending_whatsapp_confirmation' check (
    status in (
      'pending_whatsapp_confirmation',
      'confirmed_by_owner',
      'preparing',
      'ready',
      'completed',
      'cancelled'
    )
  ),
  stock_deducted boolean not null default false,
  whatsapp_message text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. ORDER ITEMS TABLE
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  unit text not null,
  unit_price numeric(10, 2) not null check (unit_price >= 0),
  quantity integer not null check (quantity > 0),
  subtotal numeric(10, 2) not null check (subtotal >= 0),
  created_at timestamptz not null default now()
);

-- 7. INVENTORY LOGS TABLE
create table if not exists public.inventory_logs (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  changed_by uuid references public.profiles(id) on delete set null,
  previous_quantity integer not null,
  new_quantity integer not null,
  change_amount integer not null,
  reason text not null,
  created_at timestamptz not null default now()
);

-- INDEXES
create index if not exists idx_categories_active_order on public.categories (is_active, display_order);
create index if not exists idx_products_category_id on public.products (category_id);
create index if not exists idx_products_available_featured on public.products (is_available, is_featured);
create index if not exists idx_products_created_at on public.products (created_at desc);
create index if not exists idx_orders_status_created on public.orders (status, created_at desc);
create index if not exists idx_order_items_order_id on public.order_items (order_id);
create index if not exists idx_inventory_logs_product_id on public.inventory_logs (product_id, created_at desc);

-- UPDATED_AT TRIGGER FUNCTION
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at before update on public.profiles
  for each row execute function public.handle_updated_at();

drop trigger if exists trg_categories_updated_at on public.categories;
create trigger trg_categories_updated_at before update on public.categories
  for each row execute function public.handle_updated_at();

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at before update on public.products
  for each row execute function public.handle_updated_at();

drop trigger if exists trg_store_settings_updated_at on public.store_settings;
create trigger trg_store_settings_updated_at before update on public.store_settings
  for each row execute function public.handle_updated_at();

drop trigger if exists trg_orders_updated_at on public.orders;
create trigger trg_orders_updated_at before update on public.orders
  for each row execute function public.handle_updated_at();

-- AUTO-MARK UNAVAILABLE WHEN STOCK REACHES ZERO
create or replace function public.enforce_zero_stock_unavailability()
returns trigger
language plpgsql
as $$
begin
  if new.stock_quantity <= 0 then
    new.stock_quantity = 0;
    new.is_available = false;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_products_zero_stock on public.products;
create trigger trg_products_zero_stock
  before insert or update on public.products
  for each row execute function public.enforce_zero_stock_unavailability();

-- AUTO-CREATE PROFILE ON AUTH USER SIGNUP (Always defaults to 'customer')
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    'customer'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ADMIN AUTHORIZATION HELPER
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

-- TRANSACTIONAL INVENTORY ADJUSTMENT RPC (Admin Only)
create or replace function public.adjust_product_stock(
  p_product_id uuid,
  p_new_quantity integer,
  p_reason text default 'Manual inventory update'
)
returns public.products
language plpgsql
security definer
set search_path = public
as $$
declare
  v_prev_qty integer;
  v_updated public.products;
begin
  if not public.is_admin() then
    raise exception 'Unauthorized: Admin access required';
  end if;

  if p_new_quantity < 0 then
    raise exception 'Stock quantity cannot be negative';
  end if;

  select stock_quantity into v_prev_qty
  from public.products
  where id = p_product_id
  for update;

  if not found then
    raise exception 'Product not found';
  end if;

  update public.products
  set
    stock_quantity = p_new_quantity,
    is_available = case
      when p_new_quantity = 0 then false
      when v_prev_qty = 0 and p_new_quantity > 0 then true
      else is_available
    end
  where id = p_product_id
  returning * into v_updated;

  insert into public.inventory_logs (
    product_id,
    changed_by,
    previous_quantity,
    new_quantity,
    change_amount,
    reason
  ) values (
    p_product_id,
    auth.uid(),
    v_prev_qty,
    p_new_quantity,
    p_new_quantity - v_prev_qty,
    coalesce(nullif(trim(p_reason), ''), 'Manual inventory update')
  );

  return v_updated;
end;
$$;

-- ROW LEVEL SECURITY (RLS)
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.store_settings enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.inventory_logs enable row level security;

-- PROFILES POLICIES
drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

drop policy if exists "Admins can update profiles" on public.profiles;
create policy "Admins can update profiles"
  on public.profiles for update
  using (public.is_admin())
  with check (public.is_admin());

-- CATEGORIES POLICIES
drop policy if exists "Public can view active categories" on public.categories;
create policy "Public can view active categories"
  on public.categories for select
  using (is_active = true or public.is_admin());

drop policy if exists "Admins can manage categories" on public.categories;
create policy "Admins can manage categories"
  on public.categories for all
  using (public.is_admin())
  with check (public.is_admin());

-- PRODUCTS POLICIES
drop policy if exists "Public can view products in active categories" on public.products;
create policy "Public can view products in active categories"
  on public.products for select
  using (
    public.is_admin()
    or exists (
      select 1 from public.categories c
      where c.id = products.category_id and c.is_active = true
    )
  );

drop policy if exists "Admins can manage products" on public.products;
create policy "Admins can manage products"
  on public.products for all
  using (public.is_admin())
  with check (public.is_admin());

-- STORE SETTINGS POLICIES
drop policy if exists "Public can view store settings" on public.store_settings;
create policy "Public can view store settings"
  on public.store_settings for select
  using (true);

drop policy if exists "Admins can manage store settings" on public.store_settings;
create policy "Admins can manage store settings"
  on public.store_settings for all
  using (public.is_admin())
  with check (public.is_admin());

-- ORDERS & ORDER ITEMS POLICIES (Admin read/write; customer writes go through server-side API validation)
drop policy if exists "Admins can manage orders" on public.orders;
create policy "Admins can manage orders"
  on public.orders for all
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can manage order items" on public.order_items;
create policy "Admins can manage order items"
  on public.order_items for all
  using (public.is_admin())
  with check (public.is_admin());

-- INVENTORY LOGS POLICIES
drop policy if exists "Admins can view and insert inventory logs" on public.inventory_logs;
create policy "Admins can view and insert inventory logs"
  on public.inventory_logs for all
  using (public.is_admin())
  with check (public.is_admin());

-- STORAGE BUCKET FOR PRODUCT, CATEGORY & BRANDING IMAGES
insert into storage.buckets (id, name, public)
values ('store-assets', 'store-assets', true)
on conflict (id) do update set public = true;

drop policy if exists "Public can read store assets" on storage.objects;
create policy "Public can read store assets"
  on storage.objects for select
  using (bucket_id = 'store-assets');

drop policy if exists "Admins can upload store assets" on storage.objects;
create policy "Admins can upload store assets"
  on storage.objects for insert
  with check (bucket_id = 'store-assets' and public.is_admin());

drop policy if exists "Admins can update store assets" on storage.objects;
create policy "Admins can update store assets"
  on storage.objects for update
  using (bucket_id = 'store-assets' and public.is_admin())
  with check (bucket_id = 'store-assets' and public.is_admin());

drop policy if exists "Admins can delete store assets" on storage.objects;
create policy "Admins can delete store assets"
  on storage.objects for delete
  using (bucket_id = 'store-assets' and public.is_admin());

-- REALTIME PUBLICATION
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'products'
  ) then
    alter publication supabase_realtime add table public.products;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'categories'
  ) then
    alter publication supabase_realtime add table public.categories;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'store_settings'
  ) then
    alter publication supabase_realtime add table public.store_settings;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'orders'
  ) then
    alter publication supabase_realtime add table public.orders;
  end if;
end $$;
