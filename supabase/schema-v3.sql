-- Chat Itihaas v3: Insta jaisa profile + follow + activity
-- Supabase > SQL Editor mein ye poora paste karke "Run" dabao (schema-v2.sql pehle chal chuka ho).
-- Dobara chalane se kuch nahi bigdega.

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
