# PROGRESO

## FASE 0 · Auditoría y plan · completada
- Plan: `FASE0_PLAN.md`. Guía de publicación: `GUIA_PUBLICAR.md`.

## FASE 1 · Proyecto, sistema de diseño, cabecera, preloader, hero WebGL · completada y aprobada

### Qué hay
- Proyecto Astro 7.4.14 (`astro.config.mjs`: `output: 'static'`, `trailingSlash: 'always'`, i18n ES por defecto en `/`, EN en `/en/`).
- `src/layouts/Base.astro`: `<head>` completo (title, description, canonical, hreflang es/en/x-default, Open Graph, favicons, manifest). Estado inicial antes del primer pintado (movimiento, intro) en un script inline; sin JS, todo el contenido sigue visible.
- Cabecera con logo monograma (`-claro` sobre oscuro, `-oscuro` sobre claro según la sección), navegación, selector ES | EN, pausa de movimiento (persistente), menú móvil accesible, barra de progreso.
- Preloader: una vez por sesión, saltable, máximo 1,9 s; se omite con movimiento reducido, con `?intro=0` y si ya se vio.
- Hero: retrato en arco, sello «ARCHON ATELIER», rótulo vertical, hora local de Zaragoza, textos desde `src/i18n/es.ts`. Fondo: póster estático + WebGL escrito a mano (`src/scripts/webgl-hero.ts`).
- Ticker: palabras en bucle, pausable, reacciona levemente al scroll.
- Sistema de diseño: `src/styles/` en capas (reset, tokens, base, layout, componentes). Tokens de `CLAUDE.md`, sin matices nuevos.

### Comprobaciones (evidencia)
- `npm run check`: 0 errores, 0 avisos.
- `npm run build`: completo. CSS 4,9 KB gzip. JS inicial del hero ≈ 3 KB gzip; WebGL en un módulo aparte de ≈ 2,5 KB gzip.
- `npm run shots`: ES y EN en 390, 768, 1280 y 1920 px. Sin desbordes horizontales, sin peticiones externas, WebGL activo en las 8 vistas. Aviso de consola: 3 mensajes «GPU stall due to ReadPixels» del controlador gráfico de la prueba (SwiftShader), no del código de la página. Capturas en `capturas/fase1/`.
- `npm run contrast`: 8 de 10 parejas cumplen AA (4,5:1). Las dos que no cumplen son restricciones de uso, no errores, y el script las marca como tales: dorado oscuro sobre marfil-2 (4,45:1; ningún elemento de Fase 1 lo usa) y dorado `#A8884B` como texto (2,96:1; prohibido). Detalle en `CAMBIOS.md`.
- Pruebas de comportamiento (Playwright):
  - Sin JavaScript: el titular es visible y no hay preloader.
  - Movimiento reducido: sin intro, movimiento pausado por defecto, sin WebGL.
  - WebGL bloqueado: queda el póster y no hay errores de página.
  - Teclado: «Saltar al contenido» → logo → navegación → selector de idioma, en ese orden.
  - Pausa de movimiento: se recuerda al recargar.
  - Menú móvil: se abre con el foco en el primer enlace, se cierra con Esc y devuelve el foco al botón.

### Pendientes (no son de esta fase)
- Fase 3: perfil, experiencia, formación, certificaciones, contacto, pie (con el botón de pausa), 404.
- Fase 4: inglés completo, SEO y JSON-LD, favicons y manifest reescritos, `sitemap`, axe, optimización de imágenes (AVIF/WebP por ancho), Lighthouse (`npm run lh`).
- Fase 5: GitHub Actions y `DESPLIEGUE.md`, `README.md`.

## FASE 2 · Trabajo, Universo Archon, Cómo pienso · completada y aprobada

### Qué hay
- `src/components/WorkGallery.astro`: filtros con `aria-pressed` y contador anunciable, 7 tarjetas, galería anclada en escritorio (GSAP ScrollTrigger), pila vertical en móvil y sin JS.
- `src/components/CaseDialog.astro`: un `<dialog>` por caso; foco devuelto a la tarjeta, Esc y clic en el fondo para cerrar.
- `src/components/ProjectVisual.astro`: imagen (AVIF/WebP) o composición propia (ADV, QuantBot, tarjeta de contacto).
- `src/components/Universe.astro`: tres identidades con texto sticky y crossfade, telón en escritorio, paralaje, archivo de símbolos de 6 logos.
- `src/components/Method.astro`: «Cómo pienso» con cuatro `<details>` y línea de progreso.
- Scripts: `features.ts` (orquesta), `scroll.ts` (Lenis), `work.ts`, `universe.ts`, `fill.ts` (progreso de «Cómo pienso»), `reveal.ts`. Lo animado se monta y desmonta con el botón de pausa.
- Textos ES y EN en `src/i18n/`. El inglés es provisional (TODO fase 4).

