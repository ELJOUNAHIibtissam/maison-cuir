-- =============================================================================
-- Maison Ocre — catalogue schema, Row Level Security and Storage policies
-- =============================================================================
-- Run once on a fresh Supabase project (SQL editor or `supabase db push`).
--
-- Security model
--   • Visitors (anon) and signed-in non-admins can only READ active categories
--     and active products (and their images / variants).
--   • Only users whose profiles.role = 'admin' can write anything.
--   • Roles are never self-assignable: new accounts get role 'customer'; an admin
--     is promoted manually with SQL (see README). The service_role key is never
--     needed by the application.
-- =============================================================================

create extension if not exists pg_trgm with schema extensions;

-- -----------------------------------------------------------------------------
-- Types
-- -----------------------------------------------------------------------------
create type public.app_role as enum ('customer', 'admin');
create type public.product_status as enum ('draft', 'active');

-- -----------------------------------------------------------------------------
-- Shared trigger: keep updated_at current
-- -----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- profiles — one row per auth user, holds the authorization role
-- -----------------------------------------------------------------------------
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text check (char_length(full_name) <= 120),
  role        public.app_role not null default 'customer',
  created_at  timestamptz not null default now()
);

comment on column public.profiles.role is
  'Authorization role. Only changeable with SQL by a database owner — never from the API.';

-- Create a profile automatically for every new auth user (always as customer).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, nullif(new.raw_user_meta_data ->> 'full_name', ''));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Authorization helper used by every policy.
-- SECURITY DEFINER so it can read profiles without recursing into profiles' RLS.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- -----------------------------------------------------------------------------
-- categories (self-referencing for sub-categories)
-- -----------------------------------------------------------------------------
create table public.categories (
  id             uuid primary key default gen_random_uuid(),
  name           text not null check (char_length(name) between 1 and 80),
  slug           text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description    text check (char_length(description) <= 600),
  image_url      text,
  image_path     text,          -- Storage object path when the image lives in our bucket
  parent_id      uuid references public.categories (id) on delete set null,
  is_active      boolean not null default true,
  display_order  integer not null default 0,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  constraint categories_not_own_parent check (parent_id is null or parent_id <> id)
);

create index categories_parent_id_idx on public.categories (parent_id);
create index categories_active_order_idx on public.categories (is_active, display_order);

create trigger categories_set_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- products
-- -----------------------------------------------------------------------------
create table public.products (
  id                 uuid primary key default gen_random_uuid(),
  name               text not null check (char_length(name) between 1 and 120),
  slug               text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  sku                text not null unique check (char_length(sku) between 1 and 40),
  short_description  text check (char_length(short_description) <= 280),
  description        text check (char_length(description) <= 8000),
  category_id        uuid not null references public.categories (id) on delete restrict,
  price              numeric(10, 2) not null check (price >= 0),
  sale_price         numeric(10, 2) check (sale_price >= 0),
  material           text check (char_length(material) <= 160),
  leather_type       text check (char_length(leather_type) <= 160),
  dimensions         text check (char_length(dimensions) <= 160),
  -- Free-form, product-specific characteristics: [{ "label": "Doublure", "value": "Coton" }, …]
  specifications     jsonb not null default '[]'::jsonb check (jsonb_typeof(specifications) = 'array'),
  -- Label of the size-like variation axis: "Taille", "Pointure", "Longueur"…  (null = none)
  size_label         text check (char_length(size_label) <= 40),
  badges             text[] not null default '{}'
                       check (badges <@ array['Nouveau', 'Best-seller', 'Édition limitée']::text[]),
  status             public.product_status not null default 'draft',
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  constraint products_sale_below_price check (sale_price is null or sale_price < price)
);

create index products_category_id_idx on public.products (category_id);
create index products_status_idx on public.products (status);
create index products_created_at_idx on public.products (created_at desc);
create index products_updated_at_idx on public.products (updated_at desc);
create index products_name_trgm_idx on public.products using gin (name extensions.gin_trgm_ops);
create index products_sku_trgm_idx on public.products using gin (sku extensions.gin_trgm_ops);

