create table if not exists public.content_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  custom_character_id uuid not null references public.custom_characters(id) on delete cascade,
  reason text not null,
  message text null,
  page_path text not null default '/',
  status text not null default 'new',
  reviewed_at timestamptz null,
  reviewed_by uuid null references auth.users(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists content_reports_character_idx
  on public.content_reports(custom_character_id);

create index if not exists content_reports_status_idx
  on public.content_reports(status, created_at desc);

alter table public.content_reports enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'content_reports'
      and policyname = 'content_reports_owner_select'
  ) then
    create policy content_reports_owner_select
      on public.content_reports
      for select
      to authenticated
      using (auth.uid() = user_id);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'content_reports'
      and policyname = 'content_reports_owner_insert'
  ) then
    create policy content_reports_owner_insert
      on public.content_reports
      for insert
      to authenticated
      with check (auth.uid() = user_id);
  end if;
end
$$;

create table if not exists public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid null references auth.users(id) on delete set null,
  event_name text not null,
  page_path text not null default '/',
  plan_id text null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists analytics_events_name_idx
  on public.analytics_events(event_name, created_at desc);

create index if not exists analytics_events_user_idx
  on public.analytics_events(user_id, created_at desc);

alter table public.feedback_reports
  add column if not exists current_plan text null,
  add column if not exists feature_context text null,
  add column if not exists user_agent text null,
  add column if not exists token_balance integer null;
