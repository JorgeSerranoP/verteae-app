// Copy this file to environment.ts and fill in your credentials.
// environment.ts is intentionally excluded from version control (.gitignore).
// Find the Supabase values in your project: Settings → API.
export const environment = {
  supabaseUrl: 'https://<your-project-ref>.supabase.co',
  supabaseKey: '<your-publishable-anon-key>',
  /** Clave VAPID pública para Web Push (Supabase Edge Function / SettingsService). */
  vapidPublicKey: '<your-vapid-public-key>',
  /** URL pública sin barra final (canonical, Open Graph, sitemap). Si se omite, se usa location.origin. */
  siteUrl: 'https://tu-dominio.com',
};
