-- Schedules a pg_cron job that invokes send-push-notifications every minute via pg_net.
-- Already applied on production (job: align-send-push-notifications).
--
-- Fresh environments: replace __CRON_SECRET__ with the Edge Function secret CRON_SECRET
-- before applying, or schedule manually (see AGENTS.md → Push notifications).

create extension if not exists pg_cron with schema pg_catalog;
create extension if not exists pg_net with schema extensions;

do $$
begin
  if not exists (select 1 from cron.job where jobname = 'align-send-push-notifications') then
    perform cron.schedule(
      'align-send-push-notifications',
      '* * * * *',
      $cmd$
        select net.http_post(
          url := 'https://yvmvdiidrmlnwcllgykv.supabase.co/functions/v1/send-push-notifications',
          headers := jsonb_build_object(
            'Content-Type', 'application/json',
            'x-cron-secret', '__CRON_SECRET__'
          ),
          body := '{}'::jsonb,
          timeout_milliseconds := 5000
        );
      $cmd$
    );
  end if;
end $$;
