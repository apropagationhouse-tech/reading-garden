-- Reading Garden · Round 8: friends, visits, a friends feed, who's here, messages and video.
-- Run this once in Supabase > SQL Editor > New query > paste > Run.
-- Safe to run again. It only adds new tables and functions, and keeps your book clubs and messages.
--
-- Privacy: every new table has Row Level Security on. The app reaches them only through the
-- functions below, which check that two people are friends and that neither has blocked the other.
-- Friends see nothing but a name until a reader turns sharing on in Friends > What friends see.

-- ---------- tables ----------
create table if not exists public.rg_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  username text unique check (username ~ '^[a-z0-9_]{3,20}$'),
  display text not null default '' check (length(display) <= 40),
  invite text not null unique,
  share_book boolean not null default false,
  share_garden boolean not null default false,
  share_feed boolean not null default false,
  invisible boolean not null default false,
  seen_at timestamptz,
  created_at timestamptz not null default now()
);
create table if not exists public.rg_friends (
  a uuid not null references auth.users(id) on delete cascade,
  b uuid not null references auth.users(id) on delete cascade,
  asked_by uuid not null,
  status text not null default 'asked' check (status in ('asked', 'friends')),
  at timestamptz not null default now(),
  primary key (a, b), check (a < b)
);
create table if not exists public.rg_blocks (
  blocker uuid not null references auth.users(id) on delete cascade,
  blocked uuid not null references auth.users(id) on delete cascade,
  at timestamptz not null default now(),
  primary key (blocker, blocked)
);
create table if not exists public.rg_reports (
  id bigint generated always as identity primary key,
  reporter uuid references auth.users(id) on delete set null,
  about uuid references auth.users(id) on delete set null,
  reason text not null check (reason in ('spam', 'unkind', 'unsafe', 'other')),
  body text not null default '' check (length(body) <= 2000),
  status text not null default 'new',
  at timestamptz not null default now()
);
create table if not exists public.rg_garden_snaps (
  user_id uuid primary key references auth.users(id) on delete cascade,
  snap jsonb not null default '{}'::jsonb check (length(snap::text) < 60000),
  at timestamptz not null default now()
);
create table if not exists public.rg_feed (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('finished', 'started', 'quote')),
  data jsonb not null default '{}'::jsonb check (length(data::text) < 2000),
  at timestamptz not null default now()
);
create index if not exists rg_feed_user_at on public.rg_feed (user_id, at desc);
create table if not exists public.rg_dm (
  id bigint generated always as identity primary key,
  from_user uuid not null references auth.users(id) on delete cascade,
  to_user uuid not null references auth.users(id) on delete cascade,
  kind text not null default 'text' check (kind in ('text', 'call', 'seed', 'page', 'visit')),
  body text not null check (length(body) between 1 and 2000),
  meta jsonb not null default '{}'::jsonb check (length(meta::text) < 1000),
  at timestamptz not null default now(),
  read_at timestamptz
);
create index if not exists rg_dm_to on public.rg_dm (to_user, at desc);
create index if not exists rg_dm_from on public.rg_dm (from_user, at desc);
-- more than one book club garden: every garden you belong to. circle_members keeps the one that's open.
create table if not exists public.rg_circle_links (
  user_id uuid not null references auth.users(id) on delete cascade,
  circle_id uuid not null references public.circles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (user_id, circle_id)
);
insert into public.rg_circle_links (user_id, circle_id, joined_at)
  select user_id, circle_id, joined_at from public.circle_members on conflict do nothing;

alter table public.rg_profiles enable row level security;
alter table public.rg_friends enable row level security;
alter table public.rg_blocks enable row level security;
alter table public.rg_reports enable row level security;
alter table public.rg_garden_snaps enable row level security;
alter table public.rg_feed enable row level security;
alter table public.rg_dm enable row level security;
alter table public.rg_circle_links enable row level security;
-- the only direct read: your own messages, so new ones can arrive live
drop policy if exists "own messages: read" on public.rg_dm;
create policy "own messages: read" on public.rg_dm for select to authenticated
  using ((select auth.uid()) = from_user or (select auth.uid()) = to_user);
