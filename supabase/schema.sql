-- Chat Itihaas database
-- Supabase dashboard > SQL Editor mein ye poora paste karke "Run" dabao. Bas ek baar.

create table if not exists public.chats (
  id          uuid primary key default gen_random_uuid(),
  slug        text unique not null,
  topic_key   text not null,               -- ek topic pe do baar chat na bane
  kind        text not null check (kind in ('history', 'trending')),
  status      text not null default 'pending'
              check (status in ('published', 'pending', 'rejected')),
  data        jsonb not null,              -- poora chat (group, members, lines, fact...)
  review      jsonb,                       -- fact checker + safety checker ki report
  created_at  timestamptz not null default now()
);

create index if not exists chats_status_created_idx on public.chats (status, created_at desc);
create index if not exists chats_topic_key_idx on public.chats (topic_key);

-- Security: website (anon key) sirf "published" chats padh sakti hai.
-- Likhne ka kaam sirf server (service role key) karega, jo RLS ko bypass karta hai.
alter table public.chats enable row level security;

drop policy if exists "Published chats sab padh sakte hain" on public.chats;
create policy "Published chats sab padh sakte hain"
  on public.chats for select
  to anon, authenticated
  using (status = 'published');

-- Approval kaise karein: Supabase > Table Editor > chats
-- "pending" wali row ka status badal ke "published" kar do. 1-2 minute mein site pe aa jaayega.
