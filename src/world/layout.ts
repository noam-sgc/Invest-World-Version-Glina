import type { EnvId } from '../types';

/** Ordem dos prédios ao redor da praça central. */
/** Versão Glina: cidade enxuta, só com os ambientes da jornada (o resto fica no celular). */
export const RING_ORDER: EnvId[] = ['empresarial', 'digital', 'conectada', 'global', 'biblioteca', 'financeiro'];
export const RING_RADIUS = 27;

/** Posição da porta de cada prédio (x, z). A porta fica virada para a praça. */
export function doorPosition(id: EnvId): [number, number] {
  const i = RING_ORDER.indexOf(id);
  const a = Math.PI + (i / RING_ORDER.length) * Math.PI * 2; // começa ao norte (z negativo)
  return [Math.sin(a) * RING_RADIUS, Math.cos(a) * RING_RADIUS];
}

export const SPAWN: [number, number] = [0, 11];
