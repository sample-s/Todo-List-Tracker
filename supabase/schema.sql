-- Personal Kanban database setup
-- Replace you@example.com with the one email address allowed to use this app.

create table if not exists public.tasks (
  id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(trim(title)) > 0),
  status text not null check (status in ('backlog', 'todo', 'active', 'completed')),
  position double precision not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz null
);

create index if not exists tasks_user_updated_idx on public.tasks(user_id, updated_at desc);
create index if not exists tasks_user_status_position_idx on public.tasks(user_id, status, position);

alter table public.tasks enable row level security;

-- Restrict every read/write to the single email configured for this private app.
drop policy if exists "Only owner can read tasks" on public.tasks;
drop policy if exists "Only owner can insert tasks" on public.tasks;
drop policy if exists "Only owner can update tasks" on public.tasks;
drop policy if exists "Only owner can delete tasks" on public.tasks;

create policy "Only owner can read tasks" on public.tasks
  for select to authenticated
  using ((auth.jwt() ->> 'email') = 'you@example.com' and auth.uid() = user_id);

create policy "Only owner can insert tasks" on public.tasks
  for insert to authenticated
  with check ((auth.jwt() ->> 'email') = 'you@example.com' and auth.uid() = user_id);

create policy "Only owner can update tasks" on public.tasks
  for update to authenticated
  using ((auth.jwt() ->> 'email') = 'you@example.com' and auth.uid() = user_id)
  with check ((auth.jwt() ->> 'email') = 'you@example.com' and auth.uid() = user_id);

create policy "Only owner can delete tasks" on public.tasks
  for delete to authenticated
  using ((auth.jwt() ->> 'email') = 'you@example.com' and auth.uid() = user_id);
