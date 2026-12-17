insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'vicevault-media',
  'vicevault-media',
  false,
  52428800,
  array['video/mp4', 'video/quicktime', 'image/jpeg', 'image/png']
)
on conflict (id) do nothing;

create policy "vicevault_media_select_own"
  on storage.objects
  for select
  to authenticated
  using (bucket_id = 'vicevault-media' and (select auth.uid())::text = (storage.foldername(name))[1]);

create policy "vicevault_media_insert_own"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'vicevault-media' and (select auth.uid())::text = (storage.foldername(name))[1]);

create policy "vicevault_media_update_own"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'vicevault-media' and (select auth.uid())::text = (storage.foldername(name))[1])
  with check (bucket_id = 'vicevault-media' and (select auth.uid())::text = (storage.foldername(name))[1]);

create policy "vicevault_media_delete_own"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'vicevault-media' and (select auth.uid())::text = (storage.foldername(name))[1]);
