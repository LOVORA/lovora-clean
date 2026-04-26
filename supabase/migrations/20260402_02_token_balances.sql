create table if not exists public.user_token_balances (
  user_id uuid primary key,
  balance integer not null default 0,
  last_reset_at timestamptz null,
  updated_at timestamptz not null default now()
);

create table if not exists public.token_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  delta integer not null,
  reason text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists token_ledger_user_id_idx
  on public.token_ledger(user_id, created_at desc);

alter table public.user_token_balances enable row level security;
alter table public.token_ledger enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'user_token_balances'
      and policyname = 'user_token_balances_owner_select'
  ) then
    create policy user_token_balances_owner_select
      on public.user_token_balances
      for select
      using (auth.uid() = user_id);
  end if;
end $$;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'user_token_balances'
      and policyname = 'user_token_balances_owner_insert'
  ) then
    create policy user_token_balances_owner_insert
      on public.user_token_balances
      for insert
      with check (auth.uid() = user_id);
  end if;
end $$;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'user_token_balances'
      and policyname = 'user_token_balances_owner_update'
  ) then
    create policy user_token_balances_owner_update
      on public.user_token_balances
      for update
      using (auth.uid() = user_id)
      with check (auth.uid() = user_id);
  end if;
end $$;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'token_ledger'
      and policyname = 'token_ledger_owner_select'
  ) then
    create policy token_ledger_owner_select
      on public.token_ledger
      for select
      using (auth.uid() = user_id);
  end if;
end $$;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'token_ledger'
      and policyname = 'token_ledger_owner_insert'
  ) then
    create policy token_ledger_owner_insert
      on public.token_ledger
      for insert
      with check (auth.uid() = user_id);
  end if;
end $$;

create or replace function public.apply_token_delta(
  p_user_id uuid,
  p_delta integer,
  p_reason text,
  p_metadata jsonb default '{}'::jsonb
)
returns table (balance integer)
language plpgsql
security definer
set search_path = public
as $$
declare
  current_balance integer;
begin
  insert into public.user_token_balances (user_id, balance, last_reset_at)
  values (p_user_id, 0, null)
  on conflict (user_id) do nothing;

  select balance into current_balance
  from public.user_token_balances
  where user_id = p_user_id
  for update;

  if current_balance + p_delta < 0 then
    raise exception 'TOKEN_BALANCE_LOW';
  end if;

  update public.user_token_balances
    set balance = current_balance + p_delta,
        updated_at = now()
    where user_id = p_user_id;

  insert into public.token_ledger (user_id, delta, reason, metadata)
    values (p_user_id, p_delta, p_reason, coalesce(p_metadata, '{}'::jsonb));

  return query
    select balance from public.user_token_balances where user_id = p_user_id;
end;
$$;

grant execute on function public.apply_token_delta(uuid, integer, text, jsonb) to authenticated;

drop trigger if exists touch_user_token_balances_updated_at on public.user_token_balances;
create trigger touch_user_token_balances_updated_at
before update on public.user_token_balances
for each row execute function public.touch_updated_at_column();
