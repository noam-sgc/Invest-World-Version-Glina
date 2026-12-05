/**
 * Novo Invest Games: cada vez começa do zero (teste inicial, perfil de investidor,
 * dinheiro, missões…). A partida anterior continua guardada em "Continuar".
 */
import { useGame } from './game';
import { useSaves } from './saves';
import { useLearn } from './learn';
import { INICIAL_KEY } from '../games/TesteInicial';

export function startFreshGames(): void {
  // guarda a jornada anterior (se houver) e solta o slot ativo
  useSaves.getState().startNewSlot();
  useGame.getState().freshStart();
  useLearn.setState({ miss: {}, hit: {} });
  try { localStorage.removeItem(INICIAL_KEY); } catch { /* ignora */ }
}
