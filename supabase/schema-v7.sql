-- Chat Itihaas v7: 🔑 recovery code, 🔔 push notifications, ⏱️ limits (character chat ke liye)
-- Supabase > SQL Editor mein poora chipkao aur Run dabao. Dobara chalane se kuch nahi bigadta.

-- 1. 🔑 Recovery code (code ka hash + code se band kiya hua browser secret)
alter table public.creators add column if not exists recovery_hash text;
alter table public.creators add column if not exists recovery_enc  text;
create unique index if not exists creators_recovery_hash_key on public.creators (recovery_hash) where recovery_hash is not null;

-- 2. 🔔 Push notifications: kis phone/browser ko roz yaad dilana hai
create table if not exists public.push_subs (
  id         bigint generated always as identity primary key,
  endpoint   text not null unique,
  p256dh     text not null,
  auth       text not null,
  lang       text not null default 'en' check (lang in ('en', 'hi', 'hd')),
  device_id  text,
  created_at timestamptz not null default now()
);
alter table public.push_subs enable row level security; -- sirf server (secret key)

-- 3. ⏱️ Din bhar ki limit (character chat, recovery code ki koshish)
create table if not exists public.rate_limits (
  key   text not null,
  day   text not null,
  count int  not null default 0,
  primary key (key, day)
);
alter table public.rate_limits enable row level security; -- sirf server

-- true = abhi limit bachi hai (aur ek gin liya), false = aaj ki limit khatam
create or replace function public.take_limit(p_key text, p_day text, p_max int) returns boolean
language plpgsql as $$
declare n int;
begin
  insert into public.rate_limits as r (key, day, count) values (p_key, p_day, 1)
  on conflict (key, day) do update set count = r.count + 1
  returning count into n;
  delete from public.rate_limits where day < to_char(now() - interval '3 days', 'YYYY-MM-DD');
  return n <= p_max;
end $$;

revoke execute on function public.take_limit(text, text, int) from public, anon, authenticated;
grant execute on function public.take_limit(text, text, int) to service_role;
