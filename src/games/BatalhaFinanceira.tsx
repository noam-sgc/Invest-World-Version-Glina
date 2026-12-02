import { earn } from './earn';
import { useEffect, useMemo, useState } from 'react';
import { GQS, mixed, shuffle, type GQ } from './qbank';

const N = 6;
const TREASURES = 5;
const cells = Array.from({ length: N * N }, (_, i) => i);
const coord = (i: number) => `${'ABCDEF'[i % N]}${Math.floor(i / N) + 1}`;

type Mark = 'hit' | 'water' | 'lost';

/** Tabuleiro do Investidor: batalha naval financeira contra o bot. Tesouros = casas de pergunta com pontuação. */
export default function BatalhaFinanceira({ onExit }: { onExit?: () => void }) {
  const [phase, setPhase] = useState<'place' | 'play' | 'end'>('place');
  const [paidBn, setPaidBn] = useState(false);
  const [mine, setMine] = useState<number[]>([]); // onde estão os meus tesouros (o bot procura)
  const [bot, setBot] = useState<number[]>([]); // tesouros do bot (eu procuro)
  const [myMarks, setMyMarks] = useState<Record<number, Mark>>({}); // marcas no tabuleiro do bot
  const [botMarks, setBotMarks] = useState<Record<number, Mark>>({});
  const [score, setScore] = useState({ me: 0, bot: 0 });
  const [turn, setTurn] = useState<'me' | 'bot'>('me');
  const [q, setQ] = useState<{ cell: number; q: GQ } | null>(null);
  const [sel, setSel] = useState<number | null>(null);
  useEffect(() => { if (phase === 'end' && !paidBn) { setPaidBn(true); earn(score.me > score.bot ? 200 : 80, score.me > score.bot ? 'Batalha vencida!' : 'Batalha concluída'); } }, [phase, paidBn, score]);
  const [msg, setMsg] = useState(`Escolha ${TREASURES} casas para esconder os seus tesouros.`);
  const deck = useMemo(() => shuffle(GQS).map(mixed), [phase === 'place']);
  const [qi, setQi] = useState(0);
  const nextQ = () => { const x = deck[qi % deck.length]; setQi((v) => v + 1); return x; };

  const togglePlace = (c: number) => {
    setMine((m) => (m.includes(c) ? m.filter((x) => x !== c) : m.length < TREASURES ? [...m, c] : m));
  };
  const start = () => {
    setBot(shuffle(cells).slice(0, TREASURES));
    setPhase('play'); setTurn('me'); setMsg('Sua vez: toque em uma casa do tabuleiro do bot.');
  };
  const reset = () => { setPhase('place'); setMine([]); setBot([]); setMyMarks({}); setBotMarks({}); setScore({ me: 0, bot: 0 }); setQ(null); setSel(null); setTurn('me'); setMsg(`Escolha ${TREASURES} casas para esconder os seus tesouros.`); };

  const finishCheck = (mm: Record<number, Mark>, bm: Record<number, Mark>) => {
    const meDone = bot.every((c) => mm[c]); const botDone = mine.every((c) => bm[c]);
    if (meDone || botDone) { setPhase('end'); return true; }
    return false;
  };
  const shoot = (c: number) => {
    if (phase !== 'play' || turn !== 'me' || q || myMarks[c]) return;
    if (bot.includes(c)) { setQ({ cell: c, q: nextQ() }); setSel(null); setMsg(`💎 Tesouro em ${coord(c)}! Responda para conquistar.`); }
    else {
      const mm = { ...myMarks, [c]: 'water' as Mark }; setMyMarks(mm); setMsg(`🌊 Água em ${coord(c)}. Vez do bot.`); setTurn('bot'); setTimeout(() => botPlay(mm), 700);
    }
  };
  const answer = (k: number) => {
    if (!q || sel !== null) return;
    setSel(k);
    const ok = k === q.q.answer;
    const mm = { ...myMarks, [q.cell]: (ok ? 'hit' : 'lost') as Mark };
    setMyMarks(mm);
    if (ok) setScore((s) => ({ ...s, me: s.me + 100 }));
    setMsg(`${ok ? 'ACERTOU! +100 pontos. ' : 'ERROU, +0 pontos. '}${q.q.why}`);
  };
  const continueAfter = () => {
    setQ(null); setSel(null);
    if (finishCheck(myMarks, botMarks)) return;
    setTurn('bot'); setTimeout(() => botPlay(myMarks), 600);
  };
  const botPlay = (mm: Record<number, Mark>) => {
    const free = cells.filter((c) => !botMarks[c]);
    if (!free.length) { setPhase('end'); return; }
    const c = free[Math.floor(Math.random() * free.length)];
    const hit = mine.includes(c);
    const ok = hit && Math.random() < 0.6;
    const bm = { ...botMarks, [c]: (hit ? (ok ? 'hit' : 'lost') : 'water') as Mark };
    setBotMarks(bm);
    if (ok) setScore((s) => ({ ...s, bot: s.bot + 100 }));
    setMsg(hit ? `O bot atacou ${coord(c)}: ${ok ? 'conquistou seu tesouro (+100 para ele).' : 'achou, mas errou a pergunta.'} Sua vez!` : `O bot atacou ${coord(c)}: água. Sua vez!`);
    if (!finishCheck(mm, bm)) setTurn('me');
  };

  const Board = ({ marks, hidden, onClick, show }: { marks: Record<number, Mark>; hidden?: number[]; onClick?: (c: number) => void; show?: boolean }) => (
    <div className="bn-grid" role="grid">
      {cells.map((c) => {
        const m = marks[c];
        const mark = m === 'hit' ? '💎' : m === 'lost' ? '✖' : m === 'water' ? '🌊' : show && hidden?.includes(c) ? '🔹' : '';
        return <button key={c} className={`bn-cell ${m ?? ''} ${show && hidden?.includes(c) ? 'mine' : ''}`} onClick={() => onClick?.(c)} aria-label={coord(c)}>{mark || <small>{coord(c)}</small>}</button>;
      })}
    </div>
  );

  return (
    <div className="panel col" style={{ maxWidth: 720, margin: '10px auto', gap: 8 }}>
      <div className="row" style={{ alignItems: 'center' }}>
        <h2 style={{ margin: 0, fontSize: 18 }} className="grow">⚓ Batalha Financeira</h2>
        {onExit && <button className="btn xs ghost" onClick={onExit}>← Sair</button>}
      </div>
      <div className="row" style={{ gap: 8 }}>
        <span className="chip green">Você: {score.me} pts</span><span className="chip red">Bot: {score.bot} pts</span>
        <button className="btn xs ghost" onClick={reset}>↻ Reiniciar partida</button>
      </div>
      <div className="notice dark small" role="status">{msg}</div>
      {phase === 'place' && (
        <>
          <Board marks={{}} hidden={mine} show onClick={togglePlace} />
          <button className="btn yellow" disabled={mine.length !== TREASURES} onClick={start}>Conquistar tesouro! ({mine.length}/{TREASURES})</button>
        </>
      )}
      {phase !== 'place' && (
        <div className="row wrap" style={{ gap: 12, justifyContent: 'center' }}>
          <div><div className="tiny bold">Tabuleiro do bot (ataque aqui)</div><Board marks={myMarks} onClick={shoot} /></div>
          <div><div className="tiny bold">Seu tabuleiro</div><Board marks={botMarks} hidden={mine} show /></div>
        </div>
      )}
      {q && (
        <div className="card-light col" style={{ gap: 6 }}>
          <b>{q.q.topic.toUpperCase()}</b>
          <div>{q.q.q}</div>
          {q.q.options.map((o, k) => <button key={o} className={`btn sm light ${sel !== null ? (k === q.q.answer ? 'green' : k === sel ? 'red' : 'ghost') : ''}`} disabled={sel !== null} onClick={() => answer(k)}>{String.fromCharCode(65 + k)}. {o}</button>)}
          {sel !== null && <button className="btn yellow" onClick={continueAfter}>Continuar</button>}
        </div>
      )}
      {phase === 'end' && (
        <div className="card-light col" style={{ alignItems: 'center' }}>
          <h3>{score.me > score.bot ? '🏆 Você venceu!' : score.me === score.bot ? '🤝 Empate!' : '🤖 O bot venceu'}</h3>
          <div>{score.me} × {score.bot} pontos</div>
          <button className="btn yellow" onClick={reset}>Jogar de novo</button>
        </div>
      )}
    </div>
  );
}
