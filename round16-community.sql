-- Reading Garden, Round 16: the community garden.
-- Readers share a line for a mood. Every line waits, hidden, until the gardener approves it.
-- Run this once in Supabase, under SQL editor. It adds one table and three functions and changes nothing else.
--
-- To approve lines later, in the SQL editor:
--   select id, mood, body, source, name, created_at from public.community_blooms where status = 'waiting' order by created_at;
--   update public.community_blooms set status = 'approved', approved_at = now() where id in (1, 2, 3);
--   update public.community_blooms set status = 'hidden' where id = 4;

create table if not exists public.community_blooms (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  mood text not null check (mood in ('Tender','Hopeful','Grieving','Restless','Tired','Brave','Lonely','Grateful')),
  body text not null check (char_length(body) between 2 and 400),
  source text not null default '' check (char_length(source) <= 120),
  name text not null default '' check (char_length(name) <= 40),
  status text not null default 'waiting' check (status in ('waiting','approved','hidden')),
  created_at timestamptz not null default now(),
  approved_at timestamptz
);
create index if not exists community_blooms_mood_status on public.community_blooms (mood, status);
create index if not exists community_blooms_user on public.community_blooms (user_id, created_at desc);

alter table public.community_blooms enable row level security;
-- Readers can see only their own lines directly. Approved lines reach others only through draw_bloom.
drop policy if exists "own blooms" on public.community_blooms;
create policy "own blooms" on public.community_blooms for select to authenticated using (user_id = auth.uid());
revoke all on public.community_blooms from anon, authenticated;
grant select on public.community_blooms to authenticated;

-- Share a line. It waits for the gardener. At most 10 a day per reader.
create or replace function public.submit_bloom(p_mood text, p_body text, p_source text default '', p_name text default '')
returns bigint language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); n int; new_id bigint;
begin
  if me is null then raise exception 'Sign in first.'; end if;
  select count(*) into n from public.community_blooms where user_id = me and created_at > now() - interval '1 day';
  if n >= 10 then raise exception 'That’s plenty for today. Thank you.'; end if;
  insert into public.community_blooms (user_id, mood, body, source, name)
  values (me, p_mood, btrim(p_body), left(btrim(coalesce(p_source, '')), 120), left(btrim(coalesce(p_name, '')), 40))
  returning id into new_id;
  return new_id;
end $$;

-- One approved line for a mood, picked at random. Returns null when there are none yet.
create or replace function public.draw_bloom(p_mood text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('body', b.body, 'source', b.source, 'name', b.name)
  from public.community_blooms b
  where b.status = 'approved' and b.mood = p_mood and auth.uid() is not null
  order by random() limit 1
$$;

-- The lines you have shared, and whether each is growing yet.
create or replace function public.my_blooms()
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', b.id, 'mood', b.mood, 'body', b.body, 'status', b.status) order by b.created_at desc), '[]'::jsonb)
  from (select * from public.community_blooms where user_id = auth.uid() order by created_at desc limit 30) b
$$;

revoke all on function public.submit_bloom(text, text, text, text), public.draw_bloom(text), public.my_blooms() from public, anon;
grant execute on function public.submit_bloom(text, text, text, text), public.draw_bloom(text), public.my_blooms() to authenticated;