create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- product_images
-- -----------------------------------------------------------------------------
create table public.product_images (
  id             uuid primary key default gen_random_uuid(),
  product_id     uuid not null references public.products (id) on delete cascade,
  image_url      text not null,
  storage_path   text,           -- null for external images (e.g. imported catalogue)
  alt            text check (char_length(alt) <= 200),
  is_primary     boolean not null default false,
  display_order  integer not null default 0,
  created_at     timestamptz not null default now()
);

create index product_images_product_order_idx on public.product_images (product_id, display_order);
-- At most one primary image per product.
create unique index product_images_one_primary_idx on public.product_images (product_id) where is_primary;

-- -----------------------------------------------------------------------------
-- product_variants (colour × size, each with its own stock)
-- -----------------------------------------------------------------------------
create table public.product_variants (
  id              uuid primary key default gen_random_uuid(),
  product_id      uuid not null references public.products (id) on delete cascade,
  color           text check (char_length(color) <= 60),
  color_hex       text check (color_hex ~ '^#[0-9a-fA-F]{6}$'),
  size            text check (char_length(size) <= 40),
  sku             text unique check (char_length(sku) <= 60),
  stock_quantity  integer not null default 0 check (stock_quantity >= 0),
  display_order   integer not null default 0,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  constraint product_variants_has_axis check (color is not null or size is not null)
);

create index product_variants_product_order_idx on public.product_variants (product_id, display_order);
create unique index product_variants_unique_combo_idx
  on public.product_variants (product_id, coalesce(color, ''), coalesce(size, ''));

create trigger product_variants_set_updated_at
  before update on public.product_variants
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Admin listing view (stock totals, primary image, category name).
-- security_invoker = true → the caller's RLS applies, the view leaks nothing.
-- -----------------------------------------------------------------------------
create view public.product_summaries
with (security_invoker = true) as
select
  p.id,
  p.name,
  p.slug,
  p.sku,
  p.category_id,
  c.name as category_name,
  p.price,
  p.sale_price,
  p.status,
  p.created_at,
  p.updated_at,
  coalesce(v.total_stock, 0)::integer as total_stock,
  coalesce(v.variant_count, 0)::integer as variant_count,
  img.image_url as primary_image_url
from public.products p
left join public.categories c on c.id = p.category_id
left join lateral (
  select sum(stock_quantity) as total_stock, count(*) as variant_count
  from public.product_variants pv
  where pv.product_id = p.id
) v on true
left join lateral (
  select pi.image_url
  from public.product_images pi
  where pi.product_id = p.id
  order by pi.is_primary desc, pi.display_order asc
  limit 1
) img on true;

-- =============================================================================
-- Row Level Security
-- =============================================================================
alter table public.profiles         enable row level security;
alter table public.categories       enable row level security;
alter table public.products         enable row level security;
alter table public.product_images   enable row level security;
alter table public.product_variants enable row level security;

-- profiles ---------------------------------------------------------------------
create policy "Users read their own profile, admins read all"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));

create policy "Users update their own profile"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- Column privileges: the API may only ever change full_name, never role.
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (full_name) on public.profiles to authenticated;

-- categories -------------------------------------------------------------------
create policy "Active categories are public"
  on public.categories for select to anon, authenticated
  using (is_active or (select public.is_admin()));

create policy "Admins insert categories"
  on public.categories for insert to authenticated
  with check ((select public.is_admin()));

create policy "Admins update categories"
  on public.categories for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "Admins delete categories"
  on public.categories for delete to authenticated
  using ((select public.is_admin()));

-- products ---------------------------------------------------------------------
-- A product is public when it is active AND its category is visible.
-- (The sub-select runs under the categories policy, so inactive categories hide their products.)
create policy "Active products are public"
  on public.products for select to anon, authenticated
  using (
    (select public.is_admin())
    or (status = 'active' and exists (select 1 from public.categories c where c.id = category_id))
  );

create policy "Admins insert products"
  on public.products for insert to authenticated
  with check ((select public.is_admin()));

create policy "Admins update products"
  on public.products for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "Admins delete products"
  on public.products for delete to authenticated
  using ((select public.is_admin()));

