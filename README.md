# Portfolio de Pablo Alcocer Hurtado (Archon)

Portfolio personal bilingüe: español en `/` e inglés en `/en/`. Sitio estático construido con Astro y publicado en GitHub Pages en `https://pablo.archonconsultancies.com`.

## Stack

- **Astro 7** en modo estático, con i18n (`es` por defecto, `en`), `@astrojs/sitemap` y `astro:assets` (AVIF y WebP).
- **GSAP** (ScrollTrigger y Flip), **Lenis** para el scroll suave y un **WebGL** escrito a mano para el fondo del hero. Todo en módulos separados y cargados solo cuando hace falta.
- **CSS** en capas (`reset`, `tokens`, `base`, `layout`, `components`, `utilities`) con tokens de color y tipografía propios.
- **Fuentes** empaquetadas (Cormorant, Inter, IBM Plex Mono): ninguna petición a terceros.

## Comandos

```bash
npm ci               # instala dependencias (Node 22.23 o superior)
npm run dev          # desarrollo en http://localhost:4321
npm run build        # construye en dist/
npm run preview      # sirve dist/ en http://localhost:4321
npm run check        # comprobación de tipos y de Astro
npm run contrast     # contraste WCAG de las parejas de color
npm run shots        # capturas en capturas/ (con preview en marcha)
npm run poster       # regenera public/img/hero-poster.webp
npm run lh           # Lighthouse móvil (con preview en marcha)
```

Comprobaciones de comportamiento, con `npm run preview` en marcha:

```bash
node scripts/qa-fase2.mjs   # galería, diálogos, teclado, axe, movimiento reducido, sin JS, móvil
node scripts/qa-fase3.mjs   # contacto, cursor, pie, 404, móvil
node scripts/qa-fase4.mjs   # inglés, SEO, sitemap, favicons, axe, objetivos táctiles
```

## Estructura

```
src/
  pages/            páginas ES (index, 404) y EN (en/index, en/404)
  layouts/Base.astro  <head> completo (SEO, Open Graph, JSON-LD, favicons) y estado de movimiento
  components/       secciones: Hero, Ticker, WorkGallery, Universe, Method, Profile, Certs, Contact, Footer
  i18n/             es.ts (fuente de verdad) y en.ts (mismas claves)
  scripts/          módulos de movimiento e interacción (features.ts los orquesta)
  styles/           sistema de diseño en capas
  assets/           imágenes optimizadas por astro:assets
public/             favicons, og, robots.txt, CNAME, manifest
contenido/          textos y datos de origen (no se modifican desde el código)
scripts/            preparación de assets, QA, capturas, Lighthouse
.github/workflows/  despliegue en GitHub Pages
```

## Despliegue

Cada `push` a `main` ejecuta `.github/workflows/deploy.yml`, que construye el sitio y lo publica en GitHub Pages. Instrucciones completas en [DESPLIEGUE.md](DESPLIEGUE.md). Versión sin tecnicismos en [GUIA_PUBLICAR.md](GUIA_PUBLICAR.md).

## Reglas del contenido

- No se inventa contenido: ni cifras, ni clientes, ni fechas, ni emisores de certificaciones. Lo que falte se marca como `TODO` en el código, nunca en la web.
- Los retratos (`pablo-hero.webp`, `pablo-about.webp`) se usan tal cual, sin generar ni retocar rostros.
- Los datos de rentabilidad no se atribuyen a QuantBot: se presenta como desarrollo técnico.
- Sin cookies, sin analítica y sin peticiones a dominios de terceros.
- Todo movimiento respeta `prefers-reduced-motion` y el botón «Pausar movimiento».

## Documentación

- [CAMBIOS.md](CAMBIOS.md): decisiones por fase, desviaciones del prompt, medidas de rendimiento y pendientes de Pablo.
- [PROGRESO.md](PROGRESO.md): estado de cada fase y comandos útiles.
- [DESPLIEGUE.md](DESPLIEGUE.md) y [GUIA_PUBLICAR.md](GUIA_PUBLICAR.md): publicación.