### Comprobaciones (evidencia)
- `npm run check`: 0 errores, 0 avisos.
- `npm run build`: completo.
- `node scripts/qa-fase2.mjs`: 26/26 comprobaciones OK. Cubre filtros, diálogo con foco y Esc, teclado, axe sin violaciones serias (ES y EN), consola limpia, sin peticiones externas, movimiento reducido, sin JS, movimiento pausado y móvil sin desbordes.
- Comprobado a mano en escritorio 1280: la galería se ancla y avanza (x de 0 a -944 px al hacer scroll), el texto del Universo queda fijo mientras pasan las imágenes, la línea de «Cómo pienso» avanza.
- `npm run shots` (con `OUT=capturas/fase2`): 8 vistas (ES/EN × 390, 768, 1280, 1920) sin incidencias salvo los avisos de GPU de la prueba.
- Capturas en `capturas/fase2/`, incluidas `qa-*` y `seccion-*`.

### Pendientes (no son de esta fase)
- Fase 3: Sobre mí y experiencia, formación, competencias, certificaciones, contacto (cursor y botones magnéticos), pie con botón de pausa, 404.
- Fase 4: inglés completo, SEO, JSON-LD, favicons y manifest, Lighthouse.
- Fase 5: despliegue, `DESPLIEGUE.md`, `README.md`.

## FASE 3 · Perfil, certificaciones, contacto, pie, 404, cursor · completada y aprobada

