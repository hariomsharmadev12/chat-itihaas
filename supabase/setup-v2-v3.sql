-- Chat Itihaas: v2 + v3 ek saath (users ke chats, likes, reports, AI limit, profile, follow, activity)
-- Pehle wala schema.sql chal chuka hai. Ab ye POORA paste karke ek baar Run dabao. Dobara chalane se kuch nahi bigdega.


-- 1. chats table: ab users ke chats bhi ('user' kind) + bana-ne wale ka naam
alter table public.chats drop constraint if exists chats_kind_check;
alter table public.chats add constraint chats_kind_check check (kind in ('history', 'trending', 'user'));
alter table public.chats add column if not exists author    text;  -- @naam (public)
alter table public.chats add column if not exists author_id text;  -- device ka hash (kabhi public nahi dikhta)
alter table public.chats add column if not exists challenge text;  -- kis din ke challenge ki entry, jaise 2026-11-26
create index if not exists chats_author_idx on public.chats (author_id, created_at desc);

-- author_id ko website (anon key) se chhupao: anon sirf ye columns padh sakta hai
revoke select on public.chats from anon, authenticated;
grant select (slug, topic_key, kind, status, data, created_at, author, challenge) on public.chats to anon, authenticated;

-- 2. Creators: bina login ke users. device_id = browser cookie ka hash
create table if not exists public.creators (
  device_id  text primary key,
  name       text unique not null check (name ~ '^[a-z0-9_]{3,20}$'),
  ai_day     text,
  ai_count   int not null default 0,
  created_at timestamptz not null default now()
);
alter table public.creators enable row level security; -- sirf server (secret key) padh/likh sakta hai

-- 3. Kisne kya like/report kiya (ek device ek baar)
create table if not exists public.reactions (
  slug       text not null,
  device_id  text not null,
  kind       text not null check (kind in ('like', 'report')),
  created_at timestamptz not null default now(),
  primary key (slug, device_id, kind)
);
alter table public.reactions enable row level security;

-- 4. Har chat ke likes/reports ki ginti (seed chats ke bhi)
create table if not exists public.chat_stats (
  slug    text primary key,
  likes   int not null default 0,
  reports int not null default 0
);
alter table public.chat_stats enable row level security;
drop policy if exists "Likes sab dekh sakte hain" on public.chat_stats;
create policy "Likes sab dekh sakte hain" on public.chat_stats for select to anon, authenticated using (true);

-- Like dabao: pehle se liked hai toh unlike. Jawab: {"likes": 12, "liked": true}
create or replace function public.toggle_like(p_slug text, p_device text) returns json
language plpgsql as $$
declare n int;
begin
  delete from public.reactions where slug = p_slug and device_id = p_device and kind = 'like';
  if found then
    update public.chat_stats set likes = greatest(likes - 1, 0) where slug = p_slug returning likes into n;
    return json_build_object('likes', coalesce(n, 0), 'liked', false);
  end if;
  insert into public.reactions (slug, device_id, kind) values (p_slug, p_device, 'like');
  insert into public.chat_stats (slug, likes) values (p_slug, 1)
    on conflict (slug) do update set likes = public.chat_stats.likes + 1
    returning likes into n;
  return json_build_object('likes', n, 'liked', true);
end $$;

-- Report: itne (p_limit) alag log report karein toh user ka chat chhup jaata hai (pending), tum check karna
create or replace function public.report_chat(p_slug text, p_device text, p_limit int) returns int
language plpgsql as $$
declare n int;
begin
  insert into public.reactions (slug, device_id, kind) values (p_slug, p_device, 'report') on conflict do nothing;
  if not found then
    select reports into n from public.chat_stats where slug = p_slug;
    return coalesce(n, 0);
  end if;
  insert into public.chat_stats (slug, reports) values (p_slug, 1)
    on conflict (slug) do update set reports = public.chat_stats.reports + 1
    returning reports into n;
  if n >= p_limit then
    update public.chats set status = 'pending' where slug = p_slug and kind = 'user' and status = 'published';
  end if;
  return n;
end $$;

-- AI se chat banwane ki daily limit. true = abhi bana sakte ho (aur ginti +1)
create or replace function public.use_ai_quota(p_device text, p_day text, p_max int) returns boolean
language plpgsql as $$
begin
  update public.creators
     set ai_count = case when ai_day = p_day then ai_count + 1 else 1 end,
         ai_day = p_day
   where device_id = p_device and (ai_day is distinct from p_day or ai_count < p_max);
  return found;
end $$;

-- Ye functions sirf server (secret key) chala sake
revoke execute on function public.toggle_like(text, text) from public, anon, authenticated;
revoke execute on function public.report_chat(text, text, int) from public, anon, authenticated;
revoke execute on function public.use_ai_quota(text, text, int) from public, anon, authenticated;
grant execute on function public.toggle_like(text, text) to service_role;
grant execute on function public.report_chat(text, text, int) to service_role;
grant execute on function public.use_ai_quota(text, text, int) to service_role;

-- Approve kaise karein: Table Editor > chats > kind = user, status = pending. Theek lage toh "published" kar do.

-- ======================= v3: profile + follow + activity =======================
-- 1. Profile: bio, avatar (emoji) aur rang
alter table public.creators add column if not exists bio    text not null default '' check (char_length(bio) <= 150);
alter table public.creators add column if not exists avatar text not null default '';
alter table public.creators add column if not exists color  text not null default '#d48a1e' check (color ~ '^#[0-9a-fA-F]{6}$');

-- 2. Kaun kisko follow karta hai (dono @naam)
create table if not exists public.follows (
  follower   text not null references public.creators (name) on delete cascade,
  followee   text not null references public.creators (name) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower, followee),
  check (follower <> followee)
);
create index if not exists follows_followee_idx on public.follows (followee, created_at desc);
alter table public.follows enable row level security; -- sirf server (secret key)

-- 3. Activity: tumhare chats pe likes, naye followers, tumhare chats ke remix (naye pehle)
create or replace function public.creator_activity(p_name text, p_limit int default 40) returns json
language sql stable as $$
  select coalesce(json_agg(a order by a.at desc), '[]'::json) from (
    (select 'like' as type, coalesce(cr.name, '') as who, c.slug, c.data->>'group' as "group", r.created_at as at
       from public.reactions r
       join public.chats c on c.slug = r.slug and c.author = p_name
       left join public.creators cr on cr.device_id = r.device_id
      where r.kind = 'like'
      order by r.created_at desc limit p_limit)
    union all
    (select 'follow', f.follower, null, null, f.created_at
       from public.follows f where f.followee = p_name
      order by f.created_at desc limit p_limit)
    union all
    (select 'remix', c.author, c.slug, c.data->>'group', c.created_at
       from public.chats c
      where c.status = 'published' and c.author is distinct from p_name
        and c.data->'remixOf'->>'slug' in (select slug from public.chats where author = p_name)
      order by c.created_at desc limit p_limit)
    order by at desc limit p_limit
  ) a
$$;
revoke execute on function public.creator_activity(text, int) from public, anon, authenticated;
grant execute on function public.creator_activity(text, int) to service_role;

-- Supabase API ko naye tables turant dikhen
notify pgrst, 'reload schema';
