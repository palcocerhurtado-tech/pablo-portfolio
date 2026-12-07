# PROGRESO

## FASE 0 · Auditoría y plan · completada, pendiente de OK
- Plan detallado: `FASE0_PLAN.md`.
- Guía de publicación (lenguaje sencillo): `GUIA_PUBLICAR.md`.
- Entorno: Node v24.15.0, npm 11.12.1, git 2.56.0. Paquetes del prompt verificados en npm.
- Sin código del proyecto todavía.
- Git local creado con `.gitignore` (excluye `cv/`, `referencia/`, `brand/originales/` y documentos internos). Sin remoto, sin push.

### Decisiones tomadas en Fase 0 (pendientes de tu OK)
- Astro 5.18.x (como pide el prompt). TypeScript 5.x (TS 7 no es compatible con `@astrojs/check`).
- Publicación con GitHub Actions; acciones en sus últimas versiones (`withastro/action` v6, `actions/deploy-pages` v5), a comprobar en Fase 5.
- Imágenes con errata «CLASIC» se recortan o se sustituyen (ver `FASE0_PLAN.md`, 3.1).

### Pendientes para Pablo
- Retrato del hero (generado con IA) y selfie de «Sobre mí»: ¿foto profesional?
- Textos de la pieza EQCLYPSE: ¿son tuyos?
- Logo: confirmar v2 frente al A.C. antiguo.
- Dónde está el panel DNS de `archonconsultancies.com`.

## Comandos útiles
- Todavía no hay proyecto Astro: `npm install`, `npm run dev`, `npm run build` se añaden en Fase 1.
