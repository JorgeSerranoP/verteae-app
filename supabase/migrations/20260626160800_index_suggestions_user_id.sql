-- Covering index for the suggestions.user_id foreign key (advisor 0001_unindexed_foreign_keys)
create index if not exists suggestions_user_id_idx on public.suggestions (user_id);
