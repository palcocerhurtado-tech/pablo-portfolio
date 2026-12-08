# Despliegue

Guía técnica del despliegue. Para una versión paso a paso sin tecnicismos, ver [GUIA_PUBLICAR.md](GUIA_PUBLICAR.md).

- **Destino:** `https://pablo.archonconsultancies.com` (español) y `https://pablo.archonconsultancies.com/en/` (inglés).
- **Hosting:** GitHub Pages, en modo **GitHub Actions** (no «Deploy from a branch»).
- **Repositorio nuevo:** `pablo-portfolio`, público, en la cuenta `palcocerhurtado-tech`.
- **Flujo:** cada subida a la rama `main` ejecuta `.github/workflows/deploy.yml`: construye con `withastro/action@v3` (Node 24) y publica con `actions/deploy-pages@v4`.
- **Dominio:** `public/CNAME` contiene `pablo.archonconsultancies.com`. Astro lo copia a la raíz de `dist/`, así que cada publicación mantiene el dominio.

El workflow no se ha ejecutado todavía: no hay remoto, no hay push y no se ha tocado DNS ni la configuración de GitHub. Todo lo siguiente lo ejecuta Pablo.

## 1. Comprobar en local antes de subir

```bash
npm ci
npm run check
npm run build
npm run preview          # en otra terminal: node scripts/qa-fase4.mjs
```

`npm run check` y `npm run build` deben terminar sin errores. Las comprobaciones `qa-fase2`, `qa-fase3` y `qa-fase4` deben dar todo OK con la vista previa en marcha.

## 2. Rama y repositorio

El repositorio local tiene la rama `master`. El flujo publica desde `main`, así que antes del primer `push`:

```bash
git branch -M main
```

Crear en GitHub el repositorio `pablo-portfolio`, **público**, sin README, sin `.gitignore` ni licencia (ya existen en local).

Antes de subir, comprobar que no sale nada privado:

```bash
git ls-files | grep -E "^(cv|referencia|brand/originales)/" || echo "OK: no hay carpetas privadas"
```

Si la salida no es «OK», no subir. `.gitignore` excluye `cv/`, `referencia/`, `brand/originales/`, `PROMPT_CLAUDE_CODE.md`, `PASOS.md`, `capturas/`, `reports/` y `dist/`.

## 3. Subir el código (lo ejecuta Pablo)

```bash
git remote add origin https://github.com/palcocerhurtado-tech/pablo-portfolio.git
git push -u origin main
```

## 4. Activar GitHub Pages con Actions

En el repositorio: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

Después, pestaña **Actions**: el flujo «Desplegar en GitHub Pages» debe quedar en verde. Si falla, el registro del paso que falla dice por qué.

Si el paso de construcción falla por la versión de Node, comprobar `node-version` en `deploy.yml`. Astro 7 necesita Node 22.23 o superior; el workflow fija Node 24, que es la versión con la que se ha probado el proyecto. Si `@v3` de `withastro/action` no acepta esa entrada en tu caso, la alternativa documentada es `withastro/action@v6` (su versión actual usa Node 24 por defecto), que se cambia en una sola línea.

## 5. DNS (lo hace Pablo en el proveedor del dominio)

| Campo | Valor |
|---|---|
| Tipo | `CNAME` |
| Nombre / Host | `pablo` |
| Destino | `palcocerhurtado-tech.github.io` |

Sin `https://` en el destino. La propagación puede tardar desde unos minutos hasta 24 horas.

## 6. Dominio personalizado y HTTPS

En **Settings → Pages → Custom domain** escribir `pablo.archonconsultancies.com` y guardar. Cuando GitHub verifique el DNS, marcar **Enforce HTTPS**.

**Antes de añadir el dominio en el repositorio nuevo**, quitarlo de cualquier repositorio de la cuenta que lo tenga configurado (Settings → Pages → Custom domain). GitHub no permite el mismo dominio en dos repositorios. En la primera publicación lo tenía `portfolio-pablo`, no `palcocerhurtado-tech.github.io`; al quitarlo de allí, la web que servía ese dominio dejó de verse.

## 7. Convivencia con la web antigua

- La web antigua ya no está en `pablo.archonconsultancies.com`. Si el repositorio antiguo sigue publicado en su propia URL, eso no cambia con este despliegue.
- `pablo.archonconsultancies.com` sirve la web nueva en cuanto el dominio queda asignado al repositorio `pablo-portfolio`.
- Retirar la web antigua es una decisión posterior y no forma parte de este despliegue.

## 8. Comprobación posterior

Desde la terminal (no sustituye a abrir la web en una ventana privada):

```bash
curl -sI https://pablo.archonconsultancies.com/ | head -n 1                 # 200
curl -sI https://pablo.archonconsultancies.com/en/ | head -n 1             # 200
curl -s  https://pablo.archonconsultancies.com/robots.txt                  # incluye Sitemap:
curl -sI https://pablo.archonconsultancies.com/sitemap-index.xml | head -n 1  # 200
curl -sI https://pablo.archonconsultancies.com/favicon/site.webmanifest | head -n 1  # 200
```

Después, en una ventana privada:

- `https://pablo.archonconsultancies.com/` en español y `/en/` en inglés.
- Enlace del QR del CV: debe abrir la web.
- Lighthouse móvil sobre la URL pública: `npx lighthouse https://pablo.archonconsultancies.com/ --form-factor=mobile --screenEmulation.mobile --only-categories=performance,accessibility,best-practices,seo` (comprobar también `/en/`). Las cifras medidas en local están en `CAMBIOS.md`.

## 9. Actualizaciones

```bash
git add -A
git commit -m "Describe el cambio"
git push
```

Cada `push` a `main` redespliega. El progreso se sigue en la pestaña **Actions**.

## 10. Volver atrás

Si una publicación sale mal, revertir el commit y subirlo:

```bash
git revert <commit-malo>
git push
```

El flujo vuelve a construir y publicar la versión anterior.

## 11. Límites conocidos

- **Página 404 en inglés:** GitHub Pages solo sirve el `404.html` de la raíz para cualquier ruta que no existe. Esa página está en español. Una ruta inexistente bajo `/en/` también muestra la 404 en español. Solucionarlo exigiría una regla de servidor que GitHub Pages no ofrece; se deja documentado.
- **`hreflang` y sitemap:** apuntan a `/en/`, que existe tras el despliegue. Antes de que el dominio apunte aquí, esas URL devuelven 404 (es el dominio de la web antigua).
- **Cabeceras HTTP:** GitHub Pages fija las cabeceras; el sitio no puede añadir cabeceras propias (por ejemplo de seguridad). Las etiquetas `meta` de la web sí están cubiertas.
- **Sin cookies, sin analítica y sin peticiones a terceros.** Las fuentes y librerías van dentro del build.
