// Local development: copy this file to environment.ts and fill in your credentials.
// environment.ts is intentionally excluded from version control (.gitignore).
//
// Vercel / CI builds: environment.ts is generated automatically from env vars
// (see scripts/generate-environment.mjs). Required:
//   SUPABASE_URL, SUPABASE_ANON_KEY
// Optional: VAPID_PUBLIC_KEY, SITE_URL (defaults to https://<VERCEL_URL> on previews)
export const environment = {
  supabaseUrl: 'https://<your-project-ref>.supabase.co',
  supabaseKey: '<your-publishable-anon-key>',
  /** Clave VAPID pública para Web Push (Supabase Edge Function / SettingsService). */
  vapidPublicKey: '<your-vapid-public-key>',
  /** URL pública sin barra final (canonical, Open Graph, sitemap). Si se omite, se usa location.origin. */
  siteUrl: 'http://localhost:4200',
};
