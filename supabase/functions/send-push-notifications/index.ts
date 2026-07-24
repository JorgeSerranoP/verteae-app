import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import { createClient } from 'npm:@supabase/supabase-js@2';
import webpush from 'npm:web-push';

const VAPID_PUBLIC_KEY = Deno.env.get('VAPID_PUBLIC_KEY')!;
const VAPID_PRIVATE_KEY = Deno.env.get('VAPID_PRIVATE_KEY')!;
const CRON_SECRET = Deno.env.get('CRON_SECRET')!;

webpush.setVapidDetails('mailto:hola@verteae.com', VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
);

/** Returns 'HH:MM' in the given IANA timezone. */
function localHHMM(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
}

/**
 * Returns 0-based day index matching the app convention:
 * 0 = Monday … 6 = Sunday
 */
function localDayIndex(date: Date, timeZone: string): number {
  // JS Date.getDay(): 0=Sun, 1=Mon … 6=Sat → app: 0=Mon … 6=Sun
  const local = new Date(date.toLocaleString('en-US', { timeZone }));
  return (local.getDay() + 6) % 7;
}

Deno.serve(async (req: Request) => {
  // Only pg_cron (with the shared secret) can invoke this function.
  const secret = req.headers.get('x-cron-secret');
  if (!secret || secret !== CRON_SECRET) {
    return new Response('Unauthorized', { status: 401 });
  }

  const now = new Date();

  const { data: subscriptions, error } = await supabase
    .from('push_subscriptions')
    .select('endpoint, p256dh, auth, reminder_time, reminders_enabled, active_days, timezone')
    .eq('reminders_enabled', true);

  if (error) {
    console.error('[send-push] DB error:', error.message);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const targets = (subscriptions ?? []).filter((sub) => {
    const tz = sub.timezone ?? 'UTC';
    // Match current local minute against configured reminder time
    if (localHHMM(now, tz) !== (sub.reminder_time as string).slice(0, 5)) return false;
    // Check that today's day of week is active for this subscription
    const dayIndex = localDayIndex(now, tz);
    return Array.isArray(sub.active_days) && sub.active_days[dayIndex] === true;
  });

  const payload = JSON.stringify({
    notification: {
      title: 'Tu rutina te espera',
      body: '¡Es hora de tu sesión de hoy!',
      icon: '/android-chrome-192x192.png',
      badge: '/android-chrome-192x192.png',
      data: {
        onActionClick: {
          default: { operation: 'navigateLastFocusedOrOpen', url: '/routine' },
        },
      },
    },
  });

  const results = await Promise.allSettled(
    targets.map((sub) =>
      webpush.sendNotification(
        { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
        payload,
      ),
    ),
  );

  const sent = results.filter((r) => r.status === 'fulfilled').length;
  const failed = results.filter((r) => r.status === 'rejected').length;

  if (failed > 0) {
    console.warn(
      '[send-push] failures:',
      (results.filter((r) => r.status === 'rejected') as PromiseRejectedResult[]).map(
        (r) => r.reason,
      ),
    );
  }

  console.info(`[send-push] sent=${sent} failed=${failed} total=${targets.length}`);

  return new Response(JSON.stringify({ sent, failed, total: targets.length }), {
    headers: { 'Content-Type': 'application/json' },
  });
});
