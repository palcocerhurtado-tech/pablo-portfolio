// Revelado de bloques al entrar en pantalla (una sola vez). Sin movimiento, el CSS deja todo visible.

/** Devuelve la función que desmonta el observador. */
export function mountReveal(animate: boolean): () => void {
  const els = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
  if (!animate || els.length === 0) return () => {};

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      }
    },
    { rootMargin: '0px 0px -10% 0px', threshold: 0.12 },
  );
  els.forEach((el) => io.observe(el));

  return () => io.disconnect();
}
