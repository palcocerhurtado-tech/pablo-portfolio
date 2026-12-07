// Estado único del movimiento. El HTML lo fija antes del primer pintado (ver Base.astro).
const KEY = 'archon-motion';
const EVENT = 'archon:motion';

export function motionPaused(): boolean {
  return document.documentElement.dataset.motion === 'paused';
}

export function setMotionPaused(paused: boolean): void {
  document.documentElement.dataset.motion = paused ? 'paused' : 'running';
  try {
    localStorage.setItem(KEY, paused ? 'paused' : 'running');
  } catch {
    // Sin almacenamiento (modo privado estricto): la preferencia solo dura esta página.
  }
  window.dispatchEvent(new CustomEvent<{ paused: boolean }>(EVENT, { detail: { paused } }));
}

export function onMotionChange(cb: (paused: boolean) => void): () => void {
  const handler = (e: Event) => cb((e as CustomEvent<{ paused: boolean }>).detail.paused);
  window.addEventListener(EVENT, handler);
  return () => window.removeEventListener(EVENT, handler);
}
