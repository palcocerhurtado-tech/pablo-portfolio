// Lighthouse móvil sobre la home (ES) y la home EN. Requiere `npm run preview` en marcha.
// Salida: reports/lh-*.json y resumen en consola. Se usa en la Fase 4.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';

const BASE = process.env.BASE ?? 'http://localhost:4321';
mkdirSync('reports', { recursive: true });

for (const [name, path] of [['es', '/'], ['en', '/en/']]) {
  const out = `reports/lh-${name}.json`;
  execFileSync(
    'npx',
    [
      'lighthouse',
      `${BASE}${path}`,
      '--form-factor=mobile',
      '--screenEmulation.mobile',
      '--only-categories=performance,accessibility,best-practices,seo',
      '--output=json',
      `--output-path=${out}`,
      '--chrome-flags=--headless=new --no-sandbox',
      '--quiet',
    ],
    { stdio: 'inherit' },
  );
  const json = JSON.parse(readFileSync(out, 'utf8'));
  const scores = Object.entries(json.categories).map(([k, v]) => `${k}=${Math.round(v.score * 100)}`);
  console.log(`${name}: ${scores.join('  ')}`);
}
