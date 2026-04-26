create table if not exists public.user_collections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  name text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.user_collection_items (
  id uuid primary key default gen_random_uuid(),
  collection_id uuid not null references public.user_collections(id) on delete cascade,
  user_id uuid not null,
  source text not null check (source in ('professional', 'community', 'custom')),
  built_in_character_slug text null,
  custom_character_id uuid null references public.custom_characters(id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint user_collection_items_target_check check (
    (source = 'professional' and built_in_character_slug is not null and custom_character_id is null)
    or
    (source in ('community', 'custom') and built_in_character_slug is null and custom_character_id is not null)
  )
);

create unique index if not exists user_collection_items_unique
  on public.user_collection_items(collection_id, source, built_in_character_slug, custom_character_id);

alter table public.user_collections enable row level security;
alter table public.user_collection_items enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'user_collections'
      and policyname = 'user_collections_owner_select'
  ) then
    create policy user_collections_owner_select
      on public.user_collections
      for select
      using (auth.uid() = user_id);
  end if;
end $$;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'user_collections'
      and policyname = 'user_collections_owner_insert'
  ) then
    create policy user_collections_owner_insert
      on public.user_collections
      for insert
      with check (auth.uid() = user_id);
  end if;
end $$;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'user_collections'
      and policyname = 'user_collections_owner_delete'
  ) then
    create policy user_collections_owner_delete
      on public.user_collections
      for delete
      using (auth.uid() = user_id);
  end if;
end $$;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'user_collection_items'
      and policyname = 'user_collection_items_owner_select'
  ) then
    create policy user_collection_items_owner_select
      on public.user_collection_items
      for select
      using (auth.uid() = user_id);
  end if;
end $$;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'user_collection_items'
      and policyname = 'user_collection_items_owner_insert'
  ) then
    create policy user_collection_items_owner_insert
      on public.user_collection_items
      for insert
      with check (auth.uid() = user_id);
  end if;
end $$;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'user_collection_items'
      and policyname = 'user_collection_items_owner_delete'
  ) then
    create policy user_collection_items_owner_delete
      on public.user_collection_items
      for delete
      using (auth.uid() = user_id);
  end if;
end $$;

create table if not exists public.feedback_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  page_path text not null,
  message text not null,
  screenshot_url text null,
  status text not null default 'new' check (status in ('new', 'resolved')),
  created_at timestamptz not null default now()
);

alter table public.feedback_reports enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'feedback_reports'
      and policyname = 'feedback_reports_owner_select'
  ) then
    create policy feedback_reports_owner_select
      on public.feedback_reports
      for select
      using (auth.uid() = user_id);
  end if;
end $$;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'feedback_reports'
      and policyname = 'feedback_reports_owner_insert'
  ) then
    create policy feedback_reports_owner_insert
      on public.feedback_reports
      for insert
      with check (auth.uid() = user_id);
  end if;
end $$;

create table if not exists public.rate_limits (
  key text primary key,
  count integer not null default 0,
  window_start timestamptz not null default now()
);

create or replace function public.apply_rate_limit(
  p_key text,
  p_limit integer,
  p_window_seconds integer
)
returns table (allowed boolean, remaining integer, reset_at timestamptz)
language plpgsql
security definer
set search_path = public
as $$
declare
  row_count integer;
  row_window timestamptz;
  now_ts timestamptz := now();
  window_end timestamptz;
begin
  insert into public.rate_limits (key, count, window_start)
  values (p_key, 0, now_ts)
  on conflict (key) do nothing;

  select count, window_start into row_count, row_window
  from public.rate_limits
  where key = p_key
  for update;

  window_end := row_window + make_interval(secs => p_window_seconds);

  if now_ts >= window_end then
    row_count := 0;
    row_window := now_ts;
  end if;

  if row_count + 1 > p_limit then
    update public.rate_limits
      set window_start = row_window,
          count = row_count
      where key = p_key;
    return query select false, greatest(p_limit - row_count, 0), row_window + make_interval(secs => p_window_seconds);
  end if;

  row_count := row_count + 1;

  update public.rate_limits
    set count = row_count,
        window_start = row_window
    where key = p_key;

  return query select true, greatest(p_limit - row_count, 0), row_window + make_interval(secs => p_window_seconds);
end;
$$;

grant execute on function public.apply_rate_limit(text, integer, integer) to anon, authenticated;

insert into storage.buckets (id, name, public)
values ('feedback-screenshots', 'feedback-screenshots', true)
on conflict (id) do update
set
  name = excluded.name,
  public = excluded.public;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
      and policyname = 'feedback_screenshots_authenticated_select'
  ) then
    create policy feedback_screenshots_authenticated_select
    on storage.objects
    for select
    to authenticated
    using (bucket_id = 'feedback-screenshots');
  end if;
end
$$;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
      and policyname = 'feedback_screenshots_authenticated_insert'
  ) then
    create policy feedback_screenshots_authenticated_insert
    on storage.objects
    for insert
    to authenticated
    with check (bucket_id = 'feedback-screenshots');
  end if;
end
$$;
