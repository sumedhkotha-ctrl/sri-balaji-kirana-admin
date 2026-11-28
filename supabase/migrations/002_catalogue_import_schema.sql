-- Migration: 002_catalogue_import_schema.sql
-- Adds SKU, brand, verification status, and suggested price tracking for catalogue imports

-- 1. Add new columns to products table if they do not exist
alter table public.products 
  add column if not exists sku text unique,
  add column if not exists brand text,
  add column if not exists suggested_price numeric(10, 2),
  add column if not exists image_search_query text,
  add column if not exists is_verified boolean not null default false,
  add column if not exists admin_price_verification_required boolean not null default true;

-- 2. Create index on sku for idempotent lookups
create index if not exists idx_products_sku on public.products (sku);
create index if not exists idx_products_brand on public.products (brand);
create index if not exists idx_products_verified on public.products (is_verified, is_available);

-- 3. Ensure the 10 standard categories exist with clean slugs
insert into public.categories (name, slug, description, image_url, display_order, is_active) values
  ('Rice & Grains', 'rice-and-grains', 'Aged Basmati, Sona Masoori, Raw, Boiled, Poha & Millets.', '/images/cat-rice.jpg', 1, true),
  ('Atta & Flours', 'atta-and-flours', 'Chakki Fresh Atta, Maida, Besan, Rice & Millet Flours.', '/images/cat-atta.jpg', 2, true),
  ('Pulses & Dals', 'pulses-and-dals', 'Toor, Moong, Chana, Urad, Masoor, Rajma & Whole Grains.', '/images/cat-dals.jpg', 3, true),
  ('Ghee & Edible Oils', 'ghee-and-edible-oils', 'Pure Cow Ghee, Sunflower, Mustard, Groundnut & Sesame Oils.', '/images/cat-oils.jpg', 4, true),
  ('Masala & Spices', 'masala-and-spices', 'Pure Ground Spices, Blended Masalas, Whole Seeds & Hing.', '/images/cat-spices.jpg', 5, true),
  ('Dry Fruits & Nuts', 'dry-fruits-and-nuts', 'Almonds, Cashews, Walnuts, Pistachios, Raisins & Dates.', '/images/cat-dry-fruits.jpg', 6, true),
  ('Snacks & Biscuits', 'snacks-and-biscuits', 'Biscuits, Cookies, Chips, Namkeen & Quick Noodles.', '/images/cat-snacks.jpg', 7, true),
  ('Beverages', 'beverages', 'Tea Leaves, Instant Coffee, Health Drinks & Juices.', '/images/cat-beverages.jpg', 8, true),
  ('Household Essentials', 'household-essentials', 'Detergents, Dishwash, Surface Cleaners & Pooja Items.', '/images/cat-household.jpg', 9, true),
  ('Personal Care', 'personal-care', 'Bathing Soaps, Face Wash, Shampoos, Hair Oils & Toothpaste.', '/images/cat-personal-care.jpg', 10, true)
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  display_order = excluded.display_order,
  is_active = true;

-- 4. Update existing categories if needed so legacy categories map smoothly
update public.categories set name = 'Rice & Grains', slug = 'rice-and-grains' where slug in ('rice-and-rice-products');
update public.categories set name = 'Atta & Flours', slug = 'atta-and-flours' where slug in ('atta-and-flour');
update public.categories set name = 'Pulses & Dals', slug = 'pulses-and-dals' where slug in ('dals-and-pulses');
update public.categories set name = 'Ghee & Edible Oils', slug = 'ghee-and-edible-oils' where slug in ('cooking-oil-and-ghee');
update public.categories set name = 'Masala & Spices', slug = 'masala-and-spices' where slug in ('spices-and-masalas');
update public.categories set name = 'Dry Fruits & Nuts', slug = 'dry-fruits-and-nuts' where slug in ('dry-fruits');
update public.categories set name = 'Snacks & Biscuits', slug = 'snacks-and-biscuits' where slug in ('snacks-and-biscuits');

-- 5. RPC for bulk product import / upsert by SKU
create or replace function public.upsert_catalogue_product(
  p_sku text,
  p_category_id uuid,
  p_brand text,
  p_name text,
  p_pack_size text,
  p_suggested_price numeric,
  p_image_search_query text,
  p_image_url text,
  p_description text,
  p_initial_stock integer,
  p_is_available boolean,
  p_is_featured boolean
)
returns public.products
language plpgsql
security definer
set search_path = public
as $$
declare
  v_prod public.products;
  v_slug text;
begin
  if not public.is_admin() then
    raise exception 'Unauthorized: Admin access required';
  end if;

  v_slug := lower(regexp_replace(trim(p_name || '-' || p_pack_size || '-' || p_sku), '[^a-zA-Z0-9]+', '-', 'g'));

  insert into public.products (
    sku,
    category_id,
    brand,
    name,
    slug,
    unit,
    price,
    suggested_price,
    image_search_query,
    image_url,
    description,
    stock_quantity,
    min_stock_level,
    is_available,
    is_featured,
    is_verified,
    admin_price_verification_required
  ) values (
    p_sku,
    p_category_id,
    p_brand,
    p_name,
    v_slug,
    p_pack_size,
    coalesce(p_suggested_price, 0),
    p_suggested_price,
    p_image_search_query,
    nullif(trim(p_image_url), ''),
    p_description,
    coalesce(p_initial_stock, 0),
    5,
    coalesce(p_is_available, false),
    coalesce(p_is_featured, false),
    false,
    true
  )
  on conflict (sku) do update set
    category_id = excluded.category_id,
    brand = excluded.brand,
    name = excluded.name,
    unit = excluded.unit,
    suggested_price = excluded.suggested_price,
    image_search_query = excluded.image_search_query,
    description = excluded.description,
    image_url = coalesce(nullif(trim(excluded.image_url), ''), products.image_url)
  returning * into v_prod;

  return v_prod;
end;
$$;
