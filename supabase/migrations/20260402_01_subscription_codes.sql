create table if not exists public.subscription_codes (
  id uuid primary key default gen_random_uuid(),
  code_hash text not null unique,
  plan_id text not null check (plan_id in ('plus', 'pro')),
  duration_days integer not null default 30,
  status text not null default 'unused' check (status in ('unused', 'redeemed', 'revoked')),
  redeemed_by uuid null,
  redeemed_at timestamptz null,
  expires_at timestamptz null,
  subscribestar_customer_id text null,
  subscribestar_subscription_id text null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists subscription_codes_redeemed_by_idx
  on public.subscription_codes(redeemed_by);

create index if not exists subscription_codes_subscription_id_idx
  on public.subscription_codes(subscribestar_subscription_id);

alter table public.subscription_codes enable row level security;

drop trigger if exists touch_subscription_codes_updated_at on public.subscription_codes;
create trigger touch_subscription_codes_updated_at
before update on public.subscription_codes
for each row execute function public.touch_updated_at_column();
