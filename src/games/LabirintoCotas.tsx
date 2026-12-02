import { useCallback, useEffect, useRef, useState } from 'react';
import Stage3D from '../escape/Stage3D';
import { buildTaxMaze, makeGrid, isWall, type TaxApi } from '../escape/scenes';
import { LumeSays, useArrowKeys } from '../escape/common';
import { GQS, mixed, shuffle, type GQ } from './qbank';
import { earn } from './earn';

/** O mesmo labirinto 3D de antes, agora em primeira pessoa: cada portão tem uma porta por alternativa. */
const GRID = makeGrid([
  '###############',
  'S.............#',
  '#####.#######.#',
  '#############.#',
  '#.............#',
  '#.#############',
  '#.#####.#######',
  '#.............#',
  '#####.#######.#',
  '#######.#####.#',
  '#E............#',
  '###############',
]);
const GATES: [number, number][] = [[13, 2], [7, 4], [1, 5], [13, 8], [7, 10]];
const NEED = 2; // acertos para voltar à rota depois de uma porta errada

export default function LabirintoCotas({ onExit }: { onExit: () => void }) {
  const api = useRef<TaxApi | null>(null);
  const [deck, setDeck] = useState<GQ[]>(() => shuffle(GQS).map(mixed));
  const cursor = useRef(0);
  const nextQ = () => { const q = deck[cursor.current % deck.length]; cursor.current++; return q; };
  const [open, setOpen] = useState<boolean[]>(GATES.map(() => false));
  const [q, setQ] = useState<{ q: GQ; kind: 'gate' | 'detour'; gate: number } | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [lost, setLost] = useState(0); // acertos que faltam para voltar à rota
  const [mistakes, setMistakes] = useState(0);
  const [view, setView] = useState<'top' | 'player'>('player');
  const [say, setSay] = useState('Você está dentro do Labirinto das Cotas, em primeira pessoa! Use ▲ para andar para a frente, ◀ ▶ para virar e ▼ para recuar. Em cada portão há uma porta para cada alternativa: escolha a certa. Errou? Você sai da rota e precisa acertar mais perguntas para voltar. 🚪');
  const [won, setWon] = useState(false);
  const S = useRef({ pos: [0, 1] as [number, number], open: GATES.map(() => false), q: false, trail: [[0, 1]] as [number, number][], lost: 0, hd: [1, 0] as [number, number] });

  // controles em primeira pessoa: ▲ anda para a frente, ◀ ▶ viram o corpo, ▼ dá um passo para trás
  const move = useCallback((ax: number, ay: number) => {
    const st = S.current;
    if (st.q || st.lost > 0) return;
    const [hx, hy] = st.hd;
    if (ax !== 0) {
      st.hd = ax < 0 ? [hy, -hx] : [-hy, hx];
      api.current?.setHeading(st.hd[0], st.hd[1]);
      return;
    }
    const dir = ay < 0 ? 1 : -1; // frente ou trás
    const dx = hx * dir, dy = hy * dir;
    const nx = st.pos[0] + dx, ny = st.pos[1] + dy;
    if (isWall(GRID, nx, ny)) { api.current?.bump(); return; }
    const gi = GATES.findIndex(([x, y]) => x === nx && y === ny);
    if (gi >= 0 && !st.open[gi]) { st.q = true; setQ({ q: nextQ(), kind: 'gate', gate: gi }); setPicked(null); setSay(`Portão ${gi + 1}! Há uma porta para cada alternativa. Qual é a certa?`); return; }
    st.pos = [nx, ny]; st.trail.push([nx, ny]);
    api.current?.setPlayer(nx, ny);
    api.current?.setHeading(hx, hy); // andar para trás não vira a câmera
    if (GRID.rows[ny][nx] === 'E') {
      setSay('Você saiu do Labirinto das Cotas! 🎉'); st.q = true;
      earn(Math.max(50, 250 - mistakes * 40), 'Labirinto das Cotas concluído!');
      setTimeout(() => setWon(true), 900);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mistakes]);
  useArrowKeys(move, !won);
  useEffect(() => { api.current?.setView(view); }, [view]);

  const answer = (k: number) => {
    if (!q || picked !== null) return;
    setPicked(k);
    const ok = k === q.q.answer;
    if (ok) setSay(`Porta certa! ${q.q.why}`);
    else { api.current?.bump(); setMistakes((m) => m + 1); setSay(`Porta errada! ${q.q.why}`); }
  };
  const proceed = () => {
    if (!q || picked === null) return;
    const ok = picked === q.q.answer;
    const st = S.current;
    if (q.kind === 'gate') {
      if (ok) { st.open = st.open.map((v, i) => (i === q.gate ? true : v)); setOpen(st.open); api.current?.openGate(q.gate); st.q = false; setQ(null); setSay('O portão se abriu! Siga em frente. 🚪'); }
      else {
        // caminho errado: volta alguns passos e só retoma a rota depois de acertar mais perguntas
        for (let i = 0; i < 3 && st.trail.length > 1; i++) st.trail.pop();
        const back = st.trail[st.trail.length - 1]; st.pos = back; api.current?.setPlayer(back[0], back[1]);
        st.lost = NEED; setLost(NEED);
        setQ({ q: nextQ(), kind: 'detour', gate: q.gate }); setPicked(null);
        setSay(`Caminho errado! Você se perdeu: acerte ${NEED} perguntas para voltar à rota.`);
      }
    } else if (ok) {
      st.lost = Math.max(0, st.lost - 1); setLost(st.lost);
      if (st.lost > 0) { setQ({ q: nextQ(), kind: 'detour', gate: q.gate }); setPicked(null); setSay(`Certo! Falta ${st.lost} para voltar à rota.`); }
      else { st.q = false; setQ(null); setSay('Você voltou à rota certa! Volte ao portão e tente de novo. 🧭'); }
    } else { st.lost = Math.min(NEED + 2, st.lost + 1); setLost(st.lost); setQ({ q: nextQ(), kind: 'detour', gate: q.gate }); setPicked(null); setSay(`Esse caminho te afastou mais. Faltam ${st.lost} acertos.`); }
  };
  const again = () => { setDeck(shuffle(GQS).map(mixed)); cursor.current = 0; S.current = { pos: [0, 1], open: GATES.map(() => false), q: false, trail: [[0, 1]], lost: 0, hd: [1, 0] }; setOpen(GATES.map(() => false)); setQ(null); setLost(0); setMistakes(0); setWon(false); api.current?.setPlayer(0, 1); api.current?.setHeading(1, 0); api.current?.setView(view); };

  if (won) {
    return (
      <div className="panel col" style={{ alignItems: 'center', maxWidth: 520, margin: '20px auto' }}>
        <div style={{ fontSize: 44 }}>🏆</div>
        <h2>Você saiu do Labirinto das Cotas!</h2>
        <p>Portas erradas: {mistakes}</p>
        <button className="btn yellow" onClick={again}>↻ Jogar de novo</button>
        <button className="btn ghost" onClick={onExit}>← Voltar aos jogos</button>
      </div>
    );
  }
  return (
    <div className="escape-root">
      <div className="escape-phase">
        <Stage3D<TaxApi> label="Labirinto das Cotas em 3D" build={(c) => buildTaxMaze(c, GRID, GATES)} onReady={(a) => { api.current = a; a.setPlayer(0, 1); a.setView('player'); }} />
        <div className="escape-panel">
          <div className="escape-top"><button className="btn xs ghost" onClick={onExit}>← Sair</button><span className="chip yellow">Portões {open.filter(Boolean).length}/{GATES.length}</span><span className="chip red">Erros {mistakes}</span>{lost > 0 && <span className="chip">⚠️ Fora da rota</span>}</div>
          <div className="row" style={{ gap: 6 }}>
            <button className={`btn xs ${view === 'player' ? 'yellow' : 'light'}`} onClick={() => setView('player')} aria-pressed={view === 'player'}>👁️ Primeira pessoa</button>
            <button className={`btn xs ${view === 'top' ? 'yellow' : 'light'}`} onClick={() => setView('top')} aria-pressed={view === 'top'}>🗺️ Mapa do alto</button>
          </div>
          <LumeSays text={say} />
          {q ? (
            <>
              <h3 className="escape-ask">{q.kind === 'detour' ? '🧭 Para voltar à rota: ' : ''}{q.q.q}</h3>
              <div className="escape-opts">
                {q.q.options.map((o, k) => (
                  <button key={o} className={`escape-opt ${picked !== null ? (k === q.q.answer ? 'ok' : k === picked ? 'bad' : 'dim') : ''}`} onClick={() => answer(k)} disabled={picked !== null}><span>🚪 Porta {k + 1}: {o}</span></button>
                ))}
              </div>
              {picked !== null && <button className="btn green" onClick={proceed}>{q.kind === 'gate' ? (picked === q.q.answer ? 'Abrir portão ▶' : 'Seguir pelo caminho errado ↩') : 'Continuar ▶'}</button>}
            </>
          ) : (
            <div className="dpad" role="group" aria-label="Direções em primeira pessoa">
              <button className="dpad-btn u" aria-label="Andar para a frente" onPointerDown={(e) => { e.preventDefault(); move(0, -1); }}>▲</button>
              <button className="dpad-btn l" aria-label="Virar à esquerda" onPointerDown={(e) => { e.preventDefault(); move(-1, 0); }}>◀</button>
              <button className="dpad-btn r" aria-label="Virar à direita" onPointerDown={(e) => { e.preventDefault(); move(1, 0); }}>▶</button>
              <button className="dpad-btn d" aria-label="Recuar um passo" onPointerDown={(e) => { e.preventDefault(); move(0, 1); }}>▼</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
