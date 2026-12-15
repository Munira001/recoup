create table if not exists public.claims (
  id text primary key,
  user_id uuid references auth.users(id) on delete set null,
  source text not null default 'web',
  type text not null,
  status text not null,
  amount_usd numeric,
  recovered_usd numeric,
  card jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.claims add column if not exists email text;
alter table public.claims add column if not exists follow_up_on date;
alter table public.claims add column if not exists follow_ups_sent int not null default 0;
create index if not exists claims_follow_up_idx on public.claims(follow_up_on) where status = 'filed';
create index if not exists claims_user_idx on public.claims(user_id);
alter table public.claims enable row level security;
drop policy if exists "own claims" on public.claims;
create policy "own claims" on public.claims for select using (auth.uid() = user_id);

create or replace view public.recoup_stats as
select
  count(*)::int as claims_checked,
  count(*) filter (where amount_usd > 0)::int as claims_eligible,
  coalesce(sum(amount_usd) filter (where amount_usd > 0), 0)::numeric as usd_found,
  count(*) filter (where status in ('filed','paid'))::int as claims_filed,
  count(*) filter (where status = 'paid')::int as claims_paid,
  coalesce(sum(recovered_usd) filter (where status = 'paid'), 0)::numeric as usd_recovered,
  count(distinct user_id)::int as users
from public.claims;
revoke all on public.recoup_stats from anon, authenticated;

create table if not exists public.waitlist (
  email text not null,
  feature text not null default 'recoup_sends',
  created_at timestamptz not null default now(),
  primary key (email, feature)
);
alter table public.waitlist enable row level security;
