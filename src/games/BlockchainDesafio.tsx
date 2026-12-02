import { useEffect, useRef, useState } from 'react';
import { GQS, mixed, type GQ } from './qbank';
import { earn } from './earn';

const W = 520, H = 260, SC = 1.5; // mundo 520x260, desenhado em 780x390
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
type Sprite = string[];
const spr = (c: CanvasRenderingContext2D, rows: Sprite, pal: Record<string, string>, x: number, y: number, px: number) => {
  rows.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== ' ') { c.fillStyle = pal[ch]; c.fillRect(Math.round(x + i * px), Math.round(y + j * px), px, px); } }));
};
const HERO: Sprite = [' HHHHH ', 'HSSSSSH', 'SESSESS', ' SWWWS ', 'RRRRRRR', 'RRRRRRR', ' BBBBB ', ' B   B '];
const HERO2: Sprite = [' HHHHH ', 'HSSSSSH', 'SESSESS', ' SWWWS ', 'RRRRRRR', 'RRRRRRR', ' BBBBB ', '  B B  '];
const HPAL = { H: '#7a3b1e', S: '#f2c9a0', E: '#1b1b1b', W: '#ffffff', R: '#e53935', B: '#1e40af' };
const COIN: Sprite = ['  YY  ', ' YOOY ', 'YOWOOY', 'YOOOOY', ' YOOY ', '  YY  '];
const CPAL = { Y: '#d97706', O: '#fbbf24', W: '#fff7c2' };
const HEART: Sprite = [' RR RR ', 'RWRRRRR', 'RRRRRRR', ' RRRRR ', '  RRR  ', '   R   '];
const HRPAL = { R: '#ef233c', W: '#ffffff' };
const CHEST: Sprite = ['GGGGGGGGG', 'GWWWWWWWG', 'GDDDYDDDG', 'GWWWWWWWG', 'GWWWWWWWG', 'GGGGGGGGG'];
const CHPAL = { G: '#6b7280', W: '#cbd5e1', D: '#475569', Y: '#e5e7eb' };
const CLOUDS = [[40, 18, 1], [250, 30, 0.8], [430, 14, 1.1]];

