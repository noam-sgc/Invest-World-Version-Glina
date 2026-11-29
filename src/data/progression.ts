import type { EnvId } from '../types';
import { ENV_MAP } from './lessons';

/**
 * Progressão da jornada completa: uma coisa desbloqueia a outra.
 * Cada lugar pede um nível mínimo E a visita ao lugar anterior da trilha.
 * Os níveis acima de 5 continuam liberando espaços novos (Centro Global, Economia Conectada e lotes).
 */
export const UNLOCKS: Record<EnvId, { level: number; after?: EnvId }> = {
  cidade: { level: 1 },
  biblioteca: { level: 1 },
  banco: { level: 1, after: 'cidade' },
  financeiro: { level: 2, after: 'banco' },
  empresarial: { level: 3, after: 'financeiro' },
  digital: { level: 4, after: 'empresarial' },
  cambio: { level: 5, after: 'digital' },
  global: { level: 6, after: 'cambio' },
  conectada: { level: 7, after: 'global' },
};

/** Espaços extras liberados por nível (além dos prédios). */
export const LEVEL_SPACES: { level: number; icon: string; name: string; desc: string }[] = [
  { level: 6, icon: '🌍', name: 'Centro Global', desc: 'investir no exterior e conhecer bolsas de outros países' },
  { level: 7, icon: '📡', name: 'Economia Global Conectada', desc: 'cenários e notícias do mundo em tempo real' },
  { level: 8, icon: '🏗️', name: 'Lotes das Travessas', desc: 'comprar terrenos e construir a sede da sua empresa' },
  { level: 9, icon: '🏘️', name: 'Lotes da Rua Nova', desc: 'terrenos mais valorizados, perto da praça' },
];

export const lotLevel = (street: string) => (street.startsWith('Travessa') ? 8 : 9);

export function envUnlocked(env: EnvId, level: number, visited: string[]) {
  const r = UNLOCKS[env] ?? { level: ENV_MAP[env]?.unlockLevel ?? 1 };
  return level >= r.level && (!r.after || visited.includes(r.after));
}

/** Texto curto do cadeado: o que falta para liberar. */
export function lockText(env: EnvId, level: number, visited: string[]) {
  const r = UNLOCKS[env];
  if (!r) return `Nível ${ENV_MAP[env]?.unlockLevel ?? 1}`;
  const parts: string[] = [];
  if (level < r.level) parts.push(`Nível ${r.level}`);
  if (r.after && !visited.includes(r.after)) parts.push(`visite ${ENV_MAP[r.after].name}`);
  return parts.join(' + ');
}
