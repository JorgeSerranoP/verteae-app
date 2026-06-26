import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { resolveSiteUrl } from './resolve-site-url.mjs';

const siteUrl = resolveSiteUrl();

if (!siteUrl) {
  console.warn('generate-sitemap: omitido (define SITE_URL o pasa la URL como argumento).');
  process.exit(0);
}

const paths = ['/onboarding'];
const lastmod = new Date().toISOString().slice(0, 10);

const urls = paths
  .map(
    (path) => `  <url>
    <loc>${siteUrl}${path}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>${path === '/onboarding' ? '1.0' : '0.8'}</priority>
  </url>`,
  )
  .join('\n');

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;

const outputPath = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'sitemap.xml');
writeFileSync(outputPath, xml, 'utf8');
console.log(`generate-sitemap: escrito ${outputPath} (${siteUrl})`);
