-- Chat Itihaas v4: 💬 Comments
-- Supabase > SQL Editor mein ye poora paste karke "Run" dabao (setup-v2-v3.sql pehle chal chuka ho).
-- Dobara chalane se kuch nahi bigdega.

create table if not exists public.comments (
  id         bigint generated always as identity primary key,
  slug       text not null,
  author     text not null references public.creators (name) on delete cascade,
  text       text not null check (char_length(text) between 1 and 300),
  created_at timestamptz not null default now()
);
create index if not exists comments_slug_idx on public.comments (slug, created_at);
create index if not exists comments_author_idx on public.comments (author, created_at desc);
alter table public.comments enable row level security; -- sirf server (secret key)

-- Har chat ke comments ki ginti (likes ke saath)
alter table public.chat_stats add column if not exists comments int not null default 0;

create or replace function public.comments_count() returns trigger
language plpgsql as $$
begin
  if tg_op = 'INSERT' then
    insert into public.chat_stats (slug, comments) values (new.slug, 1)
      on conflict (slug) do update set comments = public.chat_stats.comments + 1;
  else
    update public.chat_stats set comments = greatest(comments - 1, 0) where slug = old.slug;
  end if;
  return null;
end $$;

drop trigger if exists comments_count_trg on public.comments;
create trigger comments_count_trg after insert or delete on public.comments
  for each row execute function public.comments_count();

-- Activity mein ab comments bhi (tumhare chats pe kisne kya likha)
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
    order by at desc limit p_limit
  ) a
$$;
revoke execute on function public.creator_activity(text, int) from public, anon, authenticated;
grant execute on function public.creator_activity(text, int) to service_role;

notify pgrst, 'reload schema';
