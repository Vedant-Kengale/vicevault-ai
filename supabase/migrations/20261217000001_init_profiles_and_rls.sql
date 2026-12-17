-- VICEVAULT AI: Initial Schema, Profiles, Projects, Clips, and Strict RLS
-- Run in Supabase SQL Editor or via Supabase CLI migrations.

-- 1. Helper trigger to keep updated_at current (SECURITY INVOKER)
create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 2. User Profiles (1:1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  handle text not null default '',
  bio text not null default '',
  primary_platform text not null default 'kick' check (primary_platform in ('kick', 'tiktok', 'shorts', 'reels')),
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.profiles force row level security;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row
  execute function public.set_updated_at();

create policy "profiles_select_own"
  on public.profiles
  for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "profiles_insert_own"
  on public.profiles
  for insert
  to authenticated
  with check ((select auth.uid()) = id);

create policy "profiles_update_own"
  on public.profiles
  for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create policy "profiles_delete_own"
  on public.profiles
  for delete
  to authenticated
  using ((select auth.uid()) = id);

-- 3. Auto-create profile row when a new auth.users record is created
create schema if not exists private;

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  raw_name text;
  raw_handle text;
begin
  raw_name := coalesce(new.raw_user_meta_data ->> 'full_name', split_part(coalesce(new.email, ''), '@', 1), 'Creator');
  raw_handle := coalesce(new.raw_user_meta_data ->> 'handle', '');

  insert into public.profiles (id, full_name, handle)
  values (new.id, raw_name, raw_handle)
  on conflict (id) do nothing;

  return new;
end;
$$;

revoke execute on function private.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function private.handle_new_user();

-- 4. User Video Projects (strict user ownership)
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  source_url text,
  source_platform text not null default 'kick' check (source_platform in ('kick', 'tiktok', 'shorts', 'reels', 'upload')),
  status text not null default 'queued' check (status in ('queued', 'processing', 'completed', 'failed')),
  detected_clips_count integer not null default 0 check (detected_clips_count >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists projects_user_id_idx on public.projects (user_id);

alter table public.projects enable row level security;
alter table public.projects force row level security;

create trigger projects_set_updated_at
  before update on public.projects
  for each row
  execute function public.set_updated_at();

create policy "projects_select_own"
  on public.projects
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "projects_insert_own"
  on public.projects
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "projects_update_own"
  on public.projects
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "projects_delete_own"
  on public.projects
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- 5. Generated Clips (strict user ownership)
create table if not exists public.clips (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid references public.projects(id) on delete cascade,
  title text not null,
  hook_text text not null default '',
  platform text not null default 'tiktok' check (platform in ('kick', 'tiktok', 'shorts', 'reels')),
  aspect_ratio text not null default '9:16' check (aspect_ratio in ('9:16', '16:9')),
  virality_score integer not null default 0 check (virality_score between 0 and 100),
  start_ms integer not null default 0 check (start_ms >= 0),
  end_ms integer not null default 0 check (end_ms >= start_ms),
  storage_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists clips_user_id_idx on public.clips (user_id);
create index if not exists clips_project_id_idx on public.clips (project_id);

alter table public.clips enable row level security;
alter table public.clips force row level security;

create trigger clips_set_updated_at
  before update on public.clips
  for each row
  execute function public.set_updated_at();

create policy "clips_select_own"
  on public.clips
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "clips_insert_own"
  on public.clips
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "clips_update_own"
  on public.clips
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "clips_delete_own"
  on public.clips
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);
