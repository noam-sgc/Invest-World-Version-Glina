import { LEAN } from '../edition';
import { earn } from '../games/earn';
import { Suspense, lazy, useEffect, useState } from 'react';
import { useNet } from '../net/multiplayer';
import { useGame } from '../store/game';
import { useUI } from '../store/ui';
import { Stars } from './common';
import { fmt } from './common';
import { stopSpeaking } from '../components/Common';

const ExchangeGame = lazy(() => import('./ExchangeGame'));
const TaxMazeGame = lazy(() => import('./TaxMazeGame'));
const CrashGame = lazy(() => import('./CrashGame'));
const PacGame = lazy(() => import('./PacGame'));

export const ESCAPE_PHASES: Record<string, { key: string; n: number; title: string; sub: string; icon: string; Game: typeof ExchangeGame }> = {
  escape1: { key: 'cambio', n: 1, title: 'O Monstro do Câmbio', sub: 'Dólar comercial, IOF e spread', icon: '👾', Game: ExchangeGame },
  escape2: { key: 'impostos', n: 2, title: 'O Labirinto dos Impostos', sub: 'Declaração anual e dividendos no exterior', icon: '🧭', Game: TaxMazeGame },
  escape3: { key: 'crash', n: 3, title: 'A Torre da Grande Crise', sub: 'Mãos de Diamante contra o pânico', icon: '💎', Game: CrashGame },
  escape4: { key: 'pacman', n: 4, title: 'O Pac-Man dos Impostos', sub: 'Colete investimentos, responda e fuja dos impostos', icon: '🟡', Game: PacGame },
};

/** Uma fase do Escape Room de Wall Street (aberta ao entrar no prédio correspondente da rua). */
export default function EscapeRoom({ place }: { place: string }) {
  const def = ESCAPE_PHASES[place];
  const [run, setRun] = useState(0);
  const [result, setResult] = useState<{ stars: number; summary: string; xp: number; local: number } | null>(null);
  const best = useGame((s) => s.escape?.[def?.key ?? '']);
  // avisa os amigos que você está nesta fase (presença; o minijogo é individual)
  useEffect(() => {
    const send = () => useNet.getState().sendState({ x: 0, z: 0, rot: 0, moving: false, env: `escape:${place}` });
    send();
    const id = setInterval(send, 4000);
    return () => clearInterval(id);
  }, [place]);
  const close = () => { stopSpeaking(); useUI.getState().enterBuilding(null); };
  if (!def) return null;
  const Game = def.Game;
  const finish = (stars: number, score: number, summary: string) => {
    stopSpeaking();
    const r = useGame.getState().completeEscape(def.key, stars, score);
    if (LEAN) earn(30 + stars * 40, `Fase ${def.n} concluída`);
    setResult({ stars, summary, xp: r.xp, local: r.local });
  };
  return (
    <div className="escape-root" role="region" aria-label={`Escape Room de Wall Street · Fase ${def.n}: ${def.title}`}>
      <header className="escape-head">
        <span aria-hidden="true">{def.icon}</span>
        <div className="grow"><b>Escape Room de Wall Street · Fase {def.n}</b><div className="tiny">{def.title} — {def.sub}</div></div>
        {best && <span className="chip yellow" title="Seu melhor resultado"><Stars n={best.stars} /></span>}
      </header>
      <Suspense fallback={<div className="escape-loading">Carregando a fase…</div>}>
        {!result && <Game key={run} onFinish={finish} onExit={close} />}
      </Suspense>
      {result && (
        <div className="escape-result" role="dialog" aria-modal="true" aria-label="Resultado da fase">
          <div className="escape-result-card">
            <div className="escape-result-ico" aria-hidden="true">{result.stars >= 3 ? '🏆' : '🎉'}</div>
            <h2>Fase {def.n} concluída!</h2>
            <div className="escape-result-stars"><Stars n={result.stars} /></div>
            <p>{result.summary}</p>
            {(result.xp > 0 || result.local > 0) ? (
              <p className="chip green">+{result.xp} XP{result.local > 0 ? ` · +${fmt(result.local)} na carteira` : ''}</p>
            ) : <p className="tiny muted">Para ganhar prêmio de novo, supere suas estrelas anteriores.</p>}
            <div className="row" style={{ justifyContent: 'center', gap: 8 }}>
              <button className="btn yellow" onClick={() => { setResult(null); setRun((x) => x + 1); }}>↻ Jogar de novo</button>
              <button className="btn green" onClick={close}>🚪 Voltar para a rua</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
