// 01 · Trabajo: filtros (con FLIP), galería anclada en escritorio, caso ampliado en <dialog>.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Flip } from 'gsap/Flip';
import { setSmoothPaused, scrollToY } from './scroll';

gsap.registerPlugin(ScrollTrigger, Flip);

let pinState: { st: ScrollTrigger; track: HTMLElement; pin: HTMLElement } | null = null;

const reduced = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Interacciones que no dependen del movimiento: se montan una sola vez. */
export function initWorkInteractions(): void {
  const section = document.querySelector<HTMLElement>('[data-work]');
  if (!section) return;
  initFilters(section);
  initDialogs(section);
}

function initFilters(section: HTMLElement): void {
  const buttons = Array.from(section.querySelectorAll<HTMLButtonElement>('[data-filter]'));
  const items = Array.from(section.querySelectorAll<HTMLElement>('[data-track] > li'));
  const countEl = section.querySelector<HTMLElement>('[data-count]');

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.filter ?? 'all';
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));

      const matches = (li: HTMLElement): boolean => key === 'all' || (li.dataset.filters ?? '').split(' ').includes(key);
      const animate = !reduced() && !document.documentElement.dataset.motion?.includes('paused');

      // El filtrado va primero y no depende de la animación: si Flip falla en algún navegador,
      // las tarjetas y el contador se actualizan igualmente.
      let state: ReturnType<typeof Flip.getState> | null = null;
      if (animate) {
        try {
          state = Flip.getState(items);
        } catch {
          state = null;
        }
      }

      items.forEach((li) => {
        li.hidden = !matches(li);
      });

      if (countEl) {
        const n = items.filter(matches).length;
        countEl.textContent = `${String(n).padStart(2, '0')} ${countEl.dataset.label ?? ''}`.trim();
      }

      try {
        if (state) {
          Flip.from(state, {
            duration: 0.48,
            ease: 'power2.out',
            onEnter: (els) => gsap.fromTo(els, { opacity: 0 }, { opacity: 1, duration: 0.4 }),
            onComplete: () => ScrollTrigger.refresh(),
          });
        } else {
          ScrollTrigger.refresh();
        }
      } catch {
        // Sin animación: las tarjetas ya están filtradas.
      }
    });
  });
}

function initDialogs(section: HTMLElement): void {
  let lastTrigger: HTMLElement | null = null;

  const open = (id: string): void => {
    const dialog = document.getElementById(`case-${id}`);
    if (!(dialog instanceof HTMLDialogElement) || dialog.open) return;
    lastTrigger = section.querySelector<HTMLElement>(`[data-open="${id}"]`);
    document.documentElement.classList.add('dialog-open');
    setSmoothPaused(true);
    dialog.showModal();
  };

  section.querySelectorAll<HTMLButtonElement>('[data-open]').forEach((btn) => {
    btn.addEventListener('click', () => open(btn.dataset.open ?? ''));
  });

  document.querySelectorAll<HTMLDialogElement>('dialog[data-case]').forEach((dialog) => {
    dialog.querySelector<HTMLButtonElement>('[data-close]')?.addEventListener('click', () => dialog.close());
    // Clic en el fondo: el objetivo es el propio <dialog> (el contenido ocupa todo su interior).
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) dialog.close();
    });
    dialog.addEventListener('close', () => {
      document.documentElement.classList.remove('dialog-open');
      setSmoothPaused(false);
      const back = lastTrigger;
      lastTrigger = null;
      back?.focus();
    });
  });
}

/** Galería anclada (escritorio, movimiento activo). Devuelve la función que la desmonta. */
export function mountWorkPin(animate: boolean): () => void {
  const section = document.querySelector<HTMLElement>('[data-work]');
  const pin = section?.querySelector<HTMLElement>('[data-pin]');
  const track = section?.querySelector<HTMLElement>('[data-track]');
  const bar = section?.querySelector<HTMLElement>('[data-progress]');
  const desktop = window.matchMedia('(min-width: 900px)').matches;
  if (!section || !pin || !track || !animate || !desktop) return () => {};

  section.classList.add('is-pinned');
  const distance = (): number => Math.max(0, track.scrollWidth - window.innerWidth);

  const tween = gsap.to(track, {
    x: () => -distance(),
    ease: 'none',
    scrollTrigger: {
      trigger: pin,
      start: 'top top',
      end: () => `+=${distance()}`,
      pin,
      scrub: 0.6,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        if (bar) gsap.set(bar, { scaleX: self.progress });
      },
    },
  });

  const st = tween.scrollTrigger;
  if (st) pinState = { st, track, pin };

  // Con la galería anclada, el foco por teclado debe llevar el scroll a la tarjeta enfocada.
  const onFocusIn = (e: FocusEvent): void => {
    if (!pinState) return;
    const li = (e.target as Element | null)?.closest<HTMLElement>('[data-track] > li');
    if (!li) return;
    const { st: s, pin: p, track: tr } = pinState;
    p.scrollLeft = 0; // el contenedor recortado no debe desplazarse por el foco
    const dist = Math.max(1, tr.scrollWidth - window.innerWidth);
    const center = li.offsetLeft + li.offsetWidth / 2;
    const ratio = Math.min(1, Math.max(0, (center - window.innerWidth / 2) / dist));
    scrollToY(s.start + ratio * (s.end - s.start));
  };
  section.addEventListener('focusin', onFocusIn);

  ScrollTrigger.refresh();

  return () => {
    section.removeEventListener('focusin', onFocusIn);
    pinState = null;
    tween.scrollTrigger?.kill();
    tween.kill();
    gsap.set(track, { clearProps: 'transform' });
    section.classList.remove('is-pinned');
    ScrollTrigger.refresh();
  };
}
