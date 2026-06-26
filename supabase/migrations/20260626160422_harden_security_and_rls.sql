-- 1. Fijar search_path en set_updated_at (advisor 0011_function_search_path_mutable)
alter function public.set_updated_at() set search_path = '';

-- 2. Revocar EXECUTE del event-trigger SECURITY DEFINER expuesto vía RPC (advisors 0028/0029)
revoke execute on function public.rls_auto_enable() from anon, authenticated, public;

-- 3. Optimizar RLS de push_subscriptions: (select auth.uid()) + rol authenticated (advisor 0003_auth_rls_initplan)
drop policy if exists "Users manage own push subscriptions" on public.push_subscriptions;
create policy "Users manage own push subscriptions"
  on public.push_subscriptions
  for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
