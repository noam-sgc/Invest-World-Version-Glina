import type { EnvId } from '../types';
import { streetPlan, type StreetKind, type StreetPlan } from './streetPlan';

/** Ordem dos prédios ao redor da praça central (ou ao longo da rua, nas cidades com rua). */
/** Versão Glina: cidade enxuta, só com os ambientes da jornada (o resto fica no celular). */
export const RING_ORDER: EnvId[] = ['empresarial', 'digital', 'conectada', 'global', 'biblioteca', 'financeiro'];
export const RING_RADIUS = 27;

/** Algumas cidades não têm praça redonda: os prédios ficam numa rua (avenida, cruzamento ou rua em curva). */
let street: StreetPlan | null = null;
export function setStreetLayout(kind: StreetKind | null | undefined) {
  if ((kind ?? null) === (street?.kind ?? null)) return;
  street = kind ? streetPlan(kind) : null;
}
export const currentStreet = () => street;
/** Identifica o desenho atual da cidade (para saber se a posição guardada ainda vale). */
export const layoutKey = () => street?.kind ?? 'praca';

/** Posição da porta de cada prédio (x, z). A porta fica virada para a praça (ou para a rua). */
export function doorPosition(id: EnvId): [number, number] {
  const s = street?.doors[id];
  if (s) return [s.x, s.z];
  const i = RING_ORDER.indexOf(id);
  const a = Math.PI + (i / RING_ORDER.length) * Math.PI * 2; // começa ao norte (z negativo)
  return [Math.sin(a) * RING_RADIUS, Math.cos(a) * RING_RADIUS];
}
/** Para onde a fachada do prédio olha (vetor unitário x, z). */
export function doorFacing(id: EnvId): [number, number] {
  const s = street?.doors[id];
  if (s) return [s.dx, s.dz];
  const [x, z] = doorPosition(id);
  const len = Math.hypot(x, z);
  return [-x / len, -z / len];
}

export const SPAWN: [number, number] = [0, 11];
/** Onde o jogador aparece ao chegar na cidade, e virado para onde. */
export function spawnPoint(): { x: number; z: number; rot: number } {
  return street ? { ...street.spawn } : { x: SPAWN[0], z: SPAWN[1], rot: Math.PI };
}
