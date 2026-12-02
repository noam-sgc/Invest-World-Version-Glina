import { LEAN } from '../edition';
import { nextMission } from '../data/missions';
import { INTERIORS } from '../interiors/data';
import type { GameState } from '../store/game';
import type { EnvId, PlaceId } from '../types';
import { QUEST, questStep } from './quest';

/** Estabelecimento (e ponto dentro dele) onde a próxima tarefa acontece: o farol vai direto até ele. */
export interface GuideTarget {
  place: PlaceId;
  station: string | null;
  title: string;
  /** tarefa de uma missão da jornada curta (abre o painel da etapa) */
  quest: boolean;
}

/** Cidade do Dinheiro é um bairro: cada tarefa aponta para o estabelecimento certo, não só para o arco. */
const MISSION_TARGET: Record<string, { place: PlaceId; station?: string }> = {
  'visit-cidade': { place: 'banco', station: 'guiche' },
  budget: { place: 'banco', station: 'orcamento' },
  goal: { place: 'banco', station: 'metas' },
  'lesson-a1': { place: 'banco', station: 'aula1' },
  'visit-banco': { place: 'banco', station: 'guiche' },
  'fixed-income': { place: 'banco', station: 'tesouro' },
  'lesson-a2': { place: 'banco', station: 'aula' },
  'first-stock': { place: 'financeiro', station: 'pregao' },
  diversify: { place: 'financeiro', station: 'carteiras' },
  'escape-cambio': { place: 'escape1' },
  'escape-impostos': { place: 'escape2' },
  'escape-crash': { place: 'escape3' },
  'escape-pacman': { place: 'escape4' },
  'create-company': { place: 'empresarial', station: 'escritorio' },
  'profit-day': { place: 'empresarial', station: 'escritorio' },
  tokenize: { place: 'empresarial', station: 'cotas' },
  'buy-cota': { place: 'empresarial', station: 'cotas' },
  ledger: { place: 'digital', station: 'blocos' },
  security: { place: 'digital', station: 'seguranca' },
  convert: { place: 'cambio', station: 'guiche' },
  'intl-asset': { place: 'global', station: 'terminal' },
  'intl-mission': { place: 'global', station: 'missao' },
  scenario: { place: 'conectada', station: 'cenario' },
};

export function currentTarget(s: GameState, unlocked: (env: EnvId) => boolean): GuideTarget | null {
  if (s.mode === 'compacta' && !s.journey.done) {
    const st = questStep(s.journey.step);
    if (st.id === 'wall') {
      const pend = ((LEAN ? ['cambio', 'crash', 'pacman'] : ['cambio', 'impostos', 'crash', 'pacman']) as readonly string[]).findIndex((k) => !s.escape?.[k]);
      return { place: (`escape${(pend < 0 ? 0 : pend) + 1}`) as PlaceId, station: null, title: st.title, quest: true };
    }
    return st.place ? { place: st.place, station: st.station, title: st.title, quest: true } : null;
  }
  const m = nextMission(s, unlocked);
  if (!m) return null;
  const t = MISSION_TARGET[m.id];
  const place = (t?.place ?? (m.env === 'cidade' ? 'banco' : (m.env as PlaceId))) as PlaceId;
  const station = t?.station && INTERIORS[place]?.stations.some((x) => x.id === t.station) ? t.station : null;
  return { place, station, title: m.title, quest: false };
}

export const QUEST_TOTAL = QUEST.length;
