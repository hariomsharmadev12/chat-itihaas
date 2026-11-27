-- Chat Itihaas v6: schedule, collab chats, Hindi (Devanagari), @mention notifications
-- Supabase > SQL Editor mein ye poora paste karke "Run" dabao (schema-v5.sql pehle chal chuka ho).
-- Dobara chalane se kuch nahi bigdega.

-- 1. ⏰ Schedule: chat is time ke baad hi feed mein aayega
alter table public.chats add column if not exists publish_at timestamptz;
grant select (publish_at) on public.chats to anon, authenticated;

-- 2. 🤝 Collab: do log milke ek chat likhte hain (draft yahan rehta hai)
create table if not exists public.collab_drafts (
  id         text primary key,
  owner      text not null references public.creators (name) on delete cascade,
  partner    text references public.creators (name) on delete set null,
  data       jsonb not null,
  updated_by text,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
alter table public.collab_drafts enable row level security; -- sirf server

-- 3. हिंदी: chats ka Devanagari version (English jaisa)
create table if not exists public.translations_hd (
  slug       text primary key,
  data       jsonb not null,
  created_at timestamptz not null default now()
);
alter table public.translations_hd enable row level security;
drop policy if exists "Hindi translations sab padh sakte hain" on public.translations_hd;
create policy "Hindi translations sab padh sakte hain" on public.translations_hd for select to anon, authenticated using (true);

-- 4. 🔔 Activity mein @mention bhi (kisi ne comment mein tumhe tag kiya)
create or replace function public.creator_activity(p_name text, p_limit int default 40) returns json
language sql stable as $$
  select coalesce(json_agg(a order by a.at desc), '[]'::json) from (
    (select 'like' as type, coalesce(cr.name, '') as who, c.slug, c.data->>'group' as "group", r.created_at as at, null::text as text
       from public.reactions r
       join public.chats c on c.slug = r.slug and c.author = p_name
       left join public.creators cr on cr.device_id = r.device_id
      where r.kind = 'like'
      order by r.created_at desc limit p_limit)
    union all
    (select 'follow', f.follower, null, null, f.created_at, null
       from public.follows f where f.followee = p_name
      order by f.created_at desc limit p_limit)
    union all
    (select 'remix', c.author, c.slug, c.data->>'group', c.created_at, null
       from public.chats c
      where c.status = 'published' and c.author is distinct from p_name
        and c.data->'remixOf'->>'slug' in (select slug from public.chats where author = p_name)
      order by c.created_at desc limit p_limit)
    union all
    (select 'comment', m.author, m.slug, c.data->>'group', m.created_at, m.text
       from public.comments m
       join public.chats c on c.slug = m.slug and c.author = p_name
      where m.author <> p_name
      order by m.created_at desc limit p_limit)
    union all
    (select 'mention', m.author, m.slug, coalesce(c.data->>'group', m.slug), m.created_at, m.text
       from public.comments m
       left join public.chats c on c.slug = m.slug
      where m.author <> p_name and m.text ~* ('@' || p_name || '([^a-z0-9_]|$)')
      order by m.created_at desc limit p_limit)
    order by at desc limit p_limit
  ) a
$$;
revoke execute on function public.creator_activity(text, int) from public, anon, authenticated;
grant execute on function public.creator_activity(text, int) to service_role;


notify pgrst, 'reload schema';
