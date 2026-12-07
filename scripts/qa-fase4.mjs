// Comprobaciones de la Fase 4 (inglés revisado, SEO, favicons, accesibilidad, enlaces).
// Uso: node scripts/qa-fase4.mjs   (con npm run preview en marcha, puerto 4321)
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';

const BASE = process.env.BASE ?? 'http://localhost:4321';
const host = new URL(BASE).host;

const results = [];
const check = (name, ok, detail = '') => {
  results.push({ name, ok, detail });
  console.log(`${ok ? 'OK  ' : 'FALLO'} ${name}${detail ? ` — ${detail}` : ''}`);
};

const browser = await chromium.launch({
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});

const newPage = async (opts = {}) => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, ...opts });
  const page = await ctx.newPage();
  const issues = { console: [], external: [] };
  page.on('console', (m) => {
    if (['error', 'warning'].includes(m.type()) && !/GPU stall|ReadPixels|status of 404/i.test(m.text())) {
      issues.console.push(`${m.type()}: ${m.text()}`);
    }
  });
  page.on('pageerror', (e) => issues.console.push(`pageerror: ${e.message}`));
  page.on('request', (r) => {
    const u = new URL(r.url());
    if (u.protocol.startsWith('http') && u.host !== host) issues.external.push(r.url());
  });
  return { ctx, page, issues };
};

const skipIntro = async (page, path = '/') => {
  await page.goto(`${BASE}${path}`, { waitUntil: 'load' });
  await page.evaluate(() => sessionStorage.setItem('archon-intro', '1'));
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(600);
};

// Recorre la página con el scroll para que los revelados lleguen a su estado final.
const scrollThrough = async (page) => {
  for (let y = 0; y < 30000; y += 400) {
    await page.mouse.wheel(0, 400);
    await page.waitForTimeout(90);
  }
  await page.waitForTimeout(1000);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);
};

const seriousViolations = async (page) => {
  const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  return axe.violations
    .filter((v) => ['serious', 'critical'].includes(v.impact))
    .flatMap((v) => v.nodes.map((n) => `${v.id} ${n.target.join(' ')}`));
};

// 1. Inglés: lang, meta y JSON-LD por idioma; sin restos de español visibles.
const SPANISH_LEFTOVERS = [
  'Saltar al contenido', 'Hablemos', 'Sobre mí', 'Volver arriba', 'Reanudar', 'Pausar movimiento',
  'Copiar correo', 'Prepara tu mensaje', 'Explorar', 'Canadá', 'Cerrar', 'Trabajo seleccionado',
  'Universo Archon', 'Certificaciones', 'Formación', 'Competencias', 'Próximo paso', 'Cómo pienso',
];

for (const [path, lang, htmlLang, locale, other] of [
  ['/', 'es', 'es-ES', 'es_ES', 'en_GB'],
  ['/en/', 'en', 'en-GB', 'en_GB', 'es_ES'],
]) {
  const { ctx, page, issues } = await newPage();
  await skipIntro(page, path);
  const info = await page.evaluate(() => {
    const ld = [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => {
      try { return JSON.parse(s.textContent); } catch { return null; }
    });
    return {
      lang: document.documentElement.lang,
      title: document.title,
      desc: document.querySelector('meta[name="description"]')?.content ?? '',
      canonical: document.querySelector('link[rel="canonical"]')?.href ?? '',
      hreflang: [...document.querySelectorAll('link[rel="alternate"][hreflang]')].map((l) => `${l.hreflang}=${l.href}`),
      ogLocale: document.querySelector('meta[property="og:locale"]')?.content ?? '',
      ogAlt: document.querySelector('meta[property="og:locale:alternate"]')?.content ?? '',
      ld,
      h1: document.querySelectorAll('h1').length,
      text: document.querySelector('main')?.innerText ?? '',
    };
  });
  check(`${lang.toUpperCase()}: html lang=${htmlLang}`, info.lang === htmlLang, info.lang);
  check(`${lang.toUpperCase()}: og:locale=${locale} y alternate=${other}`, info.ogLocale === locale && info.ogAlt === other, `${info.ogLocale} / ${info.ogAlt}`);
  check(`${lang.toUpperCase()}: canonical propio`, info.canonical === new URL(path, 'https://pablo.archonconsultancies.com').href, info.canonical);
  check(`${lang.toUpperCase()}: hreflang es, en y x-default`, info.hreflang.length === 3 && info.hreflang.some((h) => h.startsWith('x-default=')), info.hreflang.join(' · '));
  check(`${lang.toUpperCase()}: título y descripción distintos`, info.title.length > 0 && info.desc.length > 40, info.title);
  check(`${lang.toUpperCase()}: un único h1`, info.h1 === 1, `h1=${info.h1}`);
  const person = info.ld.find((x) => x && x['@type'] === 'Person');
  check(`${lang.toUpperCase()}: JSON-LD Person válido`, !!person && person.name === 'Pablo Alcocer Hurtado' && person.address?.addressLocality === 'Zaragoza' && person.sameAs?.length === 3 && !('telephone' in person), person?.jobTitle ?? 'sin Person');
  if (lang === 'en') {
    const leftovers = SPANISH_LEFTOVERS.filter((s) => info.text.includes(s));
    check('EN: sin restos de español en el contenido principal', leftovers.length === 0, leftovers.join(', ') || 'ninguno');
    check('EN: contenido principal en inglés', /Ideas with/.test(info.text) && /Pablo Alcocer/.test(info.text));
    check('EN: consola limpia', issues.console.length === 0, issues.console.slice(0, 2).join(' | '));
    check('EN: sin peticiones externas', issues.external.length === 0, issues.external.slice(0, 2).join(' | '));
  }
  await ctx.close();
}

