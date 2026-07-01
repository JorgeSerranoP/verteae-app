import { environment } from '../../../environments/environment';

/** Opens a TLS connection to Supabase before bootstrap HTTP calls (PERF-03). */
export function preconnectSupabase(): void {
  try {
    const { origin } = new URL(environment.supabaseUrl);
    if (!origin.startsWith('https://') || origin.includes('<')) {
      return;
    }

    if (document.querySelector(`link[rel="preconnect"][href="${origin}"]`)) {
      return;
    }

    const link = document.createElement('link');
    link.rel = 'preconnect';
    link.href = origin;
    document.head.appendChild(link);
  } catch {
    // Invalid stub URL in local environment.ts — skip silently.
  }
}
