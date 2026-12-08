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

## Decisiones de la Fase 4

- **Inglés revisado frente a `es.ts`, clave por clave.** Se mantiene el sentido de cada texto; no se añade nada que no esté en español. Correcciones al glosario del prompt: CFGS → «Higher Vocational Diploma (CFGS) in Marketing and Advertising»; Bachillerato → «Social Sciences Baccalaureate» con «Spanish Bachillerato» como centro; baremación de oposiciones → «scoring of public-sector competitive exams (oposiciones)». Se retiran los `TODO(fase 4)`.
- **Inglés británico (`en-GB`),** coherente con `htmlLang`: «judgement», «recognisable», «rigour».
- **JSON-LD `Person` por idioma:** nombre, `jobTitle`, `url`, `address` solo con localidad (Zaragoza) y país (ES), `worksFor` Archon Consultancies, `sameAs` (LinkedIn, GitHub, archonconsultancies.com) y `knowsLanguage`. Sin teléfono ni dirección postal.
- **Sitemap:** `@astrojs/sitemap` con hreflang `es-ES` y `en-GB`. La 404 no aparece. `robots.txt` apunta a `sitemap-index.xml`.
- **Redes sociales:** `og:site_name`, `og:image:alt`, dimensiones 1200×630 y etiquetas Twitter completas (título, descripción, imagen y alt). Los textos alternativos salen del diccionario de cada idioma.
- **Manifest:** los iconos apuntaban a `/assets/brand/v2/`, que no existe en el sitio. Ahora apuntan a `/favicon/`. Los 3 responden 200.
- **Accesibilidad (corregido en esta fase):**
  - En móvil, la etiqueta del botón de pausa estaba con `display: none`, así que el botón no tenía nombre accesible. Ahora la etiqueta se oculta visualmente y sigue siendo el nombre.
  - Los controles de cabecera (logo, ES | EN, menú, pausa) tenían 8–44 px de alto o ancho. Ahora todos miden al menos 44 × 44 px.
- **WebGL del hero:** la comprobación de capacidad (que crea un contexto de prueba) estaba en el camino crítico. Ahora se hace dentro del arranque diferido y el contexto de prueba se libera.

## Rendimiento y SEO medidos (Fase 4)

Lighthouse móvil simulado sobre `astro preview`, dos ejecuciones por página:

| Página | Rendimiento | Accesibilidad | Buenas prácticas | SEO | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|
| ES | 95–98 | 100 | 100 | 100 | 2,1 s | 20 ms | 0 |
| EN | 96–97 | 100 | 100 | 100 | 2,6 s | 0 ms | 0 |

- Antes del ajuste del WebGL, ES marcaba 62–69 por un bloqueo de 1,5–1,7 s. Ese bloqueo era de arranque en frío y afectaba también a EN si cargaba primero.
- **Lo que no he podido comprobar:** en este equipo el WebGL usa el renderizador por software de Chrome (SwiftShader). La primera creación de contexto tarda unos 2,3 s en una ventana nueva. En un móvil real con GPU el coste debería ser mucho menor, pero no lo he medido. Necesita comprobación en un dispositivo.
- Peso total de la página: 496 KiB. JavaScript gzip: 66 KB (presupuesto 110). CSS gzip: 10 KB (presupuesto 40).
- Imágenes dentro de límites: retratos de 1086 y 1200 px de ancho (máx. 1600), fondos de 1254 px (máx. 2000) y el render del templo de 173 KB.

## Comprobaciones de la Fase 4 (evidencia)

