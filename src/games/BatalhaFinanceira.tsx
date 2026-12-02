import { useEffect, useMemo, useState } from 'react';
import { earn } from './earn';
import { shuffle } from './qbank';

interface Treasure { id: string; icon: string; name: string; q: string; opts: string[]; ans: number; why: string }
const TREASURES: Treasure[] = [
  { id: 'blockchain', icon: '⛓️', name: 'BLOCKCHAIN', q: 'O que é blockchain?', opts: ['Registro digital compartilhado.', 'Banco tradicional.', 'Cartão de crédito.'], ans: 0, why: 'Blockchain é um registro digital compartilhado, organizado em blocos conectados.' },
  { id: 'corretora', icon: '🏦', name: 'CORRETORA', q: 'Qual é a função de uma corretora?', opts: ['Fabricar dinheiro.', 'Intermediar investimentos.', 'Criar impostos.'], ans: 1, why: 'A corretora liga você ao mercado: é por ela que se compra e se vende.' },
  { id: 'carteira', icon: '👛', name: 'CARTEIRA', q: 'Para que serve uma carteira digital?', opts: ['Gerenciar chaves digitais.', 'Emitir ações.', 'Calcular impostos.'], ans: 0, why: 'A carteira digital guarda e gerencia as chaves que dão acesso aos seus ativos.' },
  { id: 'custodia', icon: '🔐', name: 'CUSTÓDIA', q: 'O que significa custódia?', opts: ['Comprar moedas.', 'Vender ações.', 'Guardar e administrar ativos.'], ans: 2, why: 'Custódia é guardar e administrar ativos para o investidor, com segurança.' },
  { id: 'impostos', icon: '💰', name: 'IMPOSTOS', q: 'Segundo a tabela do material, qual IOF aparece no envio de dinheiro para investir?', opts: ['0,38%.', '15%.', '30%.'], ans: 0, why: 'Na tabela do material, o IOF no envio de dinheiro para investir é de 0,38%. É uma referência didática, não uma regra universal ou necessariamente atual.' },
];
const COLS = ['A', 'B', 'C', 'D', 'E'];
const N = 25;
const newGame = () => ({ spots: shuffle([...Array(N).keys()]).slice(0, 5), order: shuffle(TREASURES.map((_, i) => i)) });

/** Batalha Financeira · Retro Invest: batalha naval 5x5 em que os navios são tesouros financeiros. */
export default function BatalhaFinanceira(_p: { onExit?: () => void } = {}) {
  const [g, setG] = useState(newGame);
  const [tried, setTried] = useState<Record<number, 'water' | 'found' | 'wrong'>>({});
  const [asking, setAsking] = useState<{ cell: number; t: Treasure } | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [won, setWon] = useState(false);
  const [msg, setMsg] = useState('Escolha uma casa do oceano para procurar tesouros!');
  const [fx, setFx] = useState<{ cell: number; kind: 'hit' | 'miss' } | null>(null);
  const found = Object.values(tried).filter((v) => v === 'found').length;
  const treasureAt = useMemo(() => { const m: Record<number, Treasure> = {}; g.spots.forEach((c, i) => { m[c] = TREASURES[g.order[i]]; }); return m; }, [g]);

  useEffect(() => { if (found === 5 && !won) { setWon(true); earn(200, 'Batalha Financeira vencida!'); } }, [found, won]);

  const shoot = (cell: number) => {
    if (tried[cell] || asking || won) return;
    const t = treasureAt[cell];
    if (!t) { setTried((s) => ({ ...s, [cell]: 'water' })); setFx({ cell, kind: 'miss' }); setMsg('💧 Água! Nada por aqui. Tente outra casa.'); return; }
    setFx({ cell, kind: 'hit' }); setMsg(`✨ Tesouro encontrado: ${t.icon} ${t.name}! Responda para conquistá-lo.`);
    setAsking({ cell, t }); setPicked(null);
  };
  const answer = (k: number) => {
    if (!asking || picked !== null) return;
    setPicked(k);
    if (k === asking.t.ans) { setScore((s) => s + 100); setMsg(`🏅 Acertou! +100 pontos. ${asking.t.why}`); }
    else setMsg(`❌ Quase! O correto era: ${asking.t.opts[asking.t.ans]} ${asking.t.why}`);
  };
  const next = () => { if (!asking) return; setTried((s) => ({ ...s, [asking.cell]: 'found' })); setAsking(null); setPicked(null); };
  const reset = () => { setG(newGame()); setTried({}); setAsking(null); setPicked(null); setScore(0); setWon(false); setFx(null); setMsg('Novo oceano! Escolha uma casa para procurar tesouros.'); };

  return (
    <div className="bf col" style={{ gap: 8 }}>
      <div className="bf-title">⚓ BATALHA FINANCEIRA · RETRO INVEST</div>
      <div className="bf-hud">
        <span>PLACAR <b>{score}</b></span><span>TESOUROS <b>{found}/5</b></span><span>RESTAM <b>{5 - found}</b></span>
      </div>
      <div className="bf-board" role="grid" aria-label="Oceano 5 por 5">
        <div className="bf-corner" />
        {COLS.map((c) => <div key={c} className="bf-axis">{c}</div>)}
        {[0, 1, 2, 3, 4].map((r) => (
          <div key={r} style={{ display: 'contents' }}>
            <div className="bf-axis">{r + 1}</div>
            {COLS.map((c, ci) => {
              const cell = r * 5 + ci; const st = tried[cell]; const t = treasureAt[cell];
              return (
                <button key={c} className={`bf-cell ${st ?? ''} ${fx?.cell === cell ? `fx-${fx.kind}` : ''}`} onClick={() => shoot(cell)} disabled={!!st || !!asking || won} aria-label={`Casa ${c}${r + 1}${st === 'water' ? ', água' : st === 'found' ? ', tesouro' : ''}`}>
                  {st === 'water' ? '💧' : st === 'found' ? t.icon : asking?.cell === cell ? t.icon : '🌊'}
                </button>
              );
            })}
          </div>
        ))}
      </div>
      <div className="bf-msg" aria-live="polite">{msg}</div>
      {asking && (
        <div className="bf-q col" style={{ gap: 6 }}>
          <b>{asking.t.icon} {asking.t.name}</b>
          <div>{asking.t.q}</div>
          {asking.t.opts.map((o, k) => (
            <button key={o} className={`btn sm light ${picked !== null ? (k === asking.t.ans ? 'green' : k === picked ? 'red' : 'ghost') : ''}`} disabled={picked !== null} onClick={() => answer(k)}>{'ABC'[k]}) {o}</button>
          ))}
          {picked !== null && <button className="btn yellow" onClick={next}>Continuar ➜</button>}
        </div>
      )}
      {won && (
        <div className="bf-win col" style={{ alignItems: 'center', gap: 6 }}>
          <div style={{ fontSize: 40 }}>🏆</div>
          <b>VOCÊ VENCEU!</b>
          <div>Você conquistou todos os tesouros financeiros!</div>
          <div>Pontuação final: <b>{score}</b></div>
          <button className="btn yellow" onClick={reset}>Jogar novamente</button>
        </div>
      )}
      {!won && <button className="btn sm ghost" onClick={reset}>🔄 Reiniciar partida</button>}
      <small className="muted">Os percentuais de impostos são referências do material didático, não regras universais ou necessariamente atuais.</small>
    </div>
  );
}