-- product_images ---------------------------------------------------------------
-- Visible exactly when the parent product is visible (sub-select inherits products' RLS).
create policy "Images of visible products are public"
  on public.product_images for select to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id));

create policy "Admins insert product images"
  on public.product_images for insert to authenticated
  with check ((select public.is_admin()));

create policy "Admins update product images"
  on public.product_images for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "Admins delete product images"
  on public.product_images for delete to authenticated
  using ((select public.is_admin()));

-- product_variants -------------------------------------------------------------
create policy "Variants of visible products are public"
  on public.product_variants for select to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id));

create policy "Admins insert product variants"
  on public.product_variants for insert to authenticated
  with check ((select public.is_admin()));

create policy "Admins update product variants"
  on public.product_variants for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "Admins delete product variants"
  on public.product_variants for delete to authenticated
  using ((select public.is_admin()));

-- Table privileges (RLS above decides which rows) -------------------------------
grant select on public.categories, public.products, public.product_images, public.product_variants
  to anon, authenticated;
grant insert, update, delete on public.categories, public.products, public.product_images, public.product_variants
  to authenticated;
revoke all on public.product_summaries from anon;
grant select on public.product_summaries to authenticated;

-- =============================================================================
-- Atomic product save (product + variants + images in one transaction)
-- SECURITY INVOKER: runs with the caller's rights, so RLS still applies.
-- Returns the product id and the Storage paths of images that were removed,
-- so the server can delete those files.
-- =============================================================================
create or replace function public.admin_save_product(
  p_product  jsonb,
  p_variants jsonb default '[]'::jsonb,
  p_images   jsonb default '[]'::jsonb
)
returns table (product_id uuid, removed_paths text[])
language plpgsql
security invoker
set search_path = ''
as $$
#variable_conflict use_column
declare
  v_id      uuid := nullif(p_product ->> 'id', '')::uuid;
  v_removed text[];
