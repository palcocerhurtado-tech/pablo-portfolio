// Comprobaciones de comportamiento de la Fase 3 (perfil, certificaciones, contacto, pie, 404, cursor).
// Uso: node scripts/qa-fase3.mjs   Salida: capturas/fase3/qa-*.png y un resumen en consola.
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import { mkdirSync } from 'node:fs';

const BASE = process.env.BASE ?? 'http://localhost:4321';
const OUT = 'capturas/fase3';
const host = new URL(BASE).host;
const CORPORATE = 'archon.consultancies@hotmail.com'; // Fuente: src/i18n/es.ts (contact.email)
mkdirSync(OUT, { recursive: true });

const results = [];
const check = (name, ok, detail = '') => {
  results.push({ name, ok, detail });
  console.log(`${ok ? 'OK  ' : 'FALLO'} ${name}${detail ? ` — ${detail}` : ''}`);
};

const browser = await chromium.launch({
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});

const newPage = async (opts = {}) => {
  const ctx = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 1,
    ...opts,
  });
  const page = await ctx.newPage();
  const issues = { console: [], external: [] };
  page.on('console', (m) => {
    if (['error', 'warning'].includes(m.type()) && !/GPU stall|ReadPixels/i.test(m.text())) {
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

// 1. ES escritorio: perfil, certificaciones, contacto, copia, formulario, pie y cursor.
{
  const { ctx, page, issues } = await newPage();
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: BASE });
  await skipIntro(page);

  // Secciones presentes.
  for (const id of ['perfil', 'certificaciones', 'contacto']) {
    const ok = await page.locator(`#${id}`).count();
    check(`Sección #${id} presente`, ok === 1);
  }

  // Perfil: línea temporal con 5 empleos y relleno de scroll.
  const exp = await page.locator('[data-timeline] .timeline > li').count();
  check('Perfil: 5 entradas en la línea temporal', exp === 5, `encontradas ${exp}`);
  await page.locator('#perfil').scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);
  await page.locator('#perfil').screenshot({ path: `${OUT}/qa-perfil-escritorio.png` });

  // Certificaciones: 5 tarjetas, ninguna con fecha ni emisor inventados (sin enlaces externos salvo LinkedIn).
  const certs = await page.locator('#certificaciones .cert').count();
  check('Certificaciones: 5 tarjetas', certs === 5, `encontradas ${certs}`);
  await page.locator('#certificaciones').scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await page.locator('#certificaciones').screenshot({ path: `${OUT}/qa-certificaciones-escritorio.png` });

  // Contacto: la clave de bóveda encaja al entrar en la sección.
  await page.locator('[data-vault]').scrollIntoViewIfNeeded();
  await page.waitForTimeout(1400);
  const seated = await page.locator('[data-vault]').evaluate((el) => el.classList.contains('is-seated'));
  check('Contacto: la clave de bóveda encaja al verla', seated);
  await page.locator('#contacto').screenshot({ path: `${OUT}/qa-contacto-escritorio.png` });

  // Copiar el correo corporativo: estado anunciado y contenido del portapapeles.
  await page.locator('button[data-copy]').click();
  await page.waitForTimeout(300);
  const copyText = await page.locator('button[data-copy]').getAttribute('data-copy');
  const copyStatus = (await page.locator('[data-copy-status]').textContent())?.trim() ?? '';
  const clip = await page.evaluate(() => navigator.clipboard.readText()).catch(() => '');
  check('Copiar: el portapapeles recibe el correo corporativo', clip === CORPORATE && copyText === CORPORATE, `portapapeles=«${clip}»`);
  check('Copiar: el estado se anuncia', copyStatus.length > 0, `«${copyStatus}»`);

  // Formulario «Prepara tu mensaje»: no envía nada, prepara un mailto:.
  await page.locator('.prepare > summary').click();
  await page.waitForTimeout(300);
  await page.selectOption('#what', { index: 1 });
  await page.fill('#body', 'Prueba de QA fase 3');
  const urlBefore = page.url();
  await page.locator('.prepare__form button[type="submit"]').click();
  await page.waitForTimeout(400);
  const openHidden = await page.locator('[data-open-mail]').evaluate((el) => el.hidden);
  const openHref = await page.locator('[data-open-mail]').getAttribute('href');
  check('Formulario: no navega ni envía (la URL no cambia)', page.url() === urlBefore);
  check('Formulario: genera un enlace mailto: con asunto y cuerpo', !openHidden && /^mailto:.*subject=.*body=/.test(openHref ?? ''), openHref?.slice(0, 90));
  check('Formulario: el mensaje de estado se muestra', (await page.locator('[data-prepare-status]').textContent())?.trim().length > 0);
  await page.locator('.prepare').screenshot({ path: `${OUT}/qa-formulario-escritorio.png` });

  // Pie: el botón de movimiento del pie sincroniza con la cabecera.
  const toggles = page.locator('[data-motion-toggle]');
  const count = await toggles.count();
  check('Pie: hay dos botones de movimiento (cabecera y pie)', count === 2, `encontrados ${count}`);
  const before = await page.evaluate(() => document.documentElement.dataset.motion);
  await toggles.nth(1).click();
  await page.waitForTimeout(300);
  const after = await page.evaluate(() => document.documentElement.dataset.motion);
  const labels = await toggles.evaluateAll((els) => els.map((e) => e.getAttribute('aria-pressed') ?? e.dataset.running ?? e.dataset.paused ?? ''));
  check('Pie: el botón cambia el estado global', before !== after, `${before} → ${after}`);
  check('Pie y cabecera muestran el mismo estado', new Set(labels).size === 1, labels.join(' / '));
  await page.locator('footer').scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await page.locator('footer').screenshot({ path: `${OUT}/qa-pie-escritorio.png` });
  await toggles.nth(1).click();
  await page.waitForTimeout(200);

  // Cursor personalizado con puntero fino en escritorio.
  const hasCursor = await page.evaluate(() => document.documentElement.classList.contains('has-cursor'));
  check('Cursor: activo con puntero fino en escritorio', hasCursor);

  // Accesibilidad con axe en toda la página: primero se recorre el scroll como lo haría una persona,
  // para que cada bloque con revelado llegue a su estado final (un salto de scroll no lo activa).
  for (let y = 0; y < 30000; y += 400) {
    await page.mouse.wheel(0, 400);
    await page.waitForTimeout(90);
  }
  await page.waitForTimeout(1200);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);
  for (let y = 0; y < 30000; y += 400) {
    await page.mouse.wheel(0, 400);
    await page.waitForTimeout(90);
  }
  await page.waitForTimeout(1200);
  const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  const serious = axe.violations.filter((v) => ['serious', 'critical'].includes(v.impact));
  check('axe: sin violaciones serias ni críticas (ES escritorio, página completa)', serious.length === 0, serious.flatMap((v) => v.nodes.map((n) => `${v.id} ${n.target.join(' ')} «${n.failureSummary?.split('\n')[1]?.trim() ?? ''}»`)).join(' | ') || 'ninguna');

  check('Consola sin errores ni avisos (ES escritorio, Fase 3)', issues.console.length === 0, issues.console.slice(0, 3).join(' | '));
  check('Sin peticiones a dominios externos (Fase 3)', issues.external.length === 0, issues.external.slice(0, 3).join(' | '));
  await ctx.close();
}

