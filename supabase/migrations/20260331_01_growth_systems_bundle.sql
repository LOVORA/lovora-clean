create table if not exists public.user_character_favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  source text not null check (source in ('professional', 'community', 'custom')),
  built_in_character_slug text null,
  custom_character_id uuid null references public.custom_characters(id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint user_character_favorites_target_check check (
    (source = 'professional' and built_in_character_slug is not null and custom_character_id is null)
    or
    (source in ('community', 'custom') and built_in_character_slug is null and custom_character_id is not null)
  )
);

create unique index if not exists user_character_favorites_professional_unique
  on public.user_character_favorites(user_id, source, built_in_character_slug)
  where built_in_character_slug is not null;

create unique index if not exists user_character_favorites_custom_unique
  on public.user_character_favorites(user_id, source, custom_character_id)
  where custom_character_id is not null;

create index if not exists user_character_favorites_custom_character_idx
  on public.user_character_favorites(custom_character_id);

create index if not exists user_character_favorites_built_in_idx
  on public.user_character_favorites(built_in_character_slug);

alter table public.user_character_favorites enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'user_character_favorites'
      and policyname = 'user_character_favorites_owner_select'
  ) then
    create policy user_character_favorites_owner_select
      on public.user_character_favorites
      for select
      using (auth.uid() = user_id);
  end if;
end $$;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'user_character_favorites'
      and policyname = 'user_character_favorites_owner_insert'
  ) then
    create policy user_character_favorites_owner_insert
      on public.user_character_favorites
      for insert
      with check (auth.uid() = user_id);
  end if;
end $$;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'user_character_favorites'
      and policyname = 'user_character_favorites_owner_delete'
  ) then
    create policy user_character_favorites_owner_delete
      on public.user_character_favorites
      for delete
      using (auth.uid() = user_id);
  end if;
end $$;

create table if not exists public.character_relationship_state (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  source text not null check (source in ('professional', 'community', 'custom')),
  built_in_character_slug text null,
  custom_character_id uuid null references public.custom_characters(id) on delete cascade,
  trust integer not null default 18,
  comfort integer not null default 16,
  tension integer not null default 24,
  attachment integer not null default 10,
  openness integer not null default 12,
  progression_stage text not null default 'new',
  last_meaningful_shift_at timestamptz null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint character_relationship_state_target_check check (
    (source = 'professional' and built_in_character_slug is not null and custom_character_id is null)
    or
    (source in ('community', 'custom') and built_in_character_slug is null and custom_character_id is not null)
  )
);

create unique index if not exists character_relationship_state_professional_unique
  on public.character_relationship_state(user_id, source, built_in_character_slug)
  where built_in_character_slug is not null;

create unique index if not exists character_relationship_state_custom_unique
  on public.character_relationship_state(user_id, source, custom_character_id)
  where custom_character_id is not null;

alter table public.character_relationship_state enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'character_relationship_state'
      and policyname = 'character_relationship_state_owner_select'
  ) then
    create policy character_relationship_state_owner_select
      on public.character_relationship_state
      for select
      using (auth.uid() = user_id);
  end if;
end $$;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'character_relationship_state'
      and policyname = 'character_relationship_state_owner_insert'
  ) then
    create policy character_relationship_state_owner_insert
      on public.character_relationship_state
      for insert
      with check (auth.uid() = user_id);
  end if;
end $$;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'character_relationship_state'
      and policyname = 'character_relationship_state_owner_update'
  ) then
    create policy character_relationship_state_owner_update
      on public.character_relationship_state
      for update
      using (auth.uid() = user_id)
      with check (auth.uid() = user_id);
  end if;
end $$;

create table if not exists public.creator_follows (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  creator_user_id uuid not null,
  created_at timestamptz not null default now(),
  constraint creator_follows_unique unique (user_id, creator_user_id),
  constraint creator_follows_no_self_follow check (user_id <> creator_user_id)
);

create index if not exists creator_follows_creator_idx
  on public.creator_follows(creator_user_id);

alter table public.creator_follows enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'creator_follows'
      and policyname = 'creator_follows_owner_select'
  ) then
    create policy creator_follows_owner_select
      on public.creator_follows
      for select
      using (auth.uid() = user_id);
  end if;
end $$;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'creator_follows'
      and policyname = 'creator_follows_owner_insert'
  ) then
    create policy creator_follows_owner_insert
      on public.creator_follows
      for insert
      with check (auth.uid() = user_id);
  end if;
end $$;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'creator_follows'
      and policyname = 'creator_follows_owner_delete'
  ) then
    create policy creator_follows_owner_delete
      on public.creator_follows
      for delete
      using (auth.uid() = user_id);
  end if;
end $$;

create table if not exists public.character_likes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  custom_character_id uuid not null references public.custom_characters(id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint character_likes_unique unique (user_id, custom_character_id)
);

create index if not exists character_likes_character_idx
  on public.character_likes(custom_character_id);

