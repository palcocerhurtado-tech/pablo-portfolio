// 02 · Universo Archon: texto activo según la identidad centrada, telón al entrar (escritorio) y paralaje de imagen.
const clamp = (n: number, min: number, max: number): number => Math.min(max, Math.max(min, n));

/** Devuelve la función que desmonta lo animado. El cambio de texto activo funciona siempre. */
export function mountUniverse(animate: boolean): () => void {
  const root = document.querySelector<HTMLElement>('[data-universe]');
  if (!root) return () => {};

  const copies = Array.from(root.querySelectorAll<HTMLElement>('[data-copy]'));
  const figures = Array.from(root.querySelectorAll<HTMLElement>('[data-figure]'));
  const cleanups: Array<() => void> = [];

  // Texto activo: la identidad cuya imagen está en el centro de la pantalla.
  const activate = (index: string): void => {
    copies.forEach((c) => {
      if (c.dataset.copy === index) c.setAttribute('data-active', 'true');
      else c.removeAttribute('data-active');
    });
  };
  const cross = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) activate((entry.target as HTMLElement).dataset.figure ?? '0');
      }
    },
    { rootMargin: '-45% 0px -45% 0px' },
  );
  figures.forEach((f) => cross.observe(f));
  cleanups.push(() => cross.disconnect());

  if (animate) {
    if (window.matchMedia('(min-width: 900px)').matches && !root.classList.contains('is-open')) {
      // El telón (arco) se levanta una vez, al entrar la sección.
      const onEnd = (e: AnimationEvent): void => {
        if (e.animationName === 'curtain') root.classList.add('is-open');
      };
      const curtain = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            root.classList.add('is-curtain');
            curtain.disconnect();
          }
        },
        { threshold: 0.2 },
      );
      curtain.observe(root);
      root.addEventListener('animationend', onEnd);
      cleanups.push(() => {
        curtain.disconnect();
        root.removeEventListener('animationend', onEnd);
      });
    }

    // Paralaje suave de la imagen (±4 %) según su posición en la pantalla.
    let ticking = false;
    const update = (): void => {
      ticking = false;
      const vh = window.innerHeight;
      for (const f of figures) {
        const r = f.getBoundingClientRect();
        const img = f.querySelector<HTMLElement>('[data-parallax]');
        if (!img || r.bottom < 0 || r.top > vh) continue;
        const p = clamp((r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2), -1, 1);
        img.style.transform = `translate3d(0, ${(-p * 4).toFixed(2)}%, 0)`;
      }
    };
    const onScroll = (): void => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    update();
    cleanups.push(() => {
      window.removeEventListener('scroll', onScroll);
      root.querySelectorAll<HTMLElement>('[data-parallax]').forEach((img) => {
        img.style.transform = '';
      });
    });
  }

  return () => {
    cleanups.forEach((fn) => fn());
    root.classList.remove('is-curtain');
  };
}
