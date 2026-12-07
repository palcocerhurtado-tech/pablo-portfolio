// Comprobaciones de comportamiento de la Fase 2 sobre el sitio construido (npm run preview en marcha).
// Uso: node scripts/qa-fase2.mjs   Salida: capturas/fase2/qa-*.png y un resumen en consola.
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import { mkdirSync } from 'node:fs';

const BASE = process.env.BASE ?? 'http://localhost:4321';
const OUT = 'capturas/fase2';
const host = new URL(BASE).host;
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

// 1. ES escritorio: filtros, diálogo, teclado, consola y peticiones externas.
{
  const { ctx, page, issues } = await newPage({ viewport: { width: 1280, height: 800 } });
  await page.goto(`${BASE}/`, { waitUntil: 'load' });
  await page.evaluate(() => sessionStorage.setItem('archon-intro', '1'));
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(800);

  const total = await page.locator('[data-track] > li').count();
  check('Galería: 7 proyectos en el DOM', total === 7, `encontrados ${total}`);

  // Filtro «Diseño & marca»: 5 proyectos visibles.
  await page.locator('[data-filter="design"]').click();
  await page.waitForTimeout(700);
  const visibleDesign = await page.locator('[data-track] > li:not([hidden])').count();
  const pressed = await page.locator('[data-filter="design"]').getAttribute('aria-pressed');
  check('Filtro «Diseño & marca» muestra 5 proyectos', visibleDesign === 5, `visibles ${visibleDesign}`);
  check('Filtro marca aria-pressed=true', pressed === 'true');
  const countText = (await page.locator('[data-count]').textContent())?.trim() ?? '';
  check('Contador actualizado y anunciable', /^05 /.test(countText), `«${countText}»`);
  await page.locator('[data-filter="all"]').click();
  await page.waitForTimeout(500);

  // Diálogo: abrir desde la tarjeta 02, comprobar foco, cerrar con Esc y devolver el foco.
  const trigger = page.locator('[data-open="archon"]');
  await trigger.scrollIntoViewIfNeeded();
  await trigger.click();
  await page.waitForTimeout(700);
  const isOpen = await page.evaluate(() => document.getElementById('case-archon')?.open === true);
  check('Diálogo del caso Archon se abre', isOpen);
  const scrollLocked = await page.evaluate(() => document.documentElement.classList.contains('dialog-open'));
  check('Scroll del fondo bloqueado con el diálogo abierto', scrollLocked);
  const focusInside = await page.evaluate(() => !!document.activeElement?.closest('#case-archon'));
  check('El foco entra en el diálogo', focusInside);
  await page.screenshot({ path: `${OUT}/qa-dialogo-archon-escritorio.png` });
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);
  const closed = await page.evaluate(() => document.getElementById('case-archon')?.open === false);
  const restored = await page.evaluate(() => document.activeElement?.dataset?.open === 'archon');
  check('Esc cierra el diálogo', closed);
  check('El foco vuelve a la tarjeta que lo abrió', restored);

  // Teclado: Tab recorre filtros, tarjetas y enlaces sin atrapar el foco.
  await page.locator('[data-filter="all"]').focus();
  const order = [];
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press('Tab');
    order.push(await page.evaluate(() => document.activeElement?.tagName + (document.activeElement?.dataset?.open ? `[${document.activeElement.dataset.open}]` : '')));
  }
  check('Tab avanza por filtros y tarjetas', order.some((o) => o.includes('[eqclypse]')) && order.some((o) => o.includes('[archon]')), order.join(' > '));

  // Revisión con axe en la home.
  const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  const serious = axe.violations.filter((v) => ['serious', 'critical'].includes(v.impact));
  check('axe: sin violaciones serias ni críticas (ES escritorio)', serious.length === 0, serious.map((v) => `${v.id}(${v.nodes.length})`).join(', ') || 'ninguna');

  check('Consola sin errores ni avisos (ES escritorio)', issues.console.length === 0, issues.console.slice(0, 3).join(' | '));
  check('Sin peticiones a dominios externos', issues.external.length === 0, issues.external.slice(0, 3).join(' | '));
  await ctx.close();
}

