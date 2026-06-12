create table public.suggestions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  message text not null check (char_length(trim(message)) >= 10),
  created_at timestamptz not null default now()
);

alter table public.suggestions enable row level security;

create policy "Users can insert own suggestions"
  on public.suggestions
  for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can read own suggestions"
  on public.suggestions
  for select
  to authenticated
  using (auth.uid() = user_id);
