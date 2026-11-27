-- Chat Itihaas v5: 🌐 English translations (AI ek baar translate karta hai, yahan save rehta hai)
-- Supabase > SQL Editor mein ye poora paste karke "Run" dabao. Dobara chalane se kuch nahi bigdega.

create table if not exists public.translations (
  slug       text primary key,
  data       jsonb not null,               -- {"group","hook","lines":[...],"fact"} English mein
  created_at timestamptz not null default now()
);
alter table public.translations enable row level security;
drop policy if exists "Translations sab padh sakte hain" on public.translations;
create policy "Translations sab padh sakte hain" on public.translations for select to anon, authenticated using (true);

notify pgrst, 'reload schema';
