-- Rename push cron job after product rebrand.
-- Idempotent: only acts if the legacy job name still exists.

do $$
declare
  old_cmd text;
begin
  select command into old_cmd
  from cron.job
  where jobname = 'align-send-push-notifications';

  if old_cmd is not null then
    perform cron.unschedule('align-send-push-notifications');
    if not exists (
      select 1 from cron.job where jobname = 'verteae-send-push-notifications'
    ) then
      perform cron.schedule(
        'verteae-send-push-notifications',
        '* * * * *',
        old_cmd
      );
    end if;
  end if;
end $$;
