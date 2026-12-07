# CAMBIOS

Decisiones tomadas, desviaciones del prompt y pendientes de Pablo. Se actualiza en cada fase. La versión final se entrega en la Fase 5.

## Decisiones de la Fase 1

- **Astro 7.4.14** (migrado tras la Fase 2, a petición de Pablo). Antes se usaba Astro 5.18.2, que tenía una vulnerabilidad crítica. Ver «Migración a Astro 7» abajo.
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
10. **Astro 7:** resuelto. Migrado a 7.4.14 y auditoría sin vulnerabilidades.

## Restricciones de contraste detectadas

- `scripts/contrast.mjs` marca que **dorado oscuro `#7C6336` sobre marfil-2 `#E9E3D9` da 4,45:1**, por debajo de 4,5:1. Regla para las fases siguientes: no usar el dorado oscuro como texto pequeño sobre marfil-2. Solo a partir de 24 px, o sobre marfil.
- El dorado `#A8884B` sobre marfil da 2,96:1: no se usa como texto, solo como línea, fondo de botón o texto grande con obsidiana.

## Decisiones de la Fase 2

- **Dependencias nuevas:** `gsap` 3.15.1 (ScrollTrigger y Flip), `lenis` 1.3.30 y, como devDependency, `@axe-core/playwright` 4.14.1 para la revisión de accesibilidad de `scripts/qa-fase2.mjs`.
- **Imágenes retiradas o recortadas por contenido no verificado:**
  - EQCLYPSE: se recorta el bloque inferior de la imagen. Contenía dos frases («Para quien quiere brindar sin montar un ritual.» y «El formato que entra directo en la noche.») que no están en tus fuentes. Si quieres esas frases, confírmamelo y las restauro.
  - OpenStudio: la imagen `atelier-paper` lleva la errata «ATELIER CLASIC FOR THE MODERN WORLD». Se recorta para dejar solo ARCHON.
  - Tarjeta de contacto (07): la imagen SVG de la fuente lleva textos que no están en las fuentes («CONEXIONES CON CARÁCTER», «Una conversación empieza aquí.»). Se sustituye por una composición HTML con solo textos verificados.
- **Composiciones sin datos:** ADV Archon es una ventana de terminal con «Contexto. Memoria. Acción.». QuantBot son velas decorativas en SVG, sin cifras ni resultados. Ninguna de las dos muestra datos reales.
- **Galería:** en escritorio con movimiento activo se ancla con GSAP y avanza en horizontal al hacer scroll. En móvil y tablet es una pila vertical. Sin JavaScript también es una pila vertical. El foco por teclado lleva el scroll a la tarjeta enfocada.
- **Filtros:** los proyectos no cambian de orden; al filtrar se ocultan o muestran con FLIP (GSAP Flip). El contador se anuncia con `aria-live`.
- **Diálogo del caso:** `<dialog>` nativo con `showModal()`, foco devuelto a la tarjeta, Esc y clic en el fondo para cerrar, scroll del fondo bloqueado. La transición es un fundido con desplazamiento, no una transición de imagen compartida (simplificación por rendimiento; ver la sección de rendimiento).
- **Universo Archon:** el texto activo cambia por crossfade según la identidad centrada. El telón (arco que se levanta al entrar, ≤ 720 ms) solo se activa en escritorio con movimiento activo. El logo de Consultancies es la versión v2 (estrella), no el «A.C.» antiguo. El logo de Intelligence se muestra sobre una pastilla de mármol para conservar la clave dorada; invertirlo la volvía azul.
- **Cómo pienso:** los cuatro pasos son `<details>` accesibles. El primero está abierto al cargar; el resto se abre manualmente. La línea dorada avanza con el scroll. No se abren los pasos automáticamente al llegar a ellos (simplificación).
- **Pendientes de Fase 3 (no entran en Fase 2):** cursor personalizado y botones magnéticos (se usarán en el contacto), puntero de la tarjeta, sección Sobre mí y experiencia.
- **Movimiento pausado y reducido:** Lenis, el anclaje de la galería, el telón, el paralaje y los revelados se desmontan y se reconstruyen al cambiar el botón de pausa. Con movimiento pausado o reducido todo el contenido queda visible y estático.

## Rendimiento medido (Fase 2)

- JavaScript inicial: 66,8 KB gzip (presupuesto 110 KB).
- CSS: 7,8 KB gzip (presupuesto 40 KB).
- WebGL del hero: sigue en su fragmento diferido (2,5 KB gzip).

