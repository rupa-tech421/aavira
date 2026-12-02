-- AAVIRA Phase 2: Row Level Security (RLS) Policies

-- Helper function to check whether current authenticated user is an admin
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

-- Prevent non-admin users from escalating their role on profile update
create or replace function public.prevent_role_self_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role then
    if current_setting('role', true) <> 'service_role' and not public.is_admin() then
      raise exception 'Permission denied: users cannot modify their own role.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_prevent_role_self_escalation on public.profiles;
create trigger trg_prevent_role_self_escalation
  before update on public.profiles
  for each row execute function public.prevent_role_self_escalation();

-- Enable RLS on all tables
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.collections enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.product_variants enable row level security;
alter table public.cart_items enable row level security;
alter table public.contact_messages enable row level security;
alter table public.newsletter_subscribers enable row level security;

-- PROFILES
create policy "Users can view own profile or admin can view all"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

create policy "Users can update own profile without escalating role"
  on public.profiles for update
  using (auth.uid() = id or public.is_admin())
  with check (
    public.is_admin()
    or (
      auth.uid() = id
      and role = (select p.role from public.profiles p where p.id = auth.uid())
    )
  );

-- CATEGORIES
create policy "Public can read active categories"
  on public.categories for select
  using (is_active = true or public.is_admin());

create policy "Admins can insert categories"
  on public.categories for insert
  with check (public.is_admin());

create policy "Admins can update categories"
  on public.categories for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins can delete categories"
  on public.categories for delete
  using (public.is_admin());

-- COLLECTIONS
create policy "Public can read active collections"
  on public.collections for select
  using (is_active = true or public.is_admin());

create policy "Admins can insert collections"
  on public.collections for insert
  with check (public.is_admin());

create policy "Admins can update collections"
  on public.collections for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins can delete collections"
  on public.collections for delete
  using (public.is_admin());

-- PRODUCTS
create policy "Public can read published products"
  on public.products for select
  using (is_published = true or public.is_admin());

create policy "Admins can insert products"
  on public.products for insert
  with check (public.is_admin());

create policy "Admins can update products"
  on public.products for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins can delete products"
  on public.products for delete
  using (public.is_admin());

-- PRODUCT IMAGES
create policy "Public can read images of published products"
  on public.product_images for select
  using (
    public.is_admin()
    or exists (
      select 1 from public.products p
      where p.id = product_images.product_id
        and p.is_published = true
    )
  );

create policy "Admins can insert product images"
  on public.product_images for insert
  with check (public.is_admin());

create policy "Admins can update product images"
  on public.product_images for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins can delete product images"
  on public.product_images for delete
  using (public.is_admin());

-- PRODUCT VARIANTS
create policy "Public can read variants of published products"
  on public.product_variants for select
  using (
    public.is_admin()
    or exists (
      select 1 from public.products p
      where p.id = product_variants.product_id
        and p.is_published = true
    )
  );

create policy "Admins can insert product variants"
  on public.product_variants for insert
  with check (public.is_admin());

create policy "Admins can update product variants"
  on public.product_variants for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins can delete product variants"
  on public.product_variants for delete
  using (public.is_admin());

-- CART ITEMS (strictly user-scoped)
create policy "Users can view own cart items"
  on public.cart_items for select
  using (auth.uid() = user_id);

create policy "Users can insert own cart items for published products"
  on public.cart_items for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.products p
      where p.id = cart_items.product_id
        and p.is_published = true
    )
  );

create policy "Users can update own cart items"
  on public.cart_items for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete own cart items"
  on public.cart_items for delete
  using (auth.uid() = user_id);

-- CONTACT MESSAGES (public insert only; never publicly readable)
create policy "Anyone can submit contact messages"
  on public.contact_messages for insert
  with check (true);

create policy "Only admins can read contact messages"
  on public.contact_messages for select
  using (public.is_admin());

create policy "Only admins can update contact messages"
  on public.contact_messages for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "Only admins can delete contact messages"
  on public.contact_messages for delete
  using (public.is_admin());

-- NEWSLETTER SUBSCRIBERS (public insert only; admin read/delete)
create policy "Anyone can subscribe to newsletter"
  on public.newsletter_subscribers for insert
  with check (true);

create policy "Only admins can read newsletter subscribers"
  on public.newsletter_subscribers for select
  using (public.is_admin());

create policy "Only admins can delete newsletter subscribers"
  on public.newsletter_subscribers for delete
  using (public.is_admin());