### Qué hay
- `src/components/Profile.astro` (#perfil): biografía, enlaces (LinkedIn, GitHub, Archon), línea temporal con 5 experiencias (la línea se rellena al hacer scroll), formación e idiomas, cuatro bloques de competencias y «Próximo paso».
- `src/components/Certs.astro` (#certificaciones): 5 tarjetas con ligera inclinación al pasar el cursor. Sin emisor, fecha ni enlace inventados; enlace al perfil de LinkedIn.
- `src/components/Contact.astro` (#contacto): clave de bóveda que desciende y encaja al verla; botón magnético «Hablemos»; datos con botón para copiar el correo corporativo; «Prepara tu mensaje», que solo genera un `mailto:` con asunto y cuerpo. No envía nada.
- `src/components/Footer.astro`: logo, copyright, selector ES | EN, botón de pausa sincronizado con la cabecera, «Volver arriba».
- `src/pages/404.astro` y `src/pages/en/404.astro`: con `noindex`.
- Cursor personalizado (`src/scripts/cursor.ts`): solo con puntero fino, escritorio ≥ 900 px y movimiento activo. El cursor nativo se oculta únicamente en ese caso.
- Scripts nuevos: `fill.ts`, `pointer.ts` (imán ≤ 8 px e inclinación ≤ 3°), `cursor.ts`, `contact.ts`.

### Comprobaciones (evidencia)
- `npm run check`: 0 errores, 0 avisos, 0 pistas.
- `npm run build`: completo, 4 páginas.
- `node scripts/qa-fase3.mjs`: 31/31 comprobaciones OK. Cubre copia al portapapeles, formulario sin navegación y con `mailto:`, pie y cabecera sincronizados, bóveda encajada, cursor solo con puntero fino, movimiento reducido, sin JS, 404 con código 404 y `noindex`, móvil sin desbordes, axe sin violaciones serias (ES y EN) y sin peticiones externas.
- `npm run shots` con `OUT=capturas/fase3`: 8 vistas (ES/EN × 390, 768, 1280, 1920). Sin incidencias salvo avisos de GPU de la prueba en ES móvil.
- Peso gzip, suma de todos los JS del build: 67 KB (presupuesto 110). CSS: 10 KB (presupuesto 40).
- Capturas en `capturas/fase3/`.

### Pendientes (no son de esta fase)
- Fase 4: inglés completo (los textos EN de esta fase son provisionales), SEO, JSON-LD, favicons y manifest, `sitemap`, axe completo, Lighthouse.
- Decisiones para Pablo: retrato del hero (generado por IA; recomendable foto real), foto de «Sobre mí» (selfie; recomendable foto profesional), correo principal (corporativo de hotmail o personal de gmail), publicar el teléfono, certificaciones sin emisor ni fecha, texto de EQCLYPSE restaurado (recorte).

## FASE 4 · Inglés revisado, SEO, favicons, accesibilidad, rendimiento · completada y aprobada

### Qué hay
- **Inglés:** revisado clave por clave frente a `src/i18n/es.ts`. Correcciones al glosario (CFGS, Bachillerato, oposiciones). Sin `TODO` pendientes.
- **SEO:** JSON-LD `Person` por idioma (sin teléfono ni dirección completa); sitemap con `@astrojs/sitemap` y hreflang `es-ES`/`en-GB`; `robots.txt` apunta al sitemap; etiquetas Open Graph y Twitter completas.
- **Favicons:** el manifest apuntaba a `/assets/brand/v2/`, que no existe. Ahora apunta a `/favicon/`.
- **Accesibilidad:** el botón de pausa en móvil tenía nombre accesible vacío (la etiqueta estaba oculta con `display: none`); ahora se oculta visualmente. Logo, selector de idioma, menú y pausa miden al menos 44 px.
- **Rendimiento:** la comprobación de WebGL del hero se hace en el arranque diferido, y el contexto de prueba se libera.

### Comprobaciones (evidencia)
- `npm run check`: 0 errores, 0 avisos, 0 pistas (48 archivos).
- `npm run build`: completo, 4 páginas, sitemap generado.
- `node scripts/qa-fase4.mjs`: 38/38 OK (idioma, metadatos, JSON-LD, sitemap, manifest, 404, axe en 4 páginas y en móvil, foco, objetivos táctiles).
- Regresiones: `qa-fase2.mjs` 26/26, `qa-fase3.mjs` 31/31.
- Lighthouse móvil (`npm run lh`, dos ejecuciones): ES rendimiento 95–98, EN 96–97; accesibilidad, buenas prácticas y SEO 100 en ambas. LCP ES 2,1 s, EN 2,6 s; TBT 20 ms y 0 ms; CLS 0.
- Pendiente de comprobar en dispositivo: el coste de arranque del WebGL (≈2,3 s con el renderizador por software de este equipo).
- JavaScript gzip 66 KB (presupuesto 110). CSS gzip 10 KB (presupuesto 40).
- Capturas en `capturas/fase4/`. Informes en `reports/` (no se versionan).

### Pendientes (no son de esta fase)
- Fase 5: `.github/workflows/deploy.yml`, `DESPLIEGUE.md`, `README.md`, nota de `404.html` raíz para la versión EN, limpieza y build final. El enlace `hreflang` a `/en/` dará 404 hasta que el dominio apunte a este build.
- Decisiones para Pablo (ver `CAMBIOS.md`): logos con el lema en español, inglés británico o americano, titular del hero EN, y las pendientes de Fase 3.

## FASE 5 · Despliegue preparado, documentación y limpieza · completada, pendiente de publicar

### Qué hay
- `.github/workflows/deploy.yml`: construye con `withastro/action@v3` (Node 24) y publica con `actions/deploy-pages@v4` en cada push a `main`.
- `DESPLIEGUE.md` (guía técnica completa) y `README.md` del proyecto. `GUIA_PUBLICAR.md` revisada.
- Limpieza: eliminado `public/og/og-image-claro.jpg` (sin referencias). `FASE0_PLAN.md` deja de versionarse y se retiró de todo el historial local antes del primer `push`.
- Límite documentado: la 404 de GitHub Pages es la de la raíz, en español.

### Comprobaciones (evidencia)
- `npm run check`: 0 errores, 0 avisos, 0 pistas. `npm run build`: completo, 4 páginas, `CNAME` presente en la raíz.
- `qa-fase2` 26/26, `qa-fase3` 31/31, `qa-fase4` 38/38.
- Workflow: YAML válido. No se ha ejecutado en GitHub.

### Pendientes (fuera de esta fase, a cargo de Pablo)
- `git branch -M main`, crear `pablo-portfolio` (público), `git push`, Pages con GitHub Actions, DNS y dominio personalizado (`DESPLIEGUE.md`, §2 a §6).
- Comprobar el dominio en el repositorio antiguo (`DESPLIEGUE.md`, §6).

## Comandos útiles
```bash
npm install          # instala dependencias (ya hecho)
npm run dev          # desarrollo en http://localhost:4321
npm run build        # construye en dist/
npm run preview      # sirve dist/ en http://localhost:4321 (necesario para shots, poster y lh)
npm run check        # comprobación de tipos de Astro
npm run contrast     # contraste WCAG de las parejas de color
npm run shots        # capturas y comprobaciones en capturas/
node scripts/qa-fase2.mjs   # 26 comprobaciones de la Fase 2 (con preview en marcha)
node scripts/qa-fase3.mjs   # 31 comprobaciones de la Fase 3 (con preview en marcha)
node scripts/qa-fase4.mjs   # 38 comprobaciones de la Fase 4 (con preview en marcha)
npm run poster       # regenera public/img/hero-poster.webp (requiere preview en marcha)
npm run lh           # Lighthouse móvil (Fase 4)
```

## Git
- Repositorio local, sin remoto. Nada subido a GitHub.
- `.gitignore` excluye `cv/`, `referencia/`, `brand/originales/`, documentos internos y `capturas/`.
