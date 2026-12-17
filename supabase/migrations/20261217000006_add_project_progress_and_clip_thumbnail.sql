alter table public.projects
  add column if not exists progress integer not null default 0 check (progress between 0 and 100),
  add column if not exists error_message text;

alter table public.clips
  add column if not exists thumbnail_path text;
