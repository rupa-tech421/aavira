
-- AAVIRA: Storage bucket for category and collection images

-- Create or update the Aavira image bucket
insert into storage.buckets (
  id, name, public, file_size_limit, allowed_mime_types
)
values (
  'aavira-images',
  'aavira-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Remove old policies if they exist
drop policy if exists "Public can view published product images" on storage.objects;
drop policy if exists "Admins can upload product images" on storage.objects;
drop policy if exists "Admins can update product images" on storage.objects;
drop policy if exists "Admins can delete product images" on storage.objects;

-- Public can view and list Aavira images
create policy "Public can view Aavira images"
on storage.objects
for select
using (
  bucket_id = 'aavira-images'
);

-- Only administrators can upload images
create policy "Admins can upload Aavira images"
on storage.objects
for insert
with check (
  bucket_id = 'aavira-images'
  and public.is_admin()
);

-- Only administrators can update images
create policy "Admins can update Aavira images"
on storage.objects
for update
using (
  bucket_id = 'aavira-images'
  and public.is_admin()
)
with check (
  bucket_id = 'aavira-images'
  and public.is_admin()
);

-- Only administrators can delete images
create policy "Admins can delete Aavira images"
on storage.objects
for delete
using (
  bucket_id = 'aavira-images'
  and public.is_admin()
);