revoke all on public.rg_profiles, public.rg_friends, public.rg_blocks, public.rg_reports, public.rg_garden_snaps,
  public.rg_feed, public.rg_dm, public.rg_circle_links from anon, authenticated;
grant select on public.rg_dm to authenticated;
do $$ begin alter publication supabase_realtime add table public.rg_dm; exception when others then null; end $$;

-- ---------- helpers ----------
create or replace function public._rg_prof(u uuid) returns public.rg_profiles
language plpgsql security definer set search_path = '' as $$
declare p public.rg_profiles;
begin
  select * into p from public.rg_profiles where user_id = u;
  if found then return p; end if;
  loop
    begin
      insert into public.rg_profiles (user_id, invite, display)
      values (u, public._rg_code(8), coalesce((select left(card->>'n', 40) from public.gardens where user_id = u), ''))
      returning * into p;
      return p;
    exception when unique_violation then
      select * into p from public.rg_profiles where user_id = u;
      if found then return p; end if;
    end;
  end loop;
end $$;
create or replace function public._rg_blocked(x uuid, y uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.rg_blocks where (blocker = x and blocked = y) or (blocker = y and blocked = x)) $$;
create or replace function public._rg_pals(x uuid, y uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select x <> y and not public._rg_blocked(x, y) and exists (select 1 from public.rg_friends
    where a = least(x, y) and b = greatest(x, y) and status = 'friends') $$;
create or replace function public._rg_who(p public.rg_profiles) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object('id', p.user_id, 'username', p.username, 'name', coalesce(nullif(p.display, ''), p.username, 'A reader')) $$;
revoke execute on function public._rg_prof(uuid), public._rg_blocked(uuid, uuid), public._rg_pals(uuid, uuid) from public, anon, authenticated;

-- ---------- you ----------
create or replace function public.social_status() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := public._rg_me(); p public.rg_profiles := public._rg_prof(u);
begin
  return public._rg_who(p) || jsonb_build_object('invite', p.invite, 'book', p.share_book, 'garden', p.share_garden,
    'feed', p.share_feed, 'invisible', p.invisible);
end $$;
create or replace function public.set_profile(p_username text, p_name text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := public._rg_me(); n text := lower(trim(coalesce(p_username, '')));
begin
  perform public._rg_prof(u);
  if n !~ '^[a-z0-9_]{3,20}$' then raise exception 'Use 3 to 20 letters, numbers or _ for your username.'; end if;
  begin
    update public.rg_profiles set username = n, display = left(trim(coalesce(p_name, '')), 40) where user_id = u;
  exception when unique_violation then raise exception 'That username is taken. Try another.';
  end;
  return public.social_status();
end $$;
create or replace function public.set_privacy(p_book boolean, p_garden boolean, p_feed boolean, p_invisible boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := public._rg_me();
begin
  perform public._rg_prof(u);
  update public.rg_profiles set share_book = coalesce(p_book, false), share_garden = coalesce(p_garden, false),
    share_feed = coalesce(p_feed, false), invisible = coalesce(p_invisible, false),
    seen_at = case when coalesce(p_invisible, false) then null else seen_at end where user_id = u;
  if not coalesce(p_garden, false) then delete from public.rg_garden_snaps where user_id = u; end if;
  if not coalesce(p_feed, false) then delete from public.rg_feed where user_id = u; end if;
  return public.social_status();
end $$;
-- a quiet "I'm here" every minute while the app is open. Hidden readers send nothing.
create or replace function public.social_here() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := public._rg_me(); p public.rg_profiles := public._rg_prof(u);
begin
  if not p.invisible then update public.rg_profiles set seen_at = now() where user_id = u; end if;
  return jsonb_build_object(
    'unread', (select count(*) from public.rg_dm d where d.to_user = u and d.read_at is null and not public._rg_blocked(u, d.from_user)),
    'asks', (select count(*) from public.rg_friends f where (f.a = u or f.b = u) and f.status = 'asked' and f.asked_by <> u
      and not public._rg_blocked(f.a, f.b)));
end $$;

-- ---------- friends ----------
create or replace function public.friends_list() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := public._rg_me();
begin
  perform public._rg_prof(u);
  return jsonb_build_object(
    'friends', coalesce((select jsonb_agg(public._rg_who(p) || jsonb_build_object(
        'here', not p.invisible and p.seen_at > now() - interval '150 seconds',
        'seen', case when p.invisible then null else (extract(epoch from p.seen_at) * 1000)::bigint end,
        'card', case when p.share_book then (select g.card - 'on' from public.gardens g where g.user_id = p.user_id) end,
        'garden', p.share_garden and exists (select 1 from public.rg_garden_snaps s where s.user_id = p.user_id),
        'unread', (select count(*) from public.rg_dm d where d.to_user = u and d.from_user = p.user_id and d.read_at is null),
        'last', (select jsonb_build_object('t', left(d.body, 80), 'k', d.kind, 'me', d.from_user = u, 'at', (extract(epoch from d.at) * 1000)::bigint)
          from public.rg_dm d where (d.from_user = u and d.to_user = p.user_id) or (d.from_user = p.user_id and d.to_user = u) order by d.at desc limit 1))
        order by (not p.invisible and p.seen_at > now() - interval '150 seconds') desc, lower(coalesce(nullif(p.display, ''), p.username)))
      from public.rg_friends f join public.rg_profiles p on p.user_id = case when f.a = u then f.b else f.a end
      where (f.a = u or f.b = u) and f.status = 'friends' and not public._rg_blocked(f.a, f.b)), '[]'::jsonb),
    'asked_me', coalesce((select jsonb_agg(public._rg_who(p)) from public.rg_friends f join public.rg_profiles p on p.user_id = f.asked_by
      where (f.a = u or f.b = u) and f.status = 'asked' and f.asked_by <> u and not public._rg_blocked(f.a, f.b)), '[]'::jsonb),
    'i_asked', coalesce((select jsonb_agg(public._rg_who(p)) from public.rg_friends f join public.rg_profiles p on p.user_id = case when f.a = u then f.b else f.a end
      where (f.a = u or f.b = u) and f.status = 'asked' and f.asked_by = u), '[]'::jsonb),
    'blocked', coalesce((select jsonb_agg(public._rg_who(p)) from public.rg_blocks k join public.rg_profiles p on p.user_id = k.blocked where k.blocker = u), '[]'::jsonb));
end $$;
create or replace function public.find_reader(p_username text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := public._rg_me(); p public.rg_profiles;
begin
  select * into p from public.rg_profiles where username = lower(trim(coalesce(p_username, ''))) and user_id <> u;
  if not found or public._rg_blocked(u, p.user_id) then return null; end if;
  return public._rg_who(p);
end $$;
create or replace function public.invite_info(p_invite text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := public._rg_me(); p public.rg_profiles;
begin
  select * into p from public.rg_profiles where invite = upper(regexp_replace(coalesce(p_invite, ''), '\s', '', 'g')) and user_id <> u;
  if not found or public._rg_blocked(u, p.user_id) then return null; end if;
  return public._rg_who(p);
end $$;
create or replace function public.ask_friend(p_id uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare u uuid := public._rg_me(); f public.rg_friends;
begin
  perform public._rg_prof(u);
  if p_id is null or p_id = u or not exists (select 1 from public.rg_profiles where user_id = p_id) then return 'none'; end if;
  if public._rg_blocked(u, p_id) then return 'none'; end if;
  select * into f from public.rg_friends where a = least(u, p_id) and b = greatest(u, p_id);
  if found then
    if f.status = 'friends' then return 'friends'; end if;
    if f.asked_by <> u then update public.rg_friends set status = 'friends', at = now() where a = f.a and b = f.b; return 'friends'; end if;
    return 'asked';
  end if;
  if (select count(*) from public.rg_friends where asked_by = u and at > now() - interval '1 day') >= 30 then raise exception 'That’s a lot of asks for one day. Try again tomorrow.'; end if;
  insert into public.rg_friends (a, b, asked_by) values (least(u, p_id), greatest(u, p_id), u);
  return 'asked';
end $$;
create or replace function public.answer_friend(p_id uuid, p_yes boolean) returns text
language plpgsql security definer set search_path = '' as $$
declare u uuid := public._rg_me();
begin
  if coalesce(p_yes, false) then
    update public.rg_friends set status = 'friends', at = now() where a = least(u, p_id) and b = greatest(u, p_id) and asked_by = p_id and status = 'asked';
    return case when found then 'friends' else 'none' end;
  end if;
  delete from public.rg_friends where a = least(u, p_id) and b = greatest(u, p_id) and status = 'asked';
  return 'declined';
end $$;
create or replace function public.remove_friend(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare u uuid := public._rg_me();
begin
  delete from public.rg_friends where a = least(u, p_id) and b = greatest(u, p_id);
end $$;
create or replace function public.block_reader(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare u uuid := public._rg_me();
begin
  if p_id is null or p_id = u then return; end if;
  delete from public.rg_friends where a = least(u, p_id) and b = greatest(u, p_id);
  insert into public.rg_blocks (blocker, blocked) values (u, p_id) on conflict do nothing;
end $$;
create or replace function public.unblock_reader(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare u uuid := public._rg_me();
begin
  delete from public.rg_blocks where blocker = u and blocked = p_id;
end $$;
-- reports land in the rg_reports table (Table Editor) for the gardener to read
create or replace function public.report_reader(p_id uuid, p_reason text, p_body text) returns void
language plpgsql security definer set search_path = '' as $$
declare u uuid := public._rg_me();
begin
  if (select count(*) from public.rg_reports where reporter = u and at > now() - interval '1 day') >= 10 then raise exception 'Thank you. We have your reports already.'; end if;
  insert into public.rg_reports (reporter, about, reason, body)
  values (u, p_id, case when p_reason in ('spam', 'unkind', 'unsafe') then p_reason else 'other' end, left(coalesce(p_body, ''), 2000));
end $$;

-- ---------- gardens to visit and the friends feed ----------
create or replace function public.share_garden(p_snap jsonb) returns boolean
language plpgsql security definer set search_path = '' as $$
declare u uuid := public._rg_me(); p public.rg_profiles := public._rg_prof(u);
begin
  if not p.share_garden then delete from public.rg_garden_snaps where user_id = u; return false; end if;
  if jsonb_typeof(p_snap) <> 'object' or length(p_snap::text) >= 60000 then raise exception 'Garden too large to share.'; end if;
  insert into public.rg_garden_snaps (user_id, snap, at) values (u, p_snap, now())
  on conflict (user_id) do update set snap = excluded.snap, at = now();
  return true;
end $$;
create or replace function public.visit_garden(p_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := public._rg_me(); p public.rg_profiles;
begin
  if not public._rg_pals(u, p_id) then return null; end if;
  select * into p from public.rg_profiles where user_id = p_id;
  if not p.share_garden then return null; end if;
  return public._rg_who(p) || jsonb_build_object('snap', (select snap from public.rg_garden_snaps where user_id = p_id),
    'at', (select (extract(epoch from at) * 1000)::bigint from public.rg_garden_snaps where user_id = p_id));
end $$;
create or replace function public.post_feed(p_kind text, p_data jsonb) returns boolean
language plpgsql security definer set search_path = '' as $$
declare u uuid := public._rg_me(); p public.rg_profiles := public._rg_prof(u);
begin
  if not p.share_feed or p_kind not in ('finished', 'started', 'quote') or jsonb_typeof(p_data) <> 'object' or length(p_data::text) >= 2000 then return false; end if;
  if exists (select 1 from public.rg_feed where user_id = u and kind = p_kind and data->>'t' = p_data->>'t' and at > now() - interval '3 days') then return false; end if;
  if (select count(*) from public.rg_feed where user_id = u and at > now() - interval '1 hour') >= 20 then return false; end if;
  insert into public.rg_feed (user_id, kind, data) values (u, p_kind, p_data);
  delete from public.rg_feed where user_id = u and id not in (select id from public.rg_feed where user_id = u order by at desc limit 200);
  return true;
end $$;
create or replace function public.friends_feed() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := public._rg_me();
begin
  return coalesce((select jsonb_agg(x order by (x->>'at')::bigint desc) from (
    select jsonb_build_object('id', e.id, 'k', e.kind, 'd', e.data, 'me', e.user_id = u, 'at', (extract(epoch from e.at) * 1000)::bigint) || public._rg_who(p) x
    from public.rg_feed e join public.rg_profiles p on p.user_id = e.user_id
    where p.share_feed and (e.user_id = u or public._rg_pals(u, e.user_id)) and e.at > now() - interval '60 days'
    order by e.at desc limit 40) s), '[]'::jsonb);
end $$;
create or replace function public.delete_feed(p_id bigint) returns void
language plpgsql security definer set search_path = '' as $$
declare u uuid := public._rg_me();
begin
  delete from public.rg_feed where id = p_id and user_id = u;
end $$;

-- ---------- messages between two friends ----------
create or replace function public.send_dm(p_to uuid, p_kind text, p_body text, p_meta jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := public._rg_me(); v text := left(trim(coalesce(p_body, '')), 2000); k text := coalesce(p_kind, 'text'); r public.rg_dm;
begin
  if not public._rg_pals(u, p_to) then raise exception 'You can only write to friends.'; end if;
  if v = '' then raise exception 'Write a few words first.'; end if;
  if k not in ('text', 'call', 'seed', 'page', 'visit') then k := 'text'; end if;
  if k = 'call' and (v !~* '^https://' or length(v) > 300) then raise exception 'Use a link that starts with https://'; end if;
  if (select count(*) from public.rg_dm where from_user = u and at > now() - interval '1 minute') >= 20 then raise exception 'Slow down a little.'; end if;
  insert into public.rg_dm (from_user, to_user, kind, body, meta)
  values (u, p_to, k, v, case when jsonb_typeof(p_meta) = 'object' and length(p_meta::text) < 1000 then p_meta else '{}'::jsonb end)
  returning * into r;
  return jsonb_build_object('id', r.id, 'at', (extract(epoch from r.at) * 1000)::bigint);
end $$;
create or replace function public.dm_thread(p_with uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := public._rg_me();
begin
  if not public._rg_pals(u, p_with) then return null; end if;
  update public.rg_dm set read_at = now() where to_user = u and from_user = p_with and read_at is null;
  return coalesce((select jsonb_agg(x order by (x->>'at')::bigint) from (
    select jsonb_build_object('id', id, 'k', kind, 't', body, 'm', meta, 'me', from_user = u, 'at', (extract(epoch from at) * 1000)::bigint,
      'seen', read_at is not null) x
    from public.rg_dm where (from_user = u and to_user = p_with) or (from_user = p_with and to_user = u)
    order by at desc limit 120) s), '[]'::jsonb);
end $$;
create or replace function public.delete_dm(p_id bigint) returns void
language plpgsql security definer set search_path = '' as $$
declare u uuid := public._rg_me();
begin
  delete from public.rg_dm where id = p_id and from_user = u;
end $$;

-- ---------- more than one book club garden ----------
create or replace function public.my_circles() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := public._rg_me(); cur uuid;
begin
  select circle_id into cur from public.circle_members where user_id = u;
  if cur is not null then insert into public.rg_circle_links (user_id, circle_id) values (u, cur) on conflict do nothing; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('code', c.code, 'name', c.name, 'open', c.id = cur,
      'n', (select count(*) from public.rg_circle_links k where k.circle_id = c.id)) order by l.joined_at)
    from public.rg_circle_links l join public.circles c on c.id = l.circle_id where l.user_id = u), '[]'::jsonb);
end $$;
create or replace function public.switch_circle(p_code text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := public._rg_me(); cid uuid;
begin
  select c.id into cid from public.circles c join public.rg_circle_links l on l.circle_id = c.id and l.user_id = u where c.code = upper(trim(coalesce(p_code, '')));
  if cid is null then return null; end if;
  insert into public.circle_members (user_id, circle_id) values (u, cid)
  on conflict (user_id) do update set circle_id = excluded.circle_id;
  return public.my_circle();
end $$;
-- the same three as before, now remembering every garden you're part of
create or replace function public.start_circle(p_name text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := public._rg_me(); cid uuid;
begin
  perform public._rg_garden(u);
  if (select count(*) from public.rg_circle_links where user_id = u) >= 12 then raise exception 'You’re in 12 gardens already. Leave one first.'; end if;
  loop
    begin
      insert into public.circles (name, code, created_by)
      values (coalesce(nullif(left(trim(p_name), 60), ''), 'Our garden'), public._rg_code(6), u) returning id into cid;
      exit;
    exception when unique_violation then null;
    end;
  end loop;
  insert into public.circle_members (user_id, circle_id) values (u, cid)
  on conflict (user_id) do update set circle_id = excluded.circle_id, joined_at = now();
  insert into public.rg_circle_links (user_id, circle_id) values (u, cid) on conflict do nothing;
  return public.my_circle();
end $$;
create or replace function public.join_circle(p_code text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := public._rg_me(); cid uuid;
begin
  select id into cid from public.circles where code = upper(regexp_replace(coalesce(p_code, ''), '\s', '', 'g'));
  if cid is null then return null; end if;
  if (select count(*) from public.rg_circle_links where circle_id = cid and user_id <> u) >= 40 then raise exception 'This garden is full.'; end if;
  if (select count(*) from public.rg_circle_links where user_id = u and circle_id <> cid) >= 12 then raise exception 'You’re in 12 gardens already. Leave one first.'; end if;
  perform public._rg_garden(u);
  insert into public.circle_members (user_id, circle_id) values (u, cid)
  on conflict (user_id) do update set circle_id = excluded.circle_id, joined_at = now();
  insert into public.rg_circle_links (user_id, circle_id) values (u, cid) on conflict do nothing;
  return public.my_circle();
end $$;
create or replace function public.leave_circle() returns void
language plpgsql security definer set search_path = '' as $$
declare u uuid := public._rg_me(); cid uuid; nxt uuid;
begin
  delete from public.circle_members where user_id = u returning circle_id into cid;
  delete from public.rg_circle_links where user_id = u and circle_id = cid;
  select circle_id into nxt from public.rg_circle_links where user_id = u order by joined_at desc limit 1;
  if nxt is not null then insert into public.circle_members (user_id, circle_id) values (u, nxt); end if;
  delete from public.circles c where c.id = cid and not exists (select 1 from public.rg_circle_links l where l.circle_id = cid)
    and not exists (select 1 from public.circle_members m where m.circle_id = cid);
end $$;

-- signed-in readers only
revoke execute on function public.social_status(), public.set_profile(text, text), public.set_privacy(boolean, boolean, boolean, boolean),
  public.social_here(), public.friends_list(), public.find_reader(text), public.invite_info(text), public.ask_friend(uuid),
  public.answer_friend(uuid, boolean), public.remove_friend(uuid), public.block_reader(uuid), public.unblock_reader(uuid),
  public.report_reader(uuid, text, text), public.share_garden(jsonb), public.visit_garden(uuid), public.post_feed(text, jsonb),
  public.friends_feed(), public.delete_feed(bigint), public.send_dm(uuid, text, text, jsonb), public.dm_thread(uuid),
  public.delete_dm(bigint), public.my_circles(), public.switch_circle(text) from public, anon;
grant execute on function public.social_status(), public.set_profile(text, text), public.set_privacy(boolean, boolean, boolean, boolean),
  public.social_here(), public.friends_list(), public.find_reader(text), public.invite_info(text), public.ask_friend(uuid),
  public.answer_friend(uuid, boolean), public.remove_friend(uuid), public.block_reader(uuid), public.unblock_reader(uuid),
  public.report_reader(uuid, text, text), public.share_garden(jsonb), public.visit_garden(uuid), public.post_feed(text, jsonb),
  public.friends_feed(), public.delete_feed(bigint), public.send_dm(uuid, text, text, jsonb), public.dm_thread(uuid),
  public.delete_dm(bigint), public.my_circles(), public.switch_circle(text) to authenticated;
