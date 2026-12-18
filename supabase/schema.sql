-- Potato Streak schema. Run once in the Supabase SQL editor.

create table profiles (
  id uuid primary key references auth.users on delete cascade,
  display_name text,
  timezone text not null default 'America/New_York',
  week_starts_on int not null default 1,   -- 0 = Sunday, 1 = Monday
  streak_rule text not null default 'any', -- 'any' or 'all'
  created_at timestamptz not null default now()
);

create table tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  title text not null,
  category text not null default 'other',
  emoji text,
  frequency text not null,                 -- 'daily' | 'weekly' | 'days_of_week' | 'once'
  days_of_week int[],
  weekly_target int default 1,
  xp_value int not null default 10,
  due_date date,                           -- only for 'once' tasks
  archived boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table completions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  task_id uuid not null references tasks on delete cascade,
  local_date date not null,
  xp_earned int not null,
  created_at timestamptz not null default now(),
  unique (task_id, local_date)
);

create index on completions (user_id, local_date);
create index on tasks (user_id, sort_order);

-- Row Level Security
alter table profiles enable row level security;
alter table tasks enable row level security;
alter table completions enable row level security;

create policy "own profile select" on profiles for select using (id = auth.uid());
create policy "own profile insert" on profiles for insert with check (id = auth.uid());
create policy "own profile update" on profiles for update using (id = auth.uid()) with check (id = auth.uid());
create policy "own profile delete" on profiles for delete using (id = auth.uid());

create policy "own tasks select" on tasks for select using (user_id = auth.uid());
create policy "own tasks insert" on tasks for insert with check (user_id = auth.uid());
create policy "own tasks update" on tasks for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own tasks delete" on tasks for delete using (user_id = auth.uid());

create policy "own completions select" on completions for select using (user_id = auth.uid());
create policy "own completions insert" on completions for insert with check (
  user_id = auth.uid()
  and exists (select 1 from tasks t where t.id = task_id and t.user_id = auth.uid())
);
create policy "own completions update" on completions for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own completions delete" on completions for delete using (user_id = auth.uid());

-- Create a profile row whenever a user signs up
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Let logged-in users reach the tables (RLS still limits them to their own rows).
-- Newer Supabase projects don't grant this automatically. Anonymous users get nothing.
grant usage on schema public to authenticated;
grant select, insert, update, delete on profiles, tasks, completions to authenticated;
