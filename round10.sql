-- Reading Garden, Round 10: seeds between friends, chapter talk, and feedback history.
-- Run once in Supabase > SQL Editor, after round8-social.sql. Safe to run again.
-- Everything is private by default: Row Level Security is on, and the app only reaches
-- these tables through the functions below.

-- ---------- tables ----------
create table if not exists public.rg_seeds (
  id bigserial primary key,
  from_user uuid not null references auth.users(id) on delete cascade,
  to_user uuid not null references auth.users(id) on delete cascade,
  title text not null check (length(title) between 1 and 160),
  author text not null default '' check (length(author) <= 100),
  note text not null default '' check (length(note) <= 300),
  status text not null default 'new' check (status in ('new', 'kept', 'let go')),
  at timestamptz not null default now()
);
create index if not exists rg_seeds_to on public.rg_seeds (to_user, status);

create table if not exists public.rg_chapter_notes (
  id bigserial primary key,
  circle_id uuid not null references public.circles(id) on delete cascade,
  book text not null check (length(book) between 1 and 160),
  ch int not null check (ch between 1 and 999),
  user_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (length(body) between 1 and 1000),
  at timestamptz not null default now()
);
create index if not exists rg_chapter_notes_book on public.rg_chapter_notes (circle_id, book, ch);

alter table public.rg_seeds enable row level security;
alter table public.rg_chapter_notes enable row level security;
revoke all on public.rg_seeds, public.rg_chapter_notes from anon, authenticated;

-- feedback: a reply from the gardener and an optional small screenshot
alter table public.feedback add column if not exists reply text;
alter table public.feedback add column if not exists shot text;

-- ---------- seeds: a book tip straight into a friend's seed tray ----------
create or replace function public.send_seed(p_to uuid, p_title text, p_author text, p_note text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare u uuid := public._rg_me(); n int;
begin
  if not public._rg_pals(u, p_to) then raise exception 'You can only send seeds to friends.'; end if;
  if coalesce(trim(p_title), '') = '' then raise exception 'Add a title first.'; end if;
  select count(*) into n from public.rg_seeds where from_user = u and at > now() - interval '1 hour';
  if n >= 30 then raise exception 'That is a lot of seeds for one hour. Try again a little later.'; end if;
  insert into public.rg_seeds (from_user, to_user, title, author, note)
  values (u, p_to, left(trim(p_title), 160), left(coalesce(trim(p_author), ''), 100), left(coalesce(trim(p_note), ''), 300));
  return true;
end $$;

create or replace function public.my_seeds() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := public._rg_me();
begin
  return coalesce((select jsonb_agg(jsonb_build_object('id', s.id, 't', s.title, 'a', s.author, 'n', s.note,
      'from', coalesce(nullif(p.display, ''), p.username, 'A friend'), 'at', (extract(epoch from s.at) * 1000)::bigint) order by s.at desc)
    from public.rg_seeds s left join public.rg_profiles p on p.user_id = s.from_user
    where s.to_user = u and s.status = 'new' and not public._rg_blocked(u, s.from_user)), '[]'::jsonb);
end $$;

create or replace function public.answer_seed(p_id bigint, p_keep boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.rg_seeds set status = case when p_keep then 'kept' else 'let go' end
  where id = p_id and to_user = public._rg_me();
end $$;

-- ---------- chapter talk: club notes that open as you reach each chapter ----------
create or replace function public._rg_circle(u uuid) returns uuid
language sql stable security definer set search_path = '' as $$
  select circle_id from public.circle_members where user_id = u limit 1 $$;
revoke execute on function public._rg_circle(uuid) from public, anon, authenticated;

create or replace function public.chapter_post(p_book text, p_ch int, p_body text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare u uuid := public._rg_me(); c uuid := public._rg_circle(public._rg_me()); n int;
begin
  if c is null then raise exception 'Join a book club garden first.'; end if;
  if coalesce(trim(p_body), '') = '' then raise exception 'Write a little something first.'; end if;
  select count(*) into n from public.rg_chapter_notes where user_id = u and at > now() - interval '1 hour';
  if n >= 60 then raise exception 'That is a lot of notes for one hour. Try again a little later.'; end if;
  insert into public.rg_chapter_notes (circle_id, book, ch, user_id, body)
  values (c, lower(left(trim(p_book), 160)), greatest(1, least(999, p_ch)), u, left(trim(p_body), 1000));
  return true;
end $$;

create or replace function public.chapter_talk(p_book text, p_upto int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := public._rg_me(); c uuid := public._rg_circle(public._rg_me()); k text := lower(left(trim(p_book), 160));
begin
  if c is null then return jsonb_build_object('club', false); end if;
  return jsonb_build_object('club', true,
    'notes', coalesce((select jsonb_agg(jsonb_build_object('id', x.id, 'ch', x.ch, 'body', x.body, 'mine', x.user_id = u,
        'name', coalesce(nullif(p.display, ''), p.username, 'A reader'), 'at', (extract(epoch from x.at) * 1000)::bigint) order by x.ch, x.at)
      from public.rg_chapter_notes x left join public.rg_profiles p on p.user_id = x.user_id
      where x.circle_id = c and x.book = k and x.ch <= greatest(0, p_upto) and not public._rg_blocked(u, x.user_id)), '[]'::jsonb),
    'hidden', (select count(*) from public.rg_chapter_notes x where x.circle_id = c and x.book = k and x.ch > greatest(0, p_upto)));
end $$;

create or replace function public.chapter_delete(p_id bigint) returns void
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.rg_chapter_notes where id = p_id and user_id = public._rg_me();
end $$;

-- ---------- feedback: a screenshot, and the history of what you sent ----------
create or replace function public.feedback_shot(p_id bigint, p_shot text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Sign in first.'; end if;
  if p_shot is null or p_shot !~ '^data:image/jpeg;base64,[A-Za-z0-9+/=]+$' or length(p_shot) > 400000 then
    raise exception 'That picture could not be attached.'; end if;
  update public.feedback set shot = p_shot where id = p_id and user_id = auth.uid() and shot is null;
  return found;
end $$;

create or replace function public.my_feedback() returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Sign in first.'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', f.id, 'kind', f.kind, 'body', left(f.body, 600),
      'status', f.status, 'reply', f.reply, 'shot', f.shot is not null, 'at', (extract(epoch from f.created_at) * 1000)::bigint) order by f.created_at desc)
    from (select * from public.feedback where user_id = auth.uid() order by created_at desc limit 50) f), '[]'::jsonb);
end $$;

-- only signed-in readers can call these
revoke execute on function public.send_seed(uuid, text, text, text), public.my_seeds(), public.answer_seed(bigint, boolean),
  public.chapter_post(text, int, text), public.chapter_talk(text, int), public.chapter_delete(bigint),
  public.feedback_shot(bigint, text), public.my_feedback() from public, anon;
grant execute on function public.send_seed(uuid, text, text, text), public.my_seeds(), public.answer_seed(bigint, boolean),
  public.chapter_post(text, int, text), public.chapter_talk(text, int), public.chapter_delete(bigint),
  public.feedback_shot(bigint, text), public.my_feedback() to authenticated;

-- To tell a tester their idea was built: in Table Editor > feedback, set status to 'built'
-- and, if you like, write a short reply. They see it under Ideas and feedback, and on What's new.
