import { useGame } from '../store/game';
import { useUI } from '../store/ui';

/** Ganha dinheiro para investir depois e avisa na tela. */
export function earn(n: number, why: string) {
  if (n <= 0) return;
  useGame.getState().earnGame(n);
  useUI.getState().toast({ icon: '💰', title: `+${n} para investir`, body: why, kind: 'success' });
}
