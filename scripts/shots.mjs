// Capturas y comprobaciones con Playwright sobre el sitio ya construido.
// Uso: npm run build && npm run preview (otra terminal) && npm run shots
// Salida: capturas/fase1/*.png y un resumen en consola (errores, peticiones externas, desbordes).
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const BASE = process.env.BASE ?? 'http://localhost:4321';
const OUT = process.env.OUT ?? 'capturas/fase1';
const VIEWPORTS = [
  { name: 'movil-390', width: 390, height: 844, mobile: true },
  { name: 'tablet-768', width: 768, height: 1024 },
  { name: 'portatil-1280', width: 1280, height: 800 },
  { name: 'escritorio-1920', width: 1920, height: 1080 },
];
const PAGES = [
  { name: 'es', path: '/' },
  { name: 'en', path: '/en/' },
];

mkdirSync(OUT, { recursive: true });
const host = new URL(BASE).host;
const report = [];

const browser = await chromium.launch({
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});

for (const page of PAGES) {
  for (const vp of VIEWPORTS) {
    const ctx = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      isMobile: !!vp.mobile,
      hasTouch: !!vp.mobile,
      deviceScaleFactor: 1,
    });
    const p = await ctx.newPage();
    const issues = { console: [], external: [], overflow: false };

    p.on('console', (msg) => {
      if (['error', 'warning'].includes(msg.type())) issues.console.push(`${msg.type()}: ${msg.text()}`);
    });
    p.on('pageerror', (err) => issues.console.push(`pageerror: ${err.message}`));
    p.on('request', (req) => {
      const u = new URL(req.url());
      if (u.protocol.startsWith('http') && u.host !== host) issues.external.push(req.url());
    });

    // Primera carga con intro y captura durante la intro; luego, la página sin intro.
    await p.goto(`${BASE}${page.path}`, { waitUntil: 'load' });
    await p.waitForTimeout(600);
    await p.screenshot({ path: `${OUT}/${page.name}-${vp.name}-intro.png` });
    await p.waitForTimeout(2200);

    await p.goto(`${BASE}${page.path}?intro=0`, { waitUntil: 'load' });
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(1800);
    await p.screenshot({ path: `${OUT}/${page.name}-${vp.name}.png` });

    issues.overflow = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    const gl = await p.evaluate(() => {
      const c = document.querySelector('[data-hero-canvas]');
      return c ? c.classList.contains('is-live') : null;
    });
    report.push({ page: page.name, vp: vp.name, overflow: issues.overflow, webgl: gl, console: issues.console, external: issues.external });
    await ctx.close();
  }
}

await browser.close();

let bad = 0;
for (const r of report) {
  const flags = [];
  if (r.overflow) flags.push('DESBORDE HORIZONTAL');
  if (r.console.length) flags.push(`consola: ${r.console.length}`);
  if (r.external.length) flags.push(`externas: ${r.external.length}`);
  if (flags.length) bad++;
  console.log(`${r.page.padEnd(3)} ${r.vp.padEnd(18)} webgl=${String(r.webgl).padEnd(5)} ${flags.length ? flags.join(' · ') : 'OK'}`);
  for (const c of r.console) console.log(`      ${c}`);
  for (const e of r.external) console.log(`      externa: ${e}`);
}
console.log(`\nCapturas en ${OUT}/. Páginas con incidencias: ${bad}/${report.length}.`);