function draw(c: CanvasRenderingContext2D, s: { x: number; y: number; coins: [number, number][]; done: string[] }, now: number) {
  c.setTransform(SC, 0, 0, SC, 0, 0);
  c.imageSmoothingEnabled = false;
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#003a8c'); g.addColorStop(0.55, '#0f8fd0'); g.addColorStop(1, '#38a9e0');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  // colinas em zigue-zague
  c.fillStyle = '#0a76bd';
  for (let x = 0; x < W; x += 16) { c.fillRect(x, 96 + ((x / 16) % 2) * 6, 16, 150); c.fillRect(x + 4, 90 + ((x / 16) % 2) * 6, 8, 6); }
  c.fillStyle = '#1a93d2'; for (let x = 8; x < W; x += 24) c.fillRect(x, 150, 12, 90);
  // nuvens
  for (const [cx, cy, k] of CLOUDS) { const dx = (now / 90 * k) % (W + 80) - 40; const x = (cx + dx) % (W + 60) - 30; c.fillStyle = '#f1f5f9'; c.fillRect(x, cy + 8, 60 * k, 8); c.fillRect(x + 10, cy, 24 * k, 8); c.fillRect(x + 30, cy + 3, 22 * k, 6); c.fillStyle = '#cbd5e1'; c.fillRect(x, cy + 14, 60 * k, 2); }
  // árvores de fundo
  for (const tx of [22, 395]) { c.fillStyle = '#7a4a24'; c.fillRect(tx + 10, 196, 8, 44); c.fillStyle = '#16a34a'; c.fillRect(tx, 168, 28, 32); c.fillRect(tx + 4, 160, 20, 8); c.fillStyle = '#0f7a3a'; c.fillRect(tx + 16, 176, 12, 24); }
  // baú decorativo
  spr(c, CHEST, CHPAL, 238, 224, 2);
  // plataformas: grama, terra
  for (const p of PLATFORMS) {
    const ground = p.y >= 240;
    const depth = ground ? H - p.y - 9 : 14;
    c.fillStyle = '#00c070'; c.fillRect(p.x, p.y, p.w, 6);
    c.fillStyle = '#0b6e45'; c.fillRect(p.x, p.y + 6, p.w, 3); for (let x = p.x; x < p.x + p.w; x += 8) c.fillRect(x, p.y + 9, 4, 2);
    c.fillStyle = '#a0592e'; c.fillRect(p.x, p.y + 9, p.w, depth);
    c.fillStyle = '#7c431f'; for (let x = p.x + 3; x < p.x + p.w; x += 14) for (let y = p.y + 12; y < p.y + 9 + depth; y += 8) c.fillRect(x + ((y / 8) % 2) * 5, y, 3, 2);
  }
  // pergaminhos (portas): cada um é um certificado de um conceito
  for (const d of DOORS) {
    const ok = s.done.includes(d.id); const x = d.x - 1, y = d.y - 30;
    c.fillStyle = '#111'; c.fillRect(x - 1, y - 1, 24, 32);
    c.fillStyle = ok ? '#9ca3af' : '#d9d6b8'; c.fillRect(x, y + 4, 22, 22);
    c.fillStyle = ok ? '#cbd5e1' : '#efeedd'; c.fillRect(x - 1, y, 24, 5); c.fillRect(x - 1, y + 25, 24, 5);
    c.fillStyle = '#444'; for (let k = 0; k < 4; k++) c.fillRect(x + 3, y + 8 + k * 4, 11 - (k % 2) * 3, 1);
    c.fillStyle = ok ? '#16a34a' : '#dc2626'; c.fillRect(x + 13, y + 13, 7, 7); c.fillStyle = ok ? '#bbf7d0' : '#fecaca'; c.fillRect(x + 14, y + 14, 2, 2);
    c.fillStyle = d.color; c.fillRect(x - 1, y - 7, 24, 5);
    c.fillStyle = '#0b1220'; c.font = 'bold 5px monospace'; c.fillText(({ Blockchain: 'BLOCOS', Corretora: 'CORRETORA', Carteira: 'CARTEIRA', Custódia: 'CUSTÓDIA' } as Record<string, string>)[d.id], x - 1, y - 3);
  }
  // moedas
  const bob = Math.sin(now / 200);
  for (const [cx, cy] of s.coins) spr(c, COIN, CPAL, cx - 6, cy - 6 + bob * 1.5, 2);
  // herói
  spr(c, Math.floor(now / 160) % 2 ? HERO : HERO2, HPAL, s.x, s.y, 2);
  c.fillStyle = '#e5e7eb'; c.fillRect(s.x + 15, s.y + 9, 7, 2); c.fillStyle = '#facc15'; c.fillRect(s.x + 13, s.y + 8, 2, 4);
  // HUD: coração (portas) e moeda (moedas)
  spr(c, HEART, HRPAL, 8, 6, 2);
  c.fillStyle = '#1f2937'; c.fillRect(26, 9, 70, 8); c.fillStyle = '#ef233c'; c.fillRect(26, 9, 70 * (s.done.length / 4), 8); c.fillStyle = '#fff'; c.fillRect(26, 9, 70 * (s.done.length / 4), 2);
  spr(c, COIN, CPAL, 110, 6, 2);
  c.fillStyle = '#1f2937'; c.fillRect(128, 9, 70, 8); c.fillStyle = '#f59e0b'; c.fillRect(128, 9, Math.min(70, 70 * ((5 - s.coins.length) / 5)), 8);
  c.setTransform(1, 0, 0, 1, 0, 0);
}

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
      if (c) { draw(c, s, performance.now()); }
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
      <canvas ref={cv} width={W * SC} height={H * SC} className="arcade-cv" aria-label="Jogo de plataforma 8 bits" />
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