- `npm run check`: 0 errores, 0 avisos, 0 pistas (48 archivos).
- `npm run build`: completo, 4 páginas, sitemap generado.
- `node scripts/qa-fase4.mjs`: 38/38 OK. Cubre atributos de idioma y OG por locale, canonical, hreflang, un único `h1`, JSON-LD válido, EN sin restos de español visibles, robots, sitemap, manifest, iconos, 404 con código 404 y `noindex` (ES y EN), axe sin violaciones serias en las cuatro páginas y en móvil (ES y EN), foco inicial en «Saltar al contenido» con anillo de 2 px y objetivos táctiles de 44 px en móvil.
- Regresiones: `qa-fase2.mjs` 26/26 y `qa-fase3.mjs` 31/31 tras los cambios.
- Enlaces: los 36 enlaces y recursos internos del build existen. Externos: GitHub y archonconsultancies.com responden; LinkedIn devuelve 999, que es su respuesta a peticiones automáticas, no un enlace roto. El `hreflang` a `pablo.archonconsultancies.com/en/` da 404 hasta que se publique el sitio (Fase 5).
- `npm run shots` con `OUT=capturas/fase4`: 8 vistas sin incidencias salvo los avisos de GPU de la prueba.
- Informes de Lighthouse en `reports/` (no se versionan).

## Pendientes de Pablo (Fase 4)

- **Logotipos con texto en español:** el pie y la imagen de redes (`og-image`) muestran «Dos fuerzas, una arquitectura» dentro del logo. ¿Mantengo el logo tal cual o preparas una versión en inglés?
- **Tono del inglés:** he usado inglés británico (`en-GB`). ¿Prefieres americano?
- **Titular del hero EN:** «Ideas with character. Systems with judgement.» Es la propuesta del prompt; si tienes otra, la cambio.

## Decisiones de la Fase 5

- **Despliegue (`.github/workflows/deploy.yml`):** `withastro/action@v3` con `node-version: '24'` (Astro 7 exige Node 22.23 o superior; el proyecto se ha probado con Node 24.15) y `actions/deploy-pages@v4`. Permisos mínimos (`contents: read`, `pages: write`, `id-token: write`). Se ejecuta en cada `push` a `main` y manualmente. No se cancela un despliegue en curso.
- **Versión de la acción sin verificar:** no he podido leer el `action.yml` de `@v3` desde aquí. Si el paso de construcción rechaza `node-version`, la alternativa documentada es `withastro/action@v6` (su documentación pública indica Node 24 por defecto).
- **Rama:** el repositorio local está en `master`. La guía y `DESPLIEGUE.md` renombran a `main` antes del primer `push`.
- **Documentación:** `DESPLIEGUE.md` (técnica) y `README.md` nuevos. `GUIA_PUBLICAR.md` (de la Fase 0) se revisó y coincide con el flujo y con el registro DNS `pablo` → `palcocerhurtado-tech.github.io`.
- **Limpieza:**
  - Eliminado `public/og/og-image-claro.jpg`, que no tenía ninguna referencia.
  - `FASE0_PLAN.md`, documento interno de auditoría, deja de versionarse y se retiró de todo el historial local antes del primer `push`. Sigue en disco y no se publica.
  - Comprobado: todos los componentes, layouts, estilos y scripts se usan.
- **404 en inglés:** GitHub Pages solo sirve el `404.html` de la raíz, que está en español. Queda documentado en `DESPLIEGUE.md` como límite conocido.

## Verificación de la Fase 5

- `npm run check`: 0 errores, 0 avisos, 0 pistas.
- `npm run build`: completo, 4 páginas. En la raíz de `dist/`: `CNAME` con `pablo.archonconsultancies.com`, `404.html`, `robots.txt`, `sitemap-index.xml` y favicons.
- `qa-fase2` 26/26, `qa-fase3` 31/31, `qa-fase4` 38/38.
- Workflow: YAML válido y dos trabajos (`build`, `deploy`). No se ha ejecutado en GitHub, porque no hay remoto ni `push`.

## Estado del despliegue

No publicado. Quedan los pasos que ejecuta Pablo, en este orden: rama `main`, repositorio `pablo-portfolio`, `push`, Pages con GitHub Actions, DNS y dominio personalizado, y la comprobación de `DESPLIEGUE.md`, §2 a §8.

## Resumen final del proyecto

