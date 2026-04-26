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

  select utb.balance into current_balance
  from public.user_token_balances as utb
  where utb.user_id = p_user_id
  for update;

  if current_balance + p_delta < 0 then
    raise exception 'TOKEN_BALANCE_LOW';
  end if;

  update public.user_token_balances as utb
    set balance = current_balance + p_delta,
        updated_at = now()
    where utb.user_id = p_user_id;

  insert into public.token_ledger (user_id, delta, reason, metadata)
    values (p_user_id, p_delta, p_reason, coalesce(p_metadata, '{}'::jsonb));

  return query
    select utb.balance
    from public.user_token_balances as utb
    where utb.user_id = p_user_id;
end;
$$;
