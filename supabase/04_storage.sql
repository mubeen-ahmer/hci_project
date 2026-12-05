-- talkboard/supabase/04_storage.sql
-- Run 4th. Private bucket for custom symbol photos. Each user can only touch files inside their own folder.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('symbol-photos', 'symbol-photos', false, 2097152, array['image/jpeg'])
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "symbol photos read own"   on storage.objects;
drop policy if exists "symbol photos insert own" on storage.objects;
drop policy if exists "symbol photos delete own" on storage.objects;

create policy "symbol photos read own" on storage.objects for select to authenticated
  using (bucket_id = 'symbol-photos' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "symbol photos insert own" on storage.objects for insert to authenticated
  with check (bucket_id = 'symbol-photos' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "symbol photos delete own" on storage.objects for delete to authenticated
  using (bucket_id = 'symbol-photos' and (storage.foldername(name))[1] = auth.uid()::text);
