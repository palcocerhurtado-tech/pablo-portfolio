# Cómo publicar tu portfolio, paso a paso (versión para no técnicos)

Esta guía explica cómo pasar la web de tu ordenador a internet, en `https://pablo.archonconsultancies.com`. Todavía **no hay nada que publicar**: primero se construye la web (Fases 1 a 4). Esta guía se usa en la Fase 5.

---

## Antes de empezar: cuatro palabras

- **Repositorio (repo):** una carpeta guardada en GitHub. Es como un Google Drive para código.
- **Subir (push):** enviar tus cambios de tu ordenador a GitHub.
- **GitHub Pages:** el servicio gratuito de GitHub que convierte ese repositorio en una web pública.
- **DNS:** la agenda de internet de tu dominio. Dice «`pablo.archonconsultancies.com` va a GitHub». Lo cambias en el panel donde compraste `archonconsultancies.com`.

---

## Lo que NO debes hacer

1. **No subas la carpeta entera.** Dentro hay tu CV, documentos internos y carpetas de trabajo. El repositorio es **público**: cualquiera puede verlo. La Fase 1 crea un fichero `.gitignore` que excluye esas carpetas. Si tienes dudas, pregunta antes de subir nada.
2. **No elijas «Deploy from a branch»** (desplegar desde una rama). Eso sirve para la web antigua, no para esta. La nueva se publica con **GitHub Actions** (un robot de GitHub que construye la web).
3. **No borres el repositorio antiguo** `palcocerhurtado-tech.github.io`. Es tu web actual y sigue funcionando.

---

## Lo que necesitas tener a mano

- Tu cuenta de GitHub (`palcocerhurtado-tech`).
- Acceso al panel donde registraste `archonconsultancies.com` (para el DNS).
- Node y Git ya están instalados en tu Mac.

---

## Paso 1 · Probar la web en tu Mac

Abre Terminal, entra en la carpeta del proyecto y pega estos comandos uno a uno:

```bash
cd ~/Desktop/Personal/archon-portfolio
npm install
npm run build
npm run preview
```

Después abre en el navegador `http://localhost:4321` y mira la web. Pulsa `Ctrl + C` en Terminal para parar. Si algo no se ve bien, díselo a Claude Code con una captura.

---

## Paso 2 · Crear el repositorio en GitHub

1. Entra en `github.com` con tu cuenta.
2. Pulsa el botón **+** (arriba a la derecha) → **New repository**.
3. Nombre: `pablo-portfolio`.
4. Marca **Public** (público). GitHub Pages gratis solo funciona con repositorios públicos.
5. **No** marques «Add a README» ni nada más.
6. Pulsa **Create repository**.

---

## Paso 3 · Subir el código

Estos comandos se ejecutan **una sola vez**, desde la carpeta del proyecto. Solo tienen que ver con el código del sitio, porque `.gitignore` deja fuera lo privado.

```bash
cd ~/Desktop/Personal/archon-portfolio
git remote add origin https://github.com/palcocerhurtado-tech/pablo-portfolio.git
git branch -M main
git push -u origin main
```

Si te pide iniciar sesión, la forma más fácil es instalar **GitHub Desktop** (la app oficial, con botones) o ejecutar `gh auth login` en Terminal.

**Antes del `git push`, comprueba que no sube nada privado.** Ejecuta:

```bash
git ls-files | grep -E "^(cv|referencia|brand/originales)/" || echo "OK: no hay carpetas privadas"
```

Si aparece algo distinto de «OK», no subas: pregúntale a Claude Code.

---

## Paso 4 · Activar GitHub Pages con el robot

1. En el repositorio `pablo-portfolio`, ve a **Settings** (pestaña superior).
2. En el menú izquierdo, **Pages**.
3. En **Build and deployment → Source**, elige **GitHub Actions**.
4. Ve a la pestaña **Actions**. Verás un proceso en marcha. Espera a que sea verde ✅. Si es rojo ❌, pincha y copia el error para Claude Code.

---

## Paso 5 · Apuntar el dominio (DNS)

Entra en el panel donde registraste `archonconsultancies.com` (por ejemplo, el proveedor del dominio o su gestor DNS) y crea un registro nuevo con estos valores exactos:

| Campo | Valor |
|---|---|
| Tipo | `CNAME` |
| Nombre / Host | `pablo` |
| Valor / Destino | `palcocerhurtado-tech.github.io` |
| TTL | el que venga por defecto |

**Importante:** en el destino no se escribe `https://`.

Si no sabes dónde está ese panel, dime quién es tu proveedor de dominio y lo localizamos juntos.

---

## Paso 6 · Decirle a GitHub cuál es tu dominio

1. En **Settings → Pages → Custom domain**, escribe `pablo.archonconsultancies.com` y pulsa **Save**.
2. Puede tardar entre unos minutos y 24 horas en comprobar el DNS. Si pasa un rato y sale error, vuelve a mirar el paso 5.
3. Cuando aparezca el mensaje de verificación, marca **Enforce HTTPS** (fuerza la conexión segura). Puede que GitHub tarde un rato en dejarte marcarlo.

El fichero `public/CNAME` del proyecto ya contiene el dominio, así que cada publicación lo mantiene.

---

## Paso 7 · Comprobar que funciona

Abre en tu navegador, en una ventana privada:

- `https://pablo.archonconsultancies.com` → versión en español.
- `https://pablo.archonconsultancies.com/en/` → versión en inglés.
- Escanea el **QR de tu CV** con el móvil. Debe llevarte a la web.

---

## Cada vez que cambies algo después

```bash
cd ~/Desktop/Personal/archon-portfolio
git add -A
git commit -m "Describe el cambio en pocas palabras"
git push
```

En 1 a 2 minutos la web nueva está publicada. Puedes seguir el proceso en la pestaña **Actions**.

---

## ¿Y la web antigua?

- `palcocerhurtado-tech.github.io` sigue igual, con la web antigua.
- `pablo.archonconsultancies.com` apunta a la web nueva.
- No hace falta tocar nada de la antigua. Si algún día quieres retirarla, eso se decide después.

---

## Errores típicos

| Lo que ves | Qué hacer |
|---|---|
| «DNS check unsuccessful» o similar | Espera una hora. Revisa el paso 5: tipo `CNAME`, nombre `pablo`, sin `https://`. |
| Página 404 | Mira que la pestaña **Actions** esté en verde. Si está en rojo, copia el error para Claude Code. |
| El dominio «no se guarda» | Ocurre si falta `public/CNAME`. Ya está previsto en el proyecto. |
| No puedes marcar Enforce HTTPS | Espera a que el DNS esté verificado. Puede tardar hasta 24 horas. |
| Pages no aparece en Settings | Tu repositorio tiene que ser **Public**. |

---

## Lo que yo (Claude Code) no puedo hacer

- Subir nada a GitHub (`git push`). Lo haces tú.
- Crear repositorios, tocar Settings de GitHub ni el DNS de tu dominio.
- Ver si la web publicada funciona. La comprobación es tuya, con el paso 7.

---

## Privacidad

- Todo lo que está en un repositorio público es visible para cualquiera. Por eso no se suben el CV, documentos internos ni carpetas de trabajo.
- El teléfono y los correos que aparecen en la web ya son públicos (están en tu web y en tu CV). Esa parte es decisión tuya y está anotada en `CAMBIOS.md`.