begin
  if not public.is_admin() then
    raise exception 'Accès refusé' using errcode = '42501';
  end if;

  if v_id is null then
    insert into public.products (
      name, slug, sku, short_description, description, category_id, price, sale_price,
      material, leather_type, dimensions, specifications, size_label, badges, status
    ) values (
      p_product ->> 'name',
      p_product ->> 'slug',
      p_product ->> 'sku',
      nullif(p_product ->> 'short_description', ''),
      nullif(p_product ->> 'description', ''),
      (p_product ->> 'category_id')::uuid,
      (p_product ->> 'price')::numeric,
      nullif(p_product ->> 'sale_price', '')::numeric,
      nullif(p_product ->> 'material', ''),
      nullif(p_product ->> 'leather_type', ''),
      nullif(p_product ->> 'dimensions', ''),
      coalesce(p_product -> 'specifications', '[]'::jsonb),
      nullif(p_product ->> 'size_label', ''),
      coalesce(array(select jsonb_array_elements_text(p_product -> 'badges')), '{}'),
      (p_product ->> 'status')::public.product_status
    )
    returning id into v_id;
  else
    update public.products set
      name              = p_product ->> 'name',
      slug              = p_product ->> 'slug',
      sku               = p_product ->> 'sku',
      short_description = nullif(p_product ->> 'short_description', ''),
      description       = nullif(p_product ->> 'description', ''),
      category_id       = (p_product ->> 'category_id')::uuid,
      price             = (p_product ->> 'price')::numeric,
      sale_price        = nullif(p_product ->> 'sale_price', '')::numeric,
      material          = nullif(p_product ->> 'material', ''),
      leather_type      = nullif(p_product ->> 'leather_type', ''),
      dimensions        = nullif(p_product ->> 'dimensions', ''),
      specifications    = coalesce(p_product -> 'specifications', '[]'::jsonb),
      size_label        = nullif(p_product ->> 'size_label', ''),
      badges            = coalesce(array(select jsonb_array_elements_text(p_product -> 'badges')), '{}'),
      status            = (p_product ->> 'status')::public.product_status
    where id = v_id;

    if not found then
      raise exception 'Produit introuvable' using errcode = 'P0002';
    end if;
  end if;

  -- Variants: delete the ones no longer present, then upsert the rest in order.
  delete from public.product_variants pv
  where pv.product_id = v_id
    and pv.id <> all (coalesce(array(
      select (e ->> 'id')::uuid from jsonb_array_elements(p_variants) e where coalesce(e ->> 'id', '') <> ''
    ), '{}'));

  insert into public.product_variants as pv (id, product_id, color, color_hex, size, sku, stock_quantity, display_order)
  select
    coalesce(nullif(e ->> 'id', '')::uuid, gen_random_uuid()),
    v_id,
    nullif(e ->> 'color', ''),
    nullif(e ->> 'color_hex', ''),
    nullif(e ->> 'size', ''),
    nullif(e ->> 'sku', ''),
    coalesce((e ->> 'stock_quantity')::integer, 0),
    (ord - 1)::integer
  from jsonb_array_elements(p_variants) with ordinality as t(e, ord)
  on conflict (id) do update set
    color          = excluded.color,
    color_hex      = excluded.color_hex,
    size           = excluded.size,
    sku            = excluded.sku,
    stock_quantity = excluded.stock_quantity,
    display_order  = excluded.display_order
  where pv.product_id = excluded.product_id;

  -- Images: collect removed storage paths, delete, then upsert in order.
  with removed as (
    delete from public.product_images pi
    where pi.product_id = v_id
      and pi.id <> all (coalesce(array(
        select (e ->> 'id')::uuid from jsonb_array_elements(p_images) e where coalesce(e ->> 'id', '') <> ''
      ), '{}'))
    returning pi.storage_path
  )
  select coalesce(array_agg(storage_path) filter (where storage_path is not null), '{}')
  into v_removed
  from removed;

  -- Clear the primary flag first so the "one primary" unique index never trips mid-update.
  update public.product_images set is_primary = false where product_images.product_id = v_id and is_primary;

  insert into public.product_images as pi (id, product_id, image_url, storage_path, alt, is_primary, display_order)
  select
    coalesce(nullif(e ->> 'id', '')::uuid, gen_random_uuid()),
    v_id,
    e ->> 'image_url',
    nullif(e ->> 'storage_path', ''),
    nullif(e ->> 'alt', ''),
    coalesce((e ->> 'is_primary')::boolean, false),
    (ord - 1)::integer
  from jsonb_array_elements(p_images) with ordinality as t(e, ord)
  on conflict (id) do update set
    image_url     = excluded.image_url,
    storage_path  = excluded.storage_path,
    alt           = excluded.alt,
    is_primary    = excluded.is_primary,
    display_order = excluded.display_order
  where pi.product_id = excluded.product_id;

  -- Guarantee exactly one primary image when the product has images.
  if not exists (select 1 from public.product_images where product_images.product_id = v_id and is_primary) then
    update public.product_images set is_primary = true
    where id = (
      select id from public.product_images
      where product_images.product_id = v_id
      order by display_order
      limit 1
    );
  end if;

  return query select v_id, v_removed;
end;
$$;

revoke all on function public.admin_save_product(jsonb, jsonb, jsonb) from public, anon;
grant execute on function public.admin_save_product(jsonb, jsonb, jsonb) to authenticated;

-- =============================================================================
-- Storage: public-read bucket for catalogue images, admin-only writes
-- =============================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'catalog',
  'catalog',
  true,
  5 * 1024 * 1024,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update set
  public             = excluded.public,
  file_size_limit    = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Files are served through the public URL; listing/reading through the API is admin-only.
create policy "Admins read catalog objects"
  on storage.objects for select to authenticated
  using (bucket_id = 'catalog' and (select public.is_admin()));

create policy "Admins upload catalog objects"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'catalog'
    and (select public.is_admin())
    and (storage.foldername(name))[1] in ('products', 'categories')
  );

create policy "Admins update catalog objects"
  on storage.objects for update to authenticated
  using (bucket_id = 'catalog' and (select public.is_admin()))
  with check (bucket_id = 'catalog' and (select public.is_admin()));

create policy "Admins delete catalog objects"
  on storage.objects for delete to authenticated
  using (bucket_id = 'catalog' and (select public.is_admin()));
