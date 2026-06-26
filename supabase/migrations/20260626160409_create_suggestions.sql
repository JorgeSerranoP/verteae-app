create table if not exists public.suggestions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  message text not null check (char_length(trim(message)) >= 10 and char_length(message) <= 2000),
  created_at timestamptz not null default now()
);

alter table public.suggestions enable row level security;

drop policy if exists "Users can insert own suggestions" on public.suggestions;
create policy "Users can insert own suggestions"
  on public.suggestions
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can read own suggestions" on public.suggestions;
create policy "Users can read own suggestions"
  on public.suggestions
  for select
  to authenticated
  using ((select auth.uid()) = user_id);
