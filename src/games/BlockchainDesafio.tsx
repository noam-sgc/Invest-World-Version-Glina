import { useEffect, useRef, useState } from 'react';
import { GQS, mixed, type GQ } from './qbank';
import { earn } from './earn';

const W = 520, H = 260;
const DOORS = [
  { id: 'Blockchain', x: 60, y: 200, color: '#22d3ee' },
  { id: 'Corretora', x: 190, y: 140, color: '#facc15' },
  { id: 'Carteira', x: 330, y: 80, color: '#f472b6' },
  { id: 'Custódia', x: 450, y: 200, color: '#4ade80' },
];
const PLATFORMS = [{ x: 0, y: 240, w: W }, { x: 150, y: 180, w: 120 }, { x: 290, y: 120, w: 120 }];
const TEXTS: Record<string, string> = {
  Blockchain: 'Blockchain é um grande livro de registros digital, público e seguro: blocos ligados em corrente.',
  Corretora: 'A corretora liga você ao mercado: é por ela que se compra e se vende.',
  Carteira: 'A carteira reúne todos os seus ativos para você acompanhar.',
  Custódia: 'Custódia é a guarda dos seus ativos por uma instituição autorizada.',
};

/** Blockchain – O Desafio: plataforma 8 bits com quatro portas, cada uma ensina um conceito. */
export default function BlockchainDesafio() {
  const cv = useRef<HTMLCanvasElement>(null);
  const keys = useRef({ l: false, r: false, j: false });
  const [started, setStarted] = useState(false);
  const [doneDoors, setDone] = useState<string[]>([]);
  const [coins, setCoins] = useState(0);
  const [asking, setAsking] = useState<{ door: string; q: GQ } | null>(null);
  const [sel, setSel] = useState<number | null>(null);
  const st = useRef({ x: 20, y: 200, vy: 0, ground: true, coins: [[170, 160], [310, 100], [400, 220], [100, 220], [230, 220]] as [number, number][], paused: false, done: [] as string[] });
  st.current.paused = !!asking; st.current.done = doneDoors;

  useEffect(() => {
    if (!started) return;
    const kd = (e: KeyboardEvent) => { if (e.key === 'ArrowLeft' || e.key === 'a') keys.current.l = true; if (e.key === 'ArrowRight' || e.key === 'd') keys.current.r = true; if (e.key === 'ArrowUp' || e.key === ' ' || e.key === 'w') { keys.current.j = true; e.preventDefault(); } };
    const ku = (e: KeyboardEvent) => { if (e.key === 'ArrowLeft' || e.key === 'a') keys.current.l = false; if (e.key === 'ArrowRight' || e.key === 'd') keys.current.r = false; if (e.key === 'ArrowUp' || e.key === ' ' || e.key === 'w') keys.current.j = false; };
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
    let raf = 0;
    const loop = () => {
      const s = st.current; const c = cv.current?.getContext('2d');
      if (c && !s.paused) {
        if (keys.current.l) s.x -= 2.6; if (keys.current.r) s.x += 2.6;
        s.x = Math.max(0, Math.min(W - 14, s.x));
        if (keys.current.j && s.ground) { s.vy = -7.2; s.ground = false; }
        s.vy += 0.4; s.y += s.vy; s.ground = false;
        for (const p of PLATFORMS) if (s.vy >= 0 && s.x + 14 > p.x && s.x < p.x + p.w && s.y + 16 >= p.y && s.y + 16 - s.vy <= p.y + 2) { s.y = p.y - 16; s.vy = 0; s.ground = true; }
        s.coins = s.coins.filter(([cx, cy]) => { const hit = Math.abs(cx - s.x - 7) < 12 && Math.abs(cy - s.y - 8) < 14; if (hit) { setCoins((v) => v + 1); earn(10, 'Moeda coletada'); } return !hit; });
        for (const d of DOORS) if (!s.done.includes(d.id) && Math.abs(d.x + 10 - s.x - 7) < 14 && Math.abs(d.y - s.y - 16) < 8) {
          keys.current = { l: false, r: false, j: false };
          setAsking({ door: d.id, q: mixed(GQS.find((q) => q.topic === d.id) ?? GQS[0]) }); setSel(null);
        }
      }
      if (c) {
        c.fillStyle = '#0b0b2a'; c.fillRect(0, 0, W, H);
        c.fillStyle = '#1e1b4b'; for (let i = 0; i < 20; i++) c.fillRect((i * 97) % W, (i * 53) % 110, 2, 2);
        c.fillStyle = '#7c3aed'; for (const p of PLATFORMS) c.fillRect(p.x, p.y, p.w, 8);
        for (const d of DOORS) { c.fillStyle = s.done.includes(d.id) ? '#334155' : d.color; c.fillRect(d.x, d.y - 28, 20, 28); c.fillStyle = '#000'; c.font = '8px monospace'; c.fillText(d.id.slice(0, 5).toUpperCase(), d.x - 4, d.y - 32); }
        c.fillStyle = '#facc15'; for (const [cx, cy] of s.coins) { c.fillRect(cx - 4, cy - 4, 8, 8); }
        c.fillStyle = '#f87171'; c.fillRect(s.x, s.y, 14, 16); c.fillStyle = '#fff'; c.fillRect(s.x + 8, s.y + 3, 3, 3);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); };
  }, [started]);

  const answer = (k: number) => {
    if (!asking || sel !== null) return;
    setSel(k);
    if (k === asking.q.answer) { setDone((d) => [...d, asking.door]); earn(50, `Porta ${asking.door} aberta`); }
  };
  const close = () => { if (sel !== null && sel !== asking?.q.answer) { st.current.x = Math.max(0, st.current.x - 40); } setAsking(null); };
  const hold = (k: 'l' | 'r' | 'j', v: boolean) => { keys.current[k] = v; };

  if (!started) {
    return (
      <div className="arcade col" style={{ alignItems: 'center', gap: 8 }}>
        <div className="arcade-cab" aria-hidden="true">🕹️</div>
        <b className="arcade-title">BLOCKCHAIN – O DESAFIO</b>
        <small>Recolha moedas e abra as 4 portas: BLOCKCHAIN · CORRETORA · CARTEIRA · CUSTÓDIA</small>
        <button className="btn yellow" onClick={() => setStarted(true)}>▶ Toque na máquina para jogar</button>
      </div>
    );
  }
  return (
    <div className="arcade col" style={{ gap: 6, alignItems: 'center' }}>
      <div className="arcade-title">PORTAS {doneDoors.length}/4 · MOEDAS {coins}</div>
      <canvas ref={cv} width={W} height={H} className="arcade-cv" aria-label="Jogo de plataforma 8 bits" />
      <div className="row" style={{ gap: 6 }}>
        <button className="btn sm ghost" onPointerDown={() => hold('l', true)} onPointerUp={() => hold('l', false)} onPointerLeave={() => hold('l', false)} aria-label="Esquerda">◀</button>
        <button className="btn sm ghost" onPointerDown={() => hold('j', true)} onPointerUp={() => hold('j', false)} aria-label="Pular">⤴ Pular</button>
        <button className="btn sm ghost" onPointerDown={() => hold('r', true)} onPointerUp={() => hold('r', false)} onPointerLeave={() => hold('r', false)} aria-label="Direita">▶</button>
      </div>
      <small>Setas para andar · seta para cima ou espaço para pular</small>
      {doneDoors.length === 4 && <div className="notice dark">🏆 Você abriu as 4 portas e aprendeu os conceitos!</div>}
      {asking && (
        <div className="card-light col" style={{ gap: 6, width: '100%' }}>
          <b>🚪 {asking.door}</b>
          <div className="small">{TEXTS[asking.door]}</div>
          <div>{asking.q.q}</div>
          {asking.q.options.map((o, k) => <button key={o} className={`btn sm light ${sel !== null ? (k === asking.q.answer ? 'green' : k === sel ? 'red' : 'ghost') : ''}`} disabled={sel !== null} onClick={() => answer(k)}>{o}</button>)}
          {sel !== null && <button className="btn yellow" onClick={close}>{sel === asking.q.answer ? 'Entrar pela porta ➜' : 'Tentar de novo'}</button>}
        </div>
      )}
    </div>
  );
}