// 2. Sitemap, robots, manifest, iconos y OG accesibles por HTTP.
const fetchStatus = async (path) => (await fetch(`${BASE}${path}`)).status;
const robots = await (await fetch(`${BASE}/robots.txt`)).text();
check('robots.txt apunta al sitemap', robots.includes('Sitemap: https://pablo.archonconsultancies.com/sitemap-index.xml'));
check('sitemap-index.xml responde 200', (await fetchStatus('/sitemap-index.xml')) === 200);
const sitemap = await (await fetch(`${BASE}/sitemap-0.xml`)).text();
check('sitemap: incluye / y /en/ con hreflang', sitemap.includes('/en/') && sitemap.includes('hreflang="en-GB"') && sitemap.includes('hreflang="es-ES"'));
check('sitemap: no incluye la 404', !/404/.test(sitemap));
const manifest = JSON.parse(await (await fetch(`${BASE}/favicon/site.webmanifest`)).text());
const iconStatuses = await Promise.all(manifest.icons.map((i) => fetchStatus(i.src)));
check('manifest: los 3 iconos responden 200 desde /favicon/', iconStatuses.every((s) => s === 200), iconStatuses.join(' '));
check('manifest: ninguna ruta antigua /assets/', !JSON.stringify(manifest).includes('/assets/'));
const favStatuses = await Promise.all(['/favicon/favicon.ico', '/favicon/favicon-32.png', '/favicon/favicon-16.png', '/favicon/apple-touch-icon.png', '/og/og-image-oscuro.jpg'].map(fetchStatus));
check('favicons y Open Graph responden 200', favStatuses.every((s) => s === 200), favStatuses.join(' '));

// 3. 404 en ambos idiomas: código 404 y noindex.
for (const path of ['/no-existe-fase4/', '/en/no-existe-fase4/']) {
  const { ctx, page, issues } = await newPage();
  const resp = await page.goto(`${BASE}${path}`, { waitUntil: 'load' });
  const robotsMeta = await page.locator('meta[name="robots"]').getAttribute('content').catch(() => '');
  check(`404 ${path}: código 404 y noindex`, resp?.status() === 404 && /noindex/.test(robotsMeta ?? ''), `status ${resp?.status()}`);
  check(`404 ${path}: sin errores de página`, issues.console.length === 0, issues.console.slice(0, 2).join(' | '));
  await ctx.close();
}

// 4. Accesibilidad: axe en las cuatro páginas, con el contenido revelado.
for (const [name, path] of [['ES inicio', '/'], ['EN inicio', '/en/'], ['ES 404', '/no-existe-fase4/'], ['EN 404', '/en/no-existe-fase4/']]) {
  const { ctx, page } = await newPage();
  await skipIntro(page, path);
  if (path.endsWith('/') && !path.includes('no-existe')) await scrollThrough(page);
  const serious = await seriousViolations(page);
  check(`axe sin violaciones serias ni críticas: ${name}`, serious.length === 0, serious.slice(0, 4).join(' | ') || 'ninguna');
  await ctx.close();
}

// 5. Teclado: el primer foco es el enlace «Saltar al contenido» y su anillo es visible (≥ 2 px).
{
  const { ctx, page } = await newPage();
  await skipIntro(page, '/');
  await page.evaluate(() => document.activeElement?.blur());
  await page.keyboard.press('Tab');
  const first = await page.evaluate(() => {
    const el = document.activeElement;
    const cs = getComputedStyle(el);
    return { cls: el.className, outlineStyle: cs.outlineStyle, outlineWidth: parseFloat(cs.outlineWidth), top: el.getBoundingClientRect().top };
  });
  check('Teclado: el primer Tab va a «Saltar al contenido»', /skip-link/.test(first.cls), first.cls);
  check('Teclado: el anillo de foco mide al menos 2 px', first.outlineStyle !== 'none' && first.outlineWidth >= 2, `${first.outlineStyle} ${first.outlineWidth}px`);
  await ctx.close();
}

// 6. Tamaño táctil en móvil: enlaces y botones visibles de cabecera y pie (objetivo ≥ 44 px).
{
  const { ctx, page } = await newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await skipIntro(page, '/');
  const small = await page.evaluate(() => {
    const els = [...document.querySelectorAll('.site-header a, .site-header button, footer a, footer button, summary')];
    return els
      .filter((el) => el.offsetParent !== null)
      .map((el) => ({ t: (el.textContent ?? '').trim().slice(0, 28), w: Math.round(el.getBoundingClientRect().width), h: Math.round(el.getBoundingClientRect().height) }))
      .filter((o) => o.w < 44 || o.h < 44);
  });
  check('Móvil: controles de cabecera, pie y «summary» con 44 px o más', small.length === 0, small.slice(0, 6).map((o) => `«${o.t}» ${o.w}×${o.h}`).join(' · ') || 'ninguno');
  await scrollThrough(page);
  const serious = await seriousViolations(page);
  check('Móvil: axe sin violaciones serias ni críticas (ES)', serious.length === 0, serious.slice(0, 4).join(' | ') || 'ninguna');
  await ctx.close();
}
{
  const { ctx, page } = await newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await skipIntro(page, '/en/');
  await scrollThrough(page);
  const serious = await seriousViolations(page);
  check('Móvil: axe sin violaciones serias ni críticas (EN)', serious.length === 0, serious.slice(0, 4).join(' | ') || 'ninguna');
  await ctx.close();
}

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} comprobaciones OK`);
if (failed.length) process.exit(1);
