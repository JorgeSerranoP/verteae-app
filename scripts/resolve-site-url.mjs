/** Resuelve la URL pública del sitio (prod, preview Vercel o argumento CLI). */
export function resolveSiteUrl() {
  const fromEnv = process.env.SITE_URL?.replace(/\/$/, '');
  if (fromEnv) return fromEnv;

  const vercel = process.env.VERCEL_URL?.replace(/\/$/, '');
  if (vercel) return vercel.startsWith('http') ? vercel : `https://${vercel}`;

  const arg = process.argv[2]?.replace(/\/$/, '');
  return arg ?? '';
}
