-- TripSplit Supabase Schema
-- Run this SQL in your Supabase project's SQL Editor (Dashboard -> SQL Editor -> New query)

create table if not exists public.workspaces (
  user_id uuid primary key references auth.users (id) on delete cascade,
  trips jsonb not null default '[]'::jsonb,
  active_trip_id text not null,
  updated_at timestamptz not null default now()
);

alter table public.workspaces enable row level security;

grant usage on schema public to authenticated;
grant select, insert, update, delete on table public.workspaces to authenticated;

drop policy if exists "Users can read their own workspace" on public.workspaces;
create policy "Users can read their own workspace"
  on public.workspaces for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own workspace" on public.workspaces;
create policy "Users can insert their own workspace"
  on public.workspaces for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own workspace" on public.workspaces;
create policy "Users can update their own workspace"
  on public.workspaces for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
