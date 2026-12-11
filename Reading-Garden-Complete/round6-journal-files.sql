-- Reading Garden, Round 6: pictures, PDFs and other files on journal entries.
-- Run once in Supabase: Dashboard > SQL Editor > New query > paste all of this > Run.
-- It adds one private storage bucket, four storage rules and three small functions.
-- It does not change any existing table, bucket or function. Running it twice is safe.
-- Until it runs, the app simply hides the "Add a photo or file" button.

-- 1. A private bucket. Each file can be up to 10 MB, and only these kinds are accepted.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('journal-files', 'journal-files', false, 10485760, array[
  'image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/heic', 'image/heif',
  'application/pdf', 'text/plain', 'text/markdown',
  'audio/mpeg', 'audio/mp4', 'audio/x-m4a', 'audio/aac', 'audio/wav',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- 2. How much room each person gets. Change 100 to give everyone more or less (in MB).
--    The free Supabase plan has about 1 GB of storage for the whole project.
create or replace function public.journal_files_cap() returns bigint
language sql immutable set search_path = '' as $$ select 100::bigint * 1024 * 1024 $$;

-- How much the signed-in person has used so far.
create or replace function public.journal_files_used() returns bigint
language sql stable security definer set search_path = '' as $$
  select coalesce(sum((o.metadata ->> 'size')::bigint), 0)::bigint
  from storage.objects o
  where o.bucket_id = 'journal-files' and (storage.foldername(o.name))[1] = (select auth.uid())::text
$$;

-- The app asks this first. If it answers, uploads are switched on.
create or replace function public.journal_files_status() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('ready', true, 'used', public.journal_files_used(), 'cap', public.journal_files_cap())
$$;

revoke all on function public.journal_files_used() from public, anon;
revoke all on function public.journal_files_status() from public, anon;
grant execute on function public.journal_files_used() to authenticated;
grant execute on function public.journal_files_status() to authenticated;

-- 3. Everyone keeps their own files in a folder named after their account.
--    Nobody else, friends included, can see, add, change or remove them.
drop policy if exists "journal files: read own" on storage.objects;
create policy "journal files: read own" on storage.objects for select to authenticated
  using (bucket_id = 'journal-files' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "journal files: add own" on storage.objects;
create policy "journal files: add own" on storage.objects for insert to authenticated
  with check (bucket_id = 'journal-files' and (storage.foldername(name))[1] = (select auth.uid())::text
    and public.journal_files_used() < public.journal_files_cap());

drop policy if exists "journal files: change own" on storage.objects;
create policy "journal files: change own" on storage.objects for update to authenticated
  using (bucket_id = 'journal-files' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'journal-files' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "journal files: remove own" on storage.objects;
create policy "journal files: remove own" on storage.objects for delete to authenticated
  using (bucket_id = 'journal-files' and (storage.foldername(name))[1] = (select auth.uid())::text);
