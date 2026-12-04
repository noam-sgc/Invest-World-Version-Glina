/** Ciclo de dia e noite da cidade: 2 minutos de dia e 2 minutos de noite, com uns segundos de entardecer/amanhecer. */
export const DAY_SECS = 120;
export const NIGHT_SECS = 120;
const FADE = 10;
const t0 = Date.now();
const smooth = (x: number) => { const k = Math.max(0, Math.min(1, x)); return k * k * (3 - 2 * k); };

/** 0 = dia pleno, 1 = noite plena. Começa sempre de dia quando o jogo abre. */
export function nightAmount(now = Date.now()): number {
  const forced = (globalThis as { __iwNight?: number }).__iwNight; // só para testes automatizados
  if (typeof forced === 'number') return forced;
  const P = DAY_SECS + NIGHT_SECS;
  const h = FADE / 2;
  const el = (now - t0) / 1000;
  const t = el % P;
  if (t < h) return el < P ? 0 : 1 - smooth((t + h) / FADE);
  if (t < DAY_SECS - h) return 0;
  if (t < DAY_SECS + h) return smooth((t - (DAY_SECS - h)) / FADE);
  if (t < P - h) return 1;
  return 1 - smooth((t - (P - h)) / FADE);
}

export const isNight = () => nightAmount() > 0.5;