## Pendientes de Pablo (Fase 2)

- ¿Mantengo la foto `pablo-about` en «Cómo pienso»? Por ahora está ahí según el prompt; decide si la sustituyes por una foto profesional (ver también la primera decisión de la Fase 1).
- Frases de EQCLYPSE: ¿son tuyas? Si lo son, restauro el texto de la imagen en lugar del recorte.


## Migración a Astro 7 (antes de la Fase 3)

- **Versión:** astro 7.4.14 (antes 5.18.2). Motivo: `npm audit` marcaba una vulnerabilidad crítica en Astro 5 y otras tres de dependencias (sharp, zod, esbuild); todas se resuelven con Astro 7.
- **Resultado:** `npm audit` sin vulnerabilidades. `npm run check` sin errores ni avisos. `npm run build` completo.
- **Comprobación de comportamiento:** `node scripts/qa-fase2.mjs` 26/26. La galería anclada, el telón y las capturas se comprobaron de nuevo: sin cambios visibles.
- **Peso:** 64,8 KB de JavaScript gzip y 7,8 KB de CSS, dentro de presupuesto.
- **Requisito:** Node 22.23 o superior (`engines` de Astro 7). El equipo donde se ha probado tiene Node 24.15, que cumple.
- **Cambios de código:** ninguno fue necesario. Solo se corrigió una advertencia de TypeScript en `scripts/qa-fase2.mjs`.

## Decisiones de la Fase 3

- **Formulario «Prepara tu mensaje»:** no hay servidor ni envío. Al enviar, se genera un `mailto:` con el asunto y el cuerpo escritos, y aparece un enlace para abrirlo en el correo. Sin JavaScript, el formulario sigue siendo un `mailto:` nativo (`method="post" enctype="text/plain"`). No se guarda ni se transmite ningún dato.
- **Certificaciones:** las cinco tarjetas muestran solo el nombre y la etiqueta del tema. No llevan emisor, fecha ni enlace individual, porque el CV no los trae y no los invento. El único enlace es al perfil de LinkedIn.
- **Clave de bóveda:** desciende y encaja cuando al menos el 35 % del bloque entra en pantalla (`IntersectionObserver`). Con movimiento reducido aparece ya encajada (comprobado en `qa-fase3.mjs`).
- **Cursor personalizado:** solo con puntero fino, escritorio de al menos 900 px y movimiento activo. En cualquier otro caso se usa el cursor nativo. Los botones magnéticos se mueven como mucho 8 px y las tarjetas de certificación se inclinan como mucho 3°.
- **404:** páginas `404.astro` (ES y EN) con `noindex`. GitHub Pages solo usa el `404.html` de la raíz para cualquier ruta inexistente, así que la versión EN de la 404 no se sirve automáticamente. Lo resolveré en la Fase 5 (despliegue).
- **Pie:** el botón de pausa del pie y el de la cabecera leen y escriben el mismo estado (`archon-motion`).
- **Ajustes de las pruebas de Playwright:** la comprobación de axe se hace después de recorrer la página con el scroll, porque un salto directo no activa los revelados; las capturas de la 404 y de la cabecera se toman en vista de ventana, porque una captura de elemento recorta la sección y reubica los elementos fijos.

## Comprobaciones de la Fase 3 (evidencia)

- `npm run check`: 0 errores, 0 avisos, 0 pistas.
- `npm run build`: completo, 4 páginas.
- `node scripts/qa-fase3.mjs`: 31/31 comprobaciones OK.
- `npm run shots` con `OUT=capturas/fase3`: 8 vistas sin incidencias. El único aviso de consola son mensajes de GPU del entorno de prueba (SwiftShader), no de la página.
- Peso gzip: JavaScript 67 KB en total (presupuesto 110 KB), CSS 10 KB (presupuesto 40 KB).

## Pendientes de Pablo (Fase 3)

- ¿Qué correo muestro como principal? Hoy el corporativo es `archon.consultancies@hotmail.com` y el personal `palcocerhurtado@gmail.com`; ambos aparecen en la web.
- ¿Publico el teléfono como enlace `tel:`?
- Certificaciones: ¿quieres añadir emisor, fecha o enlace de verificación para cada una?
- Los textos EN de esta fase son provisionales y se revisan en la Fase 4.