// 2. Movimiento reducido: la clave de bóveda aparece encajada y no hay cursor personalizado.
{
  const { ctx, page, issues } = await newPage({ reducedMotion: 'reduce' });
  await skipIntro(page);
  await page.locator('#contacto').scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  const seated = await page.locator('[data-vault]').evaluate((el) => el.classList.contains('is-seated'));
  check('Movimiento reducido: la bóveda aparece encajada sin animación', seated);
  const cursor = await page.evaluate(() => document.documentElement.classList.contains('has-cursor'));
  check('Movimiento reducido: sin cursor personalizado', cursor === false);
  check('Movimiento reducido: consola limpia (Fase 3)', issues.console.length === 0, issues.console.slice(0, 2).join(' | '));
  await ctx.close();
}

// 3. Sin JavaScript: contacto, perfil y certificaciones legibles.
{
  const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/`, { waitUntil: 'load' });
  const contactVisible = await page.locator('#contacto').isVisible();
  const profileVisible = await page.locator('#perfil').isVisible();
  const certsVisible = await page.locator('#certificaciones').isVisible();
  const corp = await page.locator('[data-email]').count();
  check('Sin JS: contacto, perfil y certificaciones visibles', contactVisible && profileVisible && certsVisible);
  check('Sin JS: el correo corporativo aparece como enlace', corp === 1);
  await ctx.close();
}

// 4. Móvil: sin cursor, sin desbordes y el formulario visible.
{
  const { ctx, page, issues } = await newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await skipIntro(page);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check('Móvil (Fase 3): sin desbordes horizontales', overflow <= 0, `desborde ${overflow}px`);
  const cursor = await page.evaluate(() => document.documentElement.classList.contains('has-cursor'));
  check('Móvil: sin cursor personalizado', cursor === false);
  await page.locator('#contacto').scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  await page.locator('#contacto').screenshot({ path: `${OUT}/qa-contacto-movil.png` });
  await page.locator('#perfil').scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await page.locator('#perfil').screenshot({ path: `${OUT}/qa-perfil-movil.png` });
  check('Móvil: consola limpia (Fase 3)', issues.console.length === 0, issues.console.slice(0, 2).join(' | '));
  await ctx.close();
}

// 5. Página 404: noindex y contenido propio.
{
  const { ctx, page, issues } = await newPage();
  const resp = await page.goto(`${BASE}/ruta-que-no-existe/`, { waitUntil: 'load' });
  const status = resp?.status() ?? 0;
  const robots = await page.locator('meta[name="robots"]').getAttribute('content').catch(() => '');
  check('404: el servidor devuelve 404', status === 404, `status ${status}`);
  check('404: meta robots noindex', /noindex/.test(robots ?? ''), robots ?? 'sin meta');
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${OUT}/qa-404-escritorio.png` }); // vista de ventana: las capturas de elemento recortan la sección
  // El 404 de la ruta inexistente se registra en consola como respuesta esperada; se excluye solo ese aviso.
  const unexpected = issues.console.filter((m) => !/status of 404/.test(m));
  check('404: consola limpia (salvo la respuesta 404 esperada)', unexpected.length === 0, unexpected.slice(0, 2).join(' | '));
  await ctx.close();
}

// 6. EN: axe y textos del contacto.
{
  const { ctx, page, issues } = await newPage();
  await skipIntro(page, '/en/');
  const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  const serious = axe.violations.filter((v) => ['serious', 'critical'].includes(v.impact));
  check('axe: sin violaciones serias ni críticas (EN escritorio, Fase 3)', serious.length === 0, serious.map((v) => `${v.id}(${v.nodes.length})`).join(', ') || 'ninguna');
  check('EN: consola limpia (Fase 3)', issues.console.length === 0, issues.console.slice(0, 2).join(' | '));
  await ctx.close();
}

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} comprobaciones OK`);
if (failed.length) process.exit(1);
