import { RING_ORDER } from '../world/layout';
import { ENV_MAP, PLACE_MAP } from '../data/lessons';
import type { EnvId } from '../types';
import { LEAN } from '../edition';
import type { GameState } from '../store/game';

/** Parte 1 (aprendizado prático) → portal → Parte 2 (Wall Street Scape). */
export interface PartItem { id: string; icon: string; label: string; done: boolean; group: 'predio' | 'celular' }

type S = Pick<GameState, 'visited' | 'appsOpened' | 'cotaHoldings' | 'transactions' | 'positions' | 'ledger' | 'scenarioDecisions' | 'journey'> & { part2Unlocked?: boolean };

export function part1Items(s: S): PartItem[] {
  const buildings: PartItem[] = (RING_ORDER.filter((e) => e !== 'cidade') as EnvId[]).map((e) => ({
    id: 'v-' + e,
    icon: ENV_MAP[e]?.icon ?? '🏢',
    label: `Explorar: ${PLACE_MAP[e as keyof typeof PLACE_MAP]?.name ?? ENV_MAP[e]?.name ?? e}`,
    done: s.visited.includes(e),
    group: 'predio',
  }));
  const phone: PartItem[] = LEAN ? [] : [
    { id: 'p-cotas', icon: '🧩', label: 'Cotas: comprar uma cota no celular', done: s.cotaHoldings.length > 0, group: 'celular' },
    { id: 'p-carteira', icon: '👛', label: 'Carteira: abrir e conferir o patrimônio', done: s.appsOpened.includes('carteira'), group: 'celular' },
    { id: 'p-cambio', icon: '💱', label: 'Mercado internacional de câmbio: converter uma moeda', done: s.transactions.some((t) => t.category === 'cambio'), group: 'celular' },
    { id: 'p-token', icon: '🪙', label: 'Cotas tokenizadas: abrir o app de cotas internacionais', done: s.appsOpened.includes('cotasint') || s.appsOpened.includes('cotas'), group: 'celular' },
    { id: 'p-acoes', icon: '📈', label: 'Ações: comprar uma ação', done: Object.keys(s.positions).length > 0, group: 'celular' },
    { id: 'p-registro', icon: '🔗', label: 'Registro: gerar um registro de operação', done: s.ledger.length > 1 || !!s.journey.tamperTried, group: 'celular' },
  ];
  // a tarefa de decidir em um cenário de risco foi retirada da versão Glina
  if (!LEAN) phone.push({ id: 'p-risco', icon: '⚠️', label: 'Risco: decidir em um cenário de risco', done: s.scenarioDecisions.length > 0, group: 'celular' });
  return [...buildings, ...phone];
}

export function part1Progress(s: S) {
  const items = part1Items(s);
  const done = items.filter((i) => i.done).length;
  return { items, done, total: items.length, complete: done === items.length };
}

export const part2Open = (s: S) => !!s.part2Unlocked;
