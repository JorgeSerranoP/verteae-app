alter table public.push_subscriptions
  add column if not exists active_days boolean[] not null default array[true, true, true, true, true, true, true],
  add column if not exists timezone text not null default 'UTC';
