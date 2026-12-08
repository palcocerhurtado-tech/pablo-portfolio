// 06 · Contacto: copiar el correo corporativo, preparar un mailto: (sin enviar nada) y la clave de bóveda.
const SEATED = 'is-seated';

/** Comportamiento de formulario y copia. Se monta una sola vez. */
export function initContact(): void {
  const root = document.querySelector<HTMLElement>('[data-contact]');
  if (!root) return;

  const copyBtn = root.querySelector<HTMLButtonElement>('[data-copy]');
  const copyStatus = root.querySelector<HTMLElement>('[data-copy-status]');
  const emailLink = root.querySelector<HTMLElement>('[data-email]');

  copyBtn?.addEventListener('click', async () => {
    const text = copyBtn.dataset.copy ?? '';
    const ok = copyStatus?.dataset.ok ?? 'Correo copiado.';
    const fail = copyStatus?.dataset.fail ?? 'No se pudo copiar. Selecciona el correo y cópialo a mano.';
    try {
      await navigator.clipboard.writeText(text);
      if (copyStatus) copyStatus.textContent = ok;
    } catch {
      // Sin permiso de portapapeles: se selecciona el correo para que el usuario copie a mano.
      if (emailLink) {
        const range = document.createRange();
        range.selectNodeContents(emailLink);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);
      }
      if (copyStatus) copyStatus.textContent = fail;
    }
  });

  const form = root.querySelector<HTMLFormElement>('[data-prepare]');
  const status = root.querySelector<HTMLElement>('[data-prepare-status]');
  const openLink = root.querySelector<HTMLAnchorElement>('[data-open-mail]');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const what = String(data.get('what') ?? '');
    const body = String(data.get('body') ?? '');
    const to = form.action.replace(/^mailto:/, '').split('?')[0];
    const subject = `${form.dataset.subject ?? ''} · ${what}`;
    const href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    if (openLink) {
      openLink.href = href;
      openLink.hidden = false;
    }
    if (status) status.textContent = form.dataset.ready ?? '';
    // Abre el correo del visitante con el mensaje ya escrito. Si no hay programa de correo, queda el enlace de abajo.
    window.location.href = href;
  });
}

/** La clave de bóveda desciende y encaja al llegar a la sección. Devuelve la función que desmonta. */
export function mountVault(animate: boolean): () => void {
  const vault = document.querySelector<HTMLElement>('[data-vault]');
  if (!vault) return () => {};
  if (!animate) {
    vault.classList.add(SEATED);
    return () => {};
  }
  const io = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        vault.classList.add(SEATED);
        io.disconnect();
      }
    },
    { threshold: 0.35 },
  );
  io.observe(vault);
  return () => io.disconnect();
}
