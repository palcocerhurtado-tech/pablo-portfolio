// Genera public/img/hero-poster.webp: un fotograma real del shader WebGL del hero.
// Sirve de fallback estático cuando no hay WebGL o hay movimiento pausado.
// Uso: npm run build && npm run preview (otra terminal) && npm run poster
import { chromium } from 'playwright';
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';

const BASE = process.env.BASE ?? 'http://localhost:4321';
mkdirSync('public/img', { recursive: true });

const browser = await chromium.launch({
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const ctx = await browser.newContext({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
await page.goto(`${BASE}/?intro=0`, { waitUntil: 'load' });
await page.waitForFunction(
  () => document.querySelector('[data-hero-canvas]')?.classList.contains('is-live'),
  null,
  { timeout: 15000 },
).catch(() => console.warn('Aviso: el canvas no llegó a estar activo; se usa el fondo CSS actual.'));
await page.waitForTimeout(2500);
// La captura de elemento incluye lo que queda encima: ocultamos todo menos el fondo del hero.
await page.addStyleTag({
  content: '.site-header, .preloader, .skip-link, .hero > *:not([data-hero-bg]) { visibility: hidden !important; }',
});
await page.waitForTimeout(300);
const png = await page.locator('[data-hero-bg]').screenshot({ type: 'png' });
await browser.close();

await sharp(png).resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 78 }).toFile('public/img/hero-poster.webp');
console.log('Poster escrito en public/img/hero-poster.webp');
