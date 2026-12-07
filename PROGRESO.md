# PROGRESO

## FASE 0 · Auditoría y plan · completada
- Plan: `FASE0_PLAN.md`. Guía de publicación: `GUIA_PUBLICAR.md`.

## FASE 1 · Proyecto, sistema de diseño, cabecera, preloader, hero WebGL · completada, pendiente de OK

### Qué hay
- Proyecto Astro 5.18.2 (`astro.config.mjs`: `output: 'static'`, `trailingSlash: 'always'`, i18n ES por defecto en `/`, EN en `/en/`).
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
- Fase 2: galería de trabajo, Universo Archon, Cómo pienso. Aquí entrarán GSAP y Lenis.
- Fase 3: perfil, experiencia, formación, certificaciones, contacto, pie (con el botón de pausa), 404.
- Fase 4: inglés completo, SEO y JSON-LD, favicons y manifest reescritos, `sitemap`, axe, optimización de imágenes (AVIF/WebP por ancho), Lighthouse (`npm run lh`).
- Fase 5: GitHub Actions y `DESPLIEGUE.md`, `README.md`.

## Comandos útiles
```bash
npm install          # instala dependencias (ya hecho)
npm run dev          # desarrollo en http://localhost:4321
npm run build        # construye en dist/
npm run preview      # sirve dist/ en http://localhost:4321 (necesario para shots, poster y lh)
npm run check        # comprobación de tipos de Astro
npm run contrast     # contraste WCAG de las parejas de color
npm run shots        # capturas y comprobaciones en capturas/
npm run poster       # regenera public/img/hero-poster.webp (requiere preview en marcha)
npm run lh           # Lighthouse móvil (Fase 4)
```

## Git
- Repositorio local, sin remoto. Nada subido a GitHub.
- `.gitignore` excluye `cv/`, `referencia/`, `brand/originales/`, documentos internos y `capturas/`.
