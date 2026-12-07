# CLAUDE.md · Portfolio de Pablo Alcocer Hurtado (Archon)

Este archivo lo lee Claude Code en cada sesión. Reglas permanentes del proyecto. La misión y el detalle están en `PROMPT_CLAUDE_CODE.md`.

## Qué es
Portfolio personal bilingüe (ES por defecto, EN en `/en/`) para `https://pablo.archonconsultancies.com`. Astro estático, publicado en GitHub Pages. Diseño inmersivo y cinematográfico, con identidad Archon (negro, marfil, oro).

## Mapa de carpetas
- `PROMPT_CLAUDE_CODE.md`: misión completa. Léelo entero antes de planificar.
- `contenido/`: fuente de verdad de textos (`textos-web-actual-es.txt`, `proyectos.json`, `identidades.json`).
- `cv/`: CV en PDF (datos profesionales).
- `brand/`: kit de logos v2 (`LEEME.md` explica colores y usos) y `extra-arco-y-monograma/`.
- `referencia/codigo-actual/`: web anterior (HTML/CSS/JS), SOLO de lectura. Contiene las imágenes (`assets/`) que se reutilizan.
- Código nuevo: raíz del proyecto Astro (`src/`, `public/`, `astro.config.mjs`).

## Reglas innegociables
1. **No inventar contenido.** Ni cifras, ni clientes, ni logros, ni fechas, ni emisores de certificaciones. Falta un dato: comentario `TODO` en el código, nunca visible en la web.
2. **No atribuir rentabilidad a QuantBot.** Se presenta como desarrollo técnico.
3. **No generar ni retocar rostros.** Los retratos son `pablo-hero.webp` y `pablo-about.webp`, tal cual.
4. **No hacer `git push`, no crear repos remotos, no tocar DNS ni Settings de GitHub.** Prepara todo en local; el despliegue lo hace Pablo.
5. **No modificar `referencia/`, `brand/`, `contenido/` ni `cv/`.** Copia lo que necesites a `src/` o `public/`.
6. **No usar el texto «ATELIER CLASIC FOR THE MODERN WORLD»** (errata). Lema oficial: «Dos fuerzas, una arquitectura».
7. **Sin cookies, sin analítica, sin peticiones a terceros** (fuentes y librerías van empaquetadas en el build).
8. Cualquier efecto de movimiento respeta `prefers-reduced-motion` y el botón «Pausar movimiento».

## Paleta (tokens de interfaz)
`--obsidiana #0B0B0B` · `--marmol #F4F1EC` · `--marmol-2 #E9E3D9` · `--oro #A8884B` · `--oro-oscuro #7C6336` (texto dorado sobre claro) · `--oro-claro #C6AB77` (dorado sobre oscuro) · `--muted #59564F`.
El oro `#CFB53B` pertenece solo a los archivos de logo; no se usa en la interfaz.

## Comandos (cuando existan)
`npm run dev` · `npm run build` · `npm run preview` · `npm run check` (astro check) · `npm run shots` (capturas con Playwright) · `npm run lh` (Lighthouse).

## Forma de trabajar
- Una fase cada vez, con commit local al cerrarla (`git commit`, nunca push).
- Verifica en navegador real (Playwright) antes de dar algo por hecho; revisa consola sin errores.
- Textos nuevos en inglés: natural, no literal. Glosario en `PROMPT_CLAUDE_CODE.md`.