alter table public.character_likes enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'character_likes'
      and policyname = 'character_likes_owner_select'
  ) then
    create policy character_likes_owner_select
      on public.character_likes
      for select
      using (auth.uid() = user_id);
  end if;
end $$;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'character_likes'
      and policyname = 'character_likes_owner_insert'
  ) then
    create policy character_likes_owner_insert
      on public.character_likes
      for insert
      with check (auth.uid() = user_id);
  end if;
end $$;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'character_likes'
      and policyname = 'character_likes_owner_delete'
  ) then
    create policy character_likes_owner_delete
      on public.character_likes
      for delete
      using (auth.uid() = user_id);
  end if;
end $$;

create table if not exists public.saved_studio_looks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  source text not null check (source in ('professional', 'community', 'custom')),
  built_in_character_slug text null,
  custom_character_id uuid null references public.custom_characters(id) on delete cascade,
  label text not null,
  form_state jsonb not null default '{}'::jsonb,
  selection_summary jsonb not null default '[]'::jsonb,
  preview_image_url text null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint saved_studio_looks_target_check check (
    (source = 'professional' and built_in_character_slug is not null and custom_character_id is null)
    or
    (source in ('community', 'custom') and built_in_character_slug is null and custom_character_id is not null)
  )
);

create index if not exists saved_studio_looks_owner_character_professional_idx
  on public.saved_studio_looks(user_id, built_in_character_slug);

create index if not exists saved_studio_looks_owner_character_custom_idx
  on public.saved_studio_looks(user_id, custom_character_id);

alter table public.saved_studio_looks enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'saved_studio_looks'
      and policyname = 'saved_studio_looks_owner_select'
  ) then
    create policy saved_studio_looks_owner_select
      on public.saved_studio_looks
      for select
      using (auth.uid() = user_id);
  end if;
end $$;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'saved_studio_looks'
      and policyname = 'saved_studio_looks_owner_insert'
  ) then
    create policy saved_studio_looks_owner_insert
      on public.saved_studio_looks
      for insert
      with check (auth.uid() = user_id);
  end if;
end $$;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'saved_studio_looks'
      and policyname = 'saved_studio_looks_owner_update'
  ) then
    create policy saved_studio_looks_owner_update
      on public.saved_studio_looks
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
      and tablename = 'saved_studio_looks'
      and policyname = 'saved_studio_looks_owner_delete'
  ) then
    create policy saved_studio_looks_owner_delete
      on public.saved_studio_looks
      for delete
      using (auth.uid() = user_id);
  end if;
end $$;

create table if not exists public.studio_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  source text not null check (source in ('professional', 'community', 'custom')),
  built_in_character_slug text null,
  custom_character_id uuid null references public.custom_characters(id) on delete cascade,
  form_state jsonb not null default '{}'::jsonb,
  selection_summary jsonb not null default '[]'::jsonb,
  last_preview_image_url text null,
  last_saved_image_id uuid null references public.character_images(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint studio_sessions_target_check check (
    (source = 'professional' and built_in_character_slug is not null and custom_character_id is null)
    or
    (source in ('community', 'custom') and built_in_character_slug is null and custom_character_id is not null)
  )
);

create index if not exists studio_sessions_owner_character_professional_idx
  on public.studio_sessions(user_id, built_in_character_slug, updated_at desc);

create index if not exists studio_sessions_owner_character_custom_idx
  on public.studio_sessions(user_id, custom_character_id, updated_at desc);

alter table public.studio_sessions enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'studio_sessions'
      and policyname = 'studio_sessions_owner_select'
  ) then
    create policy studio_sessions_owner_select
      on public.studio_sessions
      for select
      using (auth.uid() = user_id);
  end if;
end $$;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'studio_sessions'
      and policyname = 'studio_sessions_owner_insert'
  ) then
    create policy studio_sessions_owner_insert
      on public.studio_sessions
      for insert
      with check (auth.uid() = user_id);
  end if;
end $$;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'studio_sessions'
      and policyname = 'studio_sessions_owner_update'
  ) then
    create policy studio_sessions_owner_update
      on public.studio_sessions
      for update
      using (auth.uid() = user_id)
      with check (auth.uid() = user_id);
  end if;
end $$;

create or replace function public.touch_updated_at_column()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists touch_character_relationship_state_updated_at on public.character_relationship_state;
create trigger touch_character_relationship_state_updated_at
before update on public.character_relationship_state
for each row execute function public.touch_updated_at_column();

drop trigger if exists touch_saved_studio_looks_updated_at on public.saved_studio_looks;
create trigger touch_saved_studio_looks_updated_at
before update on public.saved_studio_looks
for each row execute function public.touch_updated_at_column();

drop trigger if exists touch_studio_sessions_updated_at on public.studio_sessions;
create trigger touch_studio_sessions_updated_at
before update on public.studio_sessions
for each row execute function public.touch_updated_at_column();
