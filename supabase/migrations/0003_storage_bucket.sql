-- AAVIRA Phase 2: Supabase Storage Bucket & Policies for Product Images

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  5242880, -- 5 MB max per image
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Public read access for images belonging to published products (admins can view all)
create policy "Public can view published product images"
  on storage.objects for select
  using (
    bucket_id = 'product-images'
    and (
      public.is_admin()
      or exists (
        select 1
        from public.product_images pi
        join public.products p on p.id = pi.product_id
        where pi.storage_path = name
          and p.is_published = true
      )
    )
  );

-- Only administrators can upload, update, or delete product images
create policy "Admins can upload product images"
  on storage.objects for insert
  with check (
    bucket_id = 'product-images'
    and public.is_admin()
  );

create policy "Admins can update product images"
  on storage.objects for update
  using (
    bucket_id = 'product-images'
    and public.is_admin()
  )
  with check (
    bucket_id = 'product-images'
    and public.is_admin()
  );

create policy "Admins can delete product images"
  on storage.objects for delete
  using (
    bucket_id = 'product-images'
    and public.is_admin()
  );