- **Diseño:** identidad Archon (obsidiana, marfil, oro), tipografía Cormorant e Inter, hero con WebGL y fallbacks, galería anclada con diálogos de caso, universo de identidades, «Cómo pienso», perfil con línea temporal, certificaciones, contacto con clave de bóveda y pie con pausa de movimiento.
- **Tecnología:** Astro 7 estático, GSAP, Lenis y WebGL propio, con módulos cargados solo cuando hacen falta. Sin cookies, sin analítica y sin peticiones a terceros.
- **Rendimiento (Lighthouse móvil, local):** ES 95–98, EN 96–97. JS gzip 66 KB (presupuesto 110). CSS gzip 10 KB (presupuesto 40). Pendiente medir en dispositivo el coste del WebGL.
- **SEO:** metadatos y hreflang por idioma, JSON-LD `Person`, sitemap con i18n y robots.
- **Accesibilidad:** axe sin violaciones serias ni críticas en las cuatro páginas y en móvil. Foco visible, objetivos de 44 px y movimiento reducido o pausado respetado.

## Revisión visual tras la primera publicación

Pablo revisó la web publicada y pidió tres cambios. Sus retratos (`pablo-hero.webp`, `pablo-about.webp`) no se tocan.

- **Imágenes cortadas:** las imágenes de proyecto y del universo ya no se recortan (`object-fit: contain`). Si el marco no tiene la proporción de la imagen, queda enmarcada en obsidiana.
- **OpenStudio (`atelier-paper-wordmark.webp`):** el recorte pasa de 590 a 530 px de alto. Así se retira la línea de texto de la errata (regla 6 de `CLAUDE.md`) sin dejar un fragmento visible de ella.
- **ADV y tarjeta de contacto:** antes mostraban casi solo texto sobre un fondo negro. Ahora llevan el arco de Archon en contorno al 14 % de opacidad (ADV) y la estrella de Archon al 12 % (tarjeta). Son decorativos y no muestran datos.
- **Correos:** la sección Contacto muestra los dos, el corporativo (`archon.consultancies@hotmail.com`) y el personal (`palcocerhurtado@gmail.com`).
- **Verificación:** `npm run check` sin errores, `qa-fase2` 26/26, `qa-fase3` 31/31 y `qa-fase4` 38/38, con capturas de escritorio y móvil revisadas.

## Segunda revisión tras la publicación

Pablo pidió menos logotipos y arcos, menos recursos del zip en las secciones y un apartado de automatizaciones.

- **Logotipos y arcos:** se quitan los logos del archivo de símbolos del Universo (y el archivo entero), el monograma de sello del hero, la estrella de fondo del hero y el arco del fondo de «Cómo pienso». En su lugar hay formas simples dibujadas en SVG o CSS: dos círculos (Consultancies), una malla con diagonales (Intelligence), un triángulo con travesaño (Atelier), tres círculos concéntricos (Cómo pienso), un rombo dorado (cierre de Contacto) y una rejilla fina (ADV y tarjeta). No se usa ningún recurso de brand/ en estas piezas. Se mantienen el logo de la cabecera y el del pie.
- **Automatizaciones:** nueva sección tras Trabajo con el «Auditor web · Archon» (n8n, Nemotron local, Google PageSpeed): qué hace, para qué sirve y los tres pasos del flujo. Textos en ES y EN.
- **Menú móvil:** el panel estaba dentro de la cabecera y no se podía cerrar. Ahora está fuera, por debajo de la cabecera, y el botón abre y cierra en todos los anchos.
- **Formulario de contacto:** «Preparar mensaje» abre el correo del visitante con el texto ya escrito. Si no hay programa de correo, queda el enlace.
- **Verificación:** `npm run check` sin errores; `qa-fase2` 26/26, `qa-fase3` 31/31 y `qa-fase4` 38/38. Las capturas de cada sección y del menú abierto se revisaron en escritorio y móvil.

## Pendientes de Pablo antes de publicar

- **Dominio en el repositorio antiguo:** comprobar que `palcocerhurtado-tech.github.io` no tiene `pablo.archonconsultancies.com` como dominio personalizado (`DESPLIEGUE.md`, §6).
- **Decisiones de las fases anteriores:** retrato del hero, foto de «Sobre mí», correo principal, teléfono público, certificaciones sin emisor ni fecha, texto de EQCLYPSE y logos con el lema en español.
