// Preloader: una vez por sesión, saltable, máximo ~1,9 s. Nunca retrasa el contenido:
// el hero ya está en el HTML y el preloader es solo una capa encima.
const SEEN_KEY = 'archon-intro';
const MAX_MS = 1900;

export function initIntro(): void {
  const root = document.documentElement;
  if (!root.classList.contains('intro-running')) return;

  const el = document.querySelector<HTMLElement>('[data-preloader]');
  const skip = document.querySelector<HTMLButtonElement>('[data-intro-skip]');
  let done = false;

  const finish = (): void => {
    if (done) return;
    done = true;
    root.classList.remove('intro-running');
    root.classList.add('intro-done');
    try {
      sessionStorage.setItem(SEEN_KEY, '1');
    } catch {
      // Sin sessionStorage la intro puede repetirse en la siguiente carga. Es aceptable.
    }
    el?.remove();
  };

  skip?.addEventListener('click', finish);
  window.setTimeout(finish, MAX_MS);
}
