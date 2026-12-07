# CAMBIOS

Decisiones tomadas, desviaciones del prompt y pendientes de Pablo. Se actualiza en cada fase. La versión final se entrega en la Fase 5.

## Decisiones de la Fase 1

- **Astro 5.18.2** (lo que pide el prompt). `npm audit` marca una vulnerabilidad crítica en Astro 5 y propone saltar a Astro 7 (cambio de versión mayor). Este sitio no usa `define:vars` ni server islands, que son las funciones afectadas; aun así, la decisión de migrar queda pendiente (ver abajo).
- **TypeScript 5.x**, no 7: `@astrojs/check` no admite TypeScript 7.
- **Fuentes:** Cormorant Variable, Inter Variable e IBM Plex Mono 400/500, autoalojadas con Fontsource. Se usa el archivo `wght.css` de cada familia (todos los subconjuntos con `unicode-range`); el navegador solo descarga los necesarios.
- **Preloader:** solo CSS y un temporizador de 1,9 s como máximo. No usa GSAP todavía: se añadirá en la Fase 2, cuando haga falta el pin de la galería.
- **Pausa de movimiento:** el botón está en la cabecera para esta fase. Pasará al pie en la Fase 3, como indica el prompt.
- **Hero WebGL:** shader escrito a mano, sin librerías, en un módulo que se carga después del primer pintado. Solo se activa con 4 o más hilos, memoria de 4 GB o más si el navegador lo informa, WebGL disponible y sin ahorro de datos. Móvil: 1 capa y sin reacción al puntero. Póster estático: `public/img/hero-poster.webp`, un fotograma real del shader.
- **Enlaces del menú** a `#trabajos`, `#estudio`, `#perfil`, `#certificaciones` y `#contacto`: las secciones llegan en las Fases 2 y 3. Hasta entonces, esos enlaces no llevan a ningún sitio.
- **Inglés (`/en/`):** provisional. Cada pieza pendiente está marcada `TODO(fase 4)` en `src/i18n/en.ts`. Titular propuesto: «Ideas with *character*. Systems with *judgement*.»

## Pendientes de Pablo (decisiones que no tomo yo)

1. **Retrato del hero** (`pablo-hero.webp`): está generado con IA a partir de fotos reales (`referencia/codigo-actual/RECURSOS.md`). Se usa tal cual, por la regla 3 del prompt. Recomendación: sustituirlo por una foto real.
2. **Foto de «Sobre mí»** (`pablo-about.webp`): es un selfie en un ascensor con el móvil visible. Se usa tal cual. Recomendación: una foto profesional.
3. **Correo principal:** la web usa `archon.consultancies@hotmail.com` (corporativo) y el CV usa `palcocerhurtado@gmail.com`. Se mantiene lo que pide el prompt: hotmail como principal y gmail como personal.
4. **Teléfono visible** (`+34 693 500 740`): aparece en la web como enlace `tel:`, como indica el prompt. Confirmar que quieres que esté público.
5. **Certificaciones:** no tienen emisor, fecha ni enlace de verificación. Se muestran sin inventar esos datos.
6. **Tono del inglés:** la versión EN es provisional hasta la Fase 4. Revisa si quieres un tono más directo o más formal.
7. **Logo de Consultancies:** se usa la versión v2 del kit (estrella dorada). La web antigua usa el «A.C.» negro, que no se publica.
8. **Pieza EQCLYPSE:** la imagen trae dos frases («Para quien quiere brindar sin montar un ritual.» y «El formato que entra directo en la noche.») que no están en tus fuentes. Confirmar que son tuyas.
9. **Errata «CLASIC»:** `wordmark-ARCHON-atelier.png` y `atelier-paper.webp` llevan «ATELIER CLASIC FOR THE MODERN WORLD». Se recortarán a la palabra ARCHON en la fase que las use (Atelier y OpenStudio).
10. **Astro 7:** migrar o quedarse en 5.x (ver la primera decisión).

## Restricciones de contraste detectadas

- `scripts/contrast.mjs` marca que **dorado oscuro `#7C6336` sobre marfil-2 `#E9E3D9` da 4,45:1**, por debajo de 4,5:1. Regla para las fases siguientes: no usar el dorado oscuro como texto pequeño sobre marfil-2. Solo a partir de 24 px, o sobre marfil.
- El dorado `#A8884B` sobre marfil da 2,96:1: no se usa como texto, solo como línea, fondo de botón o texto grande con obsidiana.
