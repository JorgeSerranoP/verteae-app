import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

function requireEnv(name) {
  const value = process.env[name]?.trim();
  if (!value) {
    console.error(`generate-ngsw-config: falta la variable de entorno ${name}.`);
    process.exit(1);
  }
  return value.replace(/\/$/, '');
}

const supabaseOrigin = requireEnv('SUPABASE_URL');

const config = {
  $schema: './node_modules/@angular/service-worker/config/schema.json',
  index: '/index.html',
  assetGroups: [
    {
      name: 'app',
      installMode: 'prefetch',
      updateMode: 'prefetch',
      resources: {
        files: ['/favicon.ico', '/index.html', '/*.css', '/*.js'],
      },
    },
    {
      name: 'assets',
      installMode: 'lazy',
      updateMode: 'prefetch',
      resources: {
        files: [
          '/*.png',
          '/*.svg',
          '/*.ico',
          '/site.webmanifest',
          '/robots.txt',
          '/sitemap.xml',
          '/fonts/*.woff2',
        ],
      },
    },
  ],
  dataGroups: [
    {
      name: 'supabase-api',
      urls: [`${supabaseOrigin}/**`],
      cacheConfig: {
        strategy: 'freshness',
        maxSize: 100,
        maxAge: '1h',
        timeout: '10s',
      },
    },
  ],
};

const outPath = join(dirname(fileURLToPath(import.meta.url)), '..', 'ngsw-config.json');
writeFileSync(outPath, `${JSON.stringify(config, null, 2)}\n`, 'utf8');
console.log(`generate-ngsw-config: escrito ${outPath} (${supabaseOrigin})`);