// 2. Movimiento reducido: sin pin, sin Lenis, contenido visible.
{
  const { ctx, page, issues } = await newPage({ reducedMotion: 'reduce', viewport: { width: 1280, height: 800 } });
  await page.goto(`${BASE}/`, { waitUntil: 'load' });
  await page.waitForTimeout(600);
  const pinned = await page.evaluate(() => document.querySelector('[data-work]')?.classList.contains('is-pinned'));
  check('Movimiento reducido: la galería no se ancla', pinned === false);
  const hiddenReveal = await page.locator('[data-reveal]:not(.is-in)').count();
  check('Movimiento reducido: los bloques son visibles sin esperar el scroll', hiddenReveal === 0 || (await page.locator('[data-reveal]').first().evaluate((el) => getComputedStyle(el).opacity)) === '1', `sin .is-in: ${hiddenReveal}`);
  check('Movimiento reducido: consola limpia', issues.console.length === 0, issues.console.slice(0, 2).join(' | '));
  await ctx.close();
}

// 3. Sin JavaScript: todo el contenido legible.
{
  const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/`, { waitUntil: 'load' });
  const cards = await page.locator('[data-track] > li').evaluateAll((els) => els.filter((e) => getComputedStyle(e).display !== 'none').length);
  const universeVisible = await page.locator('[data-universe]').isVisible();
  const methodVisible = await page.locator('[data-method]').isVisible();
  check('Sin JS: las 7 tarjetas son visibles', cards === 7, `visibles ${cards}`);
  check('Sin JS: Universo y Cómo pienso visibles', universeVisible && methodVisible);
  await page.screenshot({ path: `${OUT}/qa-sin-js-1280.png`, fullPage: false });
  await ctx.close();
}

// 4. Movimiento pausado (preferencia guardada): sin pin, con contenido visible.
{
  const { ctx, page, issues } = await newPage({ viewport: { width: 1280, height: 800 } });
  await page.goto(`${BASE}/`, { waitUntil: 'load' });
  await page.evaluate(() => {
    localStorage.setItem('archon-motion', 'paused');
    sessionStorage.setItem('archon-intro', '1');
  });
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(600);
  const pinned = await page.evaluate(() => document.querySelector('[data-work]')?.classList.contains('is-pinned'));
  const motionState = await page.evaluate(() => document.documentElement.dataset.motion);
  check('Movimiento pausado: estado persistente y sin anclaje', motionState === 'paused' && pinned === false, `motion=${motionState}`);
  await page.evaluate(() => localStorage.setItem('archon-motion', 'running'));
  await ctx.close();
}

// 5. Móvil: pila vertical sin pin, orden de tarjetas y diálogo a pantalla completa.
{
  const { ctx, page, issues } = await newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  await page.goto(`${BASE}/`, { waitUntil: 'load' });
  await page.evaluate(() => sessionStorage.setItem('archon-intro', '1'));
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(500);
  const pinned = await page.evaluate(() => document.querySelector('[data-work]')?.classList.contains('is-pinned'));
  check('Móvil: sin galería anclada', pinned === false);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check('Móvil: sin desbordes horizontales', overflow <= 0, `desborde ${overflow}px`);
  await page.locator('[data-open="eqclypse"]').scrollIntoViewIfNeeded();
  await page.locator('[data-open="eqclypse"]').click();
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${OUT}/qa-dialogo-eqclypse-movil.png` });
  check('Móvil: el diálogo se abre', await page.evaluate(() => document.getElementById('case-eqclypse')?.open === true));
  check('Móvil: consola limpia', issues.console.length === 0, issues.console.slice(0, 2).join(' | '));
  await ctx.close();
}

// 6. EN: textos y rutas equivalentes.
{
  const { ctx, page, issues } = await newPage({ viewport: { width: 1280, height: 800 } });
  await page.goto(`${BASE}/en/`, { waitUntil: 'load' });
  await page.evaluate(() => sessionStorage.setItem('archon-intro', '1'));
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(500);
  const lang = await page.evaluate(() => document.documentElement.lang);
  check('EN: idioma html=en-GB', lang === 'en-GB', lang);
  const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  const serious = axe.violations.filter((v) => ['serious', 'critical'].includes(v.impact));
  check('axe: sin violaciones serias ni críticas (EN escritorio)', serious.length === 0, serious.map((v) => `${v.id}(${v.nodes.length})`).join(', ') || 'ninguna');
  check('Consola sin errores ni avisos (EN escritorio)', issues.console.length === 0, issues.console.slice(0, 2).join(' | '));
  await ctx.close();
}

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} comprobaciones OK`);
if (failed.length) process.exit(1);
