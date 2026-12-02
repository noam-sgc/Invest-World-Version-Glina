import { useEffect, useRef, useState } from 'react';
import { earn } from './earn';
import { shuffle } from './qbank';

const W = 520, H = 260, SC = 1.5; // mundo 520x260, desenhado em 780x390
type Plat = { x: number; y: number; w: number };
type Item = { id: string; x: number; y: number; label: string; icon: string; ok?: boolean };
interface Level {
  key: string; icon: string; name: string; sky: [string, string, string]; city: boolean;
  teach: string[]; mission: string;
  plats: Plat[]; coins: [number, number][]; spikes: number[]; items: Item[];
  kind: 'blocos' | 'porta' | 'escolha';
  q: { q: string; opts: string[]; ans: number; why: string };
}
const G = 240; // chão
const LEVELS: Level[] = [
  { key: 'blockchain', icon: '⛓️', name: 'FASE 1 · BLOCKCHAIN', sky: ['#003a8c', '#0f8fd0', '#38a9e0'], city: false,
    teach: ['Blockchain significa "corrente de blocos": um grande livro de registros digital, público e seguro.', 'Cada bloco guarda informações e aponta para o bloco anterior, como elos de uma corrente.', 'Os registros são compartilhados: muitos computadores guardam a mesma cópia, então é muito difícil mudar algo escondido.'],
    mission: 'Colete os 3 blocos digitais e organize-os na ordem certa. Cuidado com os espinhos!',
    plats: [{ x: 0, y: G, w: W }, { x: 120, y: 195, w: 80 }, { x: 250, y: 160, w: 90 }, { x: 390, y: 195, w: 90 }],
    coins: [[150, 170], [190, 170], [280, 135], [320, 135], [420, 170], [60, 215], [350, 215]], spikes: [70, 340],
    items: [{ id: 'b1', x: 150, y: 181, label: 'BLOCO', icon: '🧱' }, { id: 'b2', x: 290, y: 146, label: 'BLOCO', icon: '🧱' }, { id: 'b3', x: 430, y: 181, label: 'BLOCO', icon: '🧱' }],
    kind: 'blocos', q: { q: 'Em um blockchain, os blocos são…', opts: ['Ligados em sequência, formando uma corrente.', 'Apagados todos os dias.', 'Guardados em um único computador secreto.'], ans: 0, why: 'Cada bloco aponta para o anterior e a cópia é compartilhada por muitos computadores.' } },
  { key: 'corretora', icon: '🏦', name: 'FASE 2 · CORRETORA', sky: ['#4c1d95', '#c2410c', '#fbbf24'], city: true,
    teach: ['A corretora é a intermediária dos investimentos: ela liga você ao mercado.', 'Quando você faz uma ordem de compra ou de venda, a corretora leva o pedido até a bolsa e executa a operação.', 'Por isso é por ela que se compram e se vendem ações e outros ativos.'],
    mission: 'Chegue até a porta da CORRETORA, no fim da cidade, pulando os espinhos.',
    plats: [{ x: 0, y: G, w: W }, { x: 100, y: 200, w: 70 }, { x: 210, y: 165, w: 70 }, { x: 320, y: 200, w: 70 }],
    coins: [[130, 175], [240, 140], [350, 175], [60, 215], [440, 215], [280, 215]], spikes: [185, 300, 395],
    items: [{ id: 'porta', x: 480, y: 214, label: 'CORRETORA', icon: '🏦' }],
    kind: 'porta', q: { q: 'Qual é a função de uma corretora?', opts: ['Fabricar dinheiro.', 'Intermediar investimentos: levar suas ordens de compra e venda ao mercado.', 'Criar impostos.'], ans: 1, why: 'A corretora é a ponte entre você e o mercado.' } },
  { key: 'carteira', icon: '👛', name: 'FASE 3 · CARTEIRA', sky: ['#14532d', '#16a34a', '#86efac'], city: false,
    teach: ['A carteira digital guarda as suas chaves digitais, que dão acesso aos seus ativos.', 'A chave pública é como o número da sua conta: pode ser compartilhada. A chave privada é a senha: só você deve conhecer.', 'Com a carteira você acessa, confere e gerencia os seus ativos digitais.'],
    mission: 'Três objetos esperam por você. Encontre a CARTEIRA DIGITAL certa (a que tem a chave 🔑).',
    plats: [{ x: 0, y: G, w: W }, { x: 60, y: 195, w: 80 }, { x: 200, y: 150, w: 80 }, { x: 340, y: 195, w: 80 }],
    coins: [[90, 170], [230, 125], [370, 170], [170, 215], [300, 215], [460, 215]], spikes: [150, 290],
    items: [{ id: 'w1', x: 100, y: 181, label: 'SACOLA', icon: '🛍️' }, { id: 'w2', x: 240, y: 136, label: 'CARTEIRA', icon: '👛', ok: true }, { id: 'w3', x: 380, y: 181, label: 'CARTÃO', icon: '💳' }],
    kind: 'escolha', q: { q: 'A chave privada da sua carteira digital deve ser…', opts: ['Divulgada nas redes sociais.', 'Guardada em segredo, só com você.', 'Enviada para qualquer pessoa.'], ans: 1, why: 'Quem tem a chave privada controla os ativos: guarde-a em segredo.' } },
  { key: 'custodia', icon: '🔐', name: 'FASE 4 · CUSTÓDIA', sky: ['#0b1020', '#1e1b4b', '#4338ca'], city: true,
    teach: ['Custódia é a guarda e a administração dos seus ativos por uma instituição autorizada.', 'Ela funciona como um cofre: protege os ativos e registra quem é o dono de cada um.', 'Proteger os ativos digitais é essencial para evitar perdas, golpes e acessos indevidos.'],
    mission: 'Suba o caminho secreto até o topo e encontre o COFRE DA CUSTÓDIA. Os outros são armadilhas!',
    plats: [{ x: 0, y: G, w: W }, { x: 80, y: 195, w: 70 }, { x: 190, y: 150, w: 70 }, { x: 300, y: 105, w: 70 }, { x: 420, y: 150, w: 70 }],
    coins: [[110, 170], [220, 125], [330, 80], [450, 125], [40, 215], [350, 215]], spikes: [250, 380],
    items: [{ id: 'v1', x: 115, y: 181, label: 'COFRINHO', icon: '🐷' }, { id: 'v2', x: 335, y: 91, label: 'COFRE', icon: '🔐', ok: true }, { id: 'v3', x: 455, y: 136, label: 'CAIXA', icon: '📦' }],
    kind: 'escolha', q: { q: 'Por que a custódia é importante?', opts: ['Porque protege e administra os ativos com segurança.', 'Porque aumenta os impostos.', 'Porque apaga o histórico de compras.'], ans: 0, why: 'A custódia guarda os ativos com segurança e registra quem é o dono.' } },
];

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

interface RunState { x: number; y: number; vy: number; ground: boolean; coins: [number, number][]; got: string[]; paused: boolean; hurt: number }
const fresh = (lv: Level): RunState => ({ x: 14, y: 200, vy: 0, ground: false, coins: lv.coins.map((c) => [...c] as [number, number]), got: [], paused: false, hurt: 0 });

function draw(c: CanvasRenderingContext2D, lv: Level, s: RunState, now: number, done: number, total: number) {
  c.setTransform(SC, 0, 0, SC, 0, 0);
  c.imageSmoothingEnabled = false;
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, lv.sky[0]); g.addColorStop(0.55, lv.sky[1]); g.addColorStop(1, lv.sky[2]);
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  if (lv.city) { c.fillStyle = 'rgba(0,0,0,.35)'; for (let x = 0; x < W; x += 40) { const h = 60 + ((x * 7) % 70); c.fillRect(x, G - h, 34, h); c.fillStyle = '#fde047'; for (let k = 0; k < 6; k++) c.fillRect(x + 6 + (k % 2) * 14, G - h + 8 + Math.floor(k / 2) * 14, 5, 5); c.fillStyle = 'rgba(0,0,0,.35)'; } }
  else { c.fillStyle = 'rgba(0,60,120,.45)'; for (let x = 0; x < W; x += 16) c.fillRect(x, 120 + ((x / 16) % 2) * 6, 16, 130); }
  for (const [cx, cy, k] of [[40, 18, 1], [250, 30, 0.8], [430, 14, 1.1]]) { const x = ((cx + now / 90 * k) % (W + 60)) - 30; c.fillStyle = 'rgba(241,245,249,.9)'; c.fillRect(x, cy + 8, 60 * k, 8); c.fillRect(x + 10, cy, 24 * k, 8); }
  for (const p of lv.plats) {
    const ground = p.y >= G; const depth = ground ? H - p.y - 9 : 14;
    c.fillStyle = '#00c070'; c.fillRect(p.x, p.y, p.w, 6);
    c.fillStyle = '#0b6e45'; c.fillRect(p.x, p.y + 6, p.w, 3);
    c.fillStyle = '#a0592e'; c.fillRect(p.x, p.y + 9, p.w, depth);
    c.fillStyle = '#7c431f'; for (let x = p.x + 3; x < p.x + p.w; x += 14) for (let y = p.y + 12; y < p.y + 9 + depth; y += 8) c.fillRect(x + ((y / 8) % 2) * 5, y, 3, 2);
  }
  // espinhos
  c.fillStyle = '#e5e7eb'; for (const sx of lv.spikes) for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(sx + k * 7, G); c.lineTo(sx + k * 7 + 3.5, G - 10); c.lineTo(sx + k * 7 + 7, G); c.fill(); }
  // itens e objetivos
  for (const it of lv.items) {
    if (s.got.includes(it.id)) continue;
    const bob = Math.sin(now / 250 + it.x) * 1.5;
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(it.x - 12, it.y + 12, 24, 3);
    c.font = '20px serif'; c.textAlign = 'center'; c.fillText(it.icon, it.x, it.y + 8 + bob);
    c.fillStyle = '#fff'; c.font = 'bold 5px monospace'; c.fillText(it.label, it.x, it.y - 14); c.textAlign = 'start';
  }
  const bob = Math.sin(now / 200);
  for (const [cx, cy] of s.coins) spr(c, COIN, CPAL, cx - 6, cy - 6 + bob * 1.5, 2);
  if (!(s.hurt > 0 && Math.floor(now / 80) % 2)) { spr(c, Math.floor(now / 160) % 2 ? HERO : HERO2, HPAL, s.x, s.y, 2); c.fillStyle = '#e5e7eb'; c.fillRect(s.x + 15, s.y + 9, 7, 2); }
  spr(c, HEART, HRPAL, 8, 6, 2);
  c.fillStyle = '#1f2937'; c.fillRect(26, 9, 70, 8); c.fillStyle = '#ef233c'; c.fillRect(26, 9, 70 * (done / total), 8); c.fillStyle = '#fff'; c.fillRect(26, 9, 70 * (done / total), 2);
  c.setTransform(1, 0, 0, 1, 0, 0);
}

/** Blockchain – O Desafio: plataforma 8 bits em 4 fases (Blockchain, Corretora, Carteira, Custódia). */
export default function BlockchainDesafio() {
  const cv = useRef<HTMLCanvasElement>(null);
  const keys = useRef({ l: false, r: false, j: false });
  const [screen, setScreen] = useState<'menu' | 'teach' | 'play' | 'order' | 'quiz' | 'phase' | 'final'>('menu');
  const [lvIdx, setLvIdx] = useState(0);
  const [unlocked, setUnlocked] = useState(1);
  const [score, setScore] = useState(0);
  const [coinsGot, setCoinsGot] = useState(0);
  const [sel, setSel] = useState<number | null>(null);
  const [msg, setMsg] = useState('');
  const [order, setOrder] = useState<{ pool: number[]; pick: number[] }>({ pool: [], pick: [] });
  const lv = LEVELS[lvIdx];
  const run = useRef<RunState>(fresh(lv));
  const ctx = useRef({ screen, lvIdx, score });
  ctx.current = { screen, lvIdx, score };
  run.current.paused = screen !== 'play';

  const startLevel = (i: number) => { setLvIdx(i); run.current = fresh(LEVELS[i]); setCoinsGot(0); setMsg(''); setSel(null); setScreen('teach'); };
  const restart = () => { setUnlocked(1); setScore(0); setScreen('menu'); };

  useEffect(() => {
    if (screen !== 'play') return;
    const kd = (e: KeyboardEvent) => { if (e.key === 'ArrowLeft' || e.key === 'a') keys.current.l = true; if (e.key === 'ArrowRight' || e.key === 'd') keys.current.r = true; if (e.key === 'ArrowUp' || e.key === ' ' || e.key === 'w') { keys.current.j = true; e.preventDefault(); } };
    const ku = (e: KeyboardEvent) => { if (e.key === 'ArrowLeft' || e.key === 'a') keys.current.l = false; if (e.key === 'ArrowRight' || e.key === 'd') keys.current.r = false; if (e.key === 'ArrowUp' || e.key === ' ' || e.key === 'w') keys.current.j = false; };
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
    let raf = 0;
    const L = LEVELS[lvIdx];
    const loop = () => {
      const s = run.current; const c = cv.current?.getContext('2d');
      if (c && !s.paused) {
        if (keys.current.l) s.x -= 2.6; if (keys.current.r) s.x += 2.6;
        s.x = Math.max(0, Math.min(W - 14, s.x));
        if (keys.current.j && s.ground) { s.vy = -7.2; s.ground = false; }
        s.vy += 0.4; s.y += s.vy; s.ground = false; if (s.hurt > 0) s.hurt--;
        for (const p of L.plats) if (s.vy >= 0 && s.x + 14 > p.x && s.x < p.x + p.w && s.y + 16 >= p.y && s.y + 16 - s.vy <= p.y + 2) { s.y = p.y - 16; s.vy = 0; s.ground = true; }
        // espinhos: voltam um pouco e custam 20 pontos
        if (!s.hurt) for (const sx of L.spikes) if (s.x + 14 > sx + 2 && s.x < sx + 19 && s.y + 16 >= G - 4) { s.hurt = 60; s.x = Math.max(0, s.x - 45); s.y = 200; s.vy = -4; setScore((v) => Math.max(0, v - 20)); setMsg('💥 Ai! Espinhos! -20 pontos'); }
        s.coins = s.coins.filter(([cx, cy]) => { const hit = Math.abs(cx - s.x - 7) < 12 && Math.abs(cy - s.y - 8) < 14; if (hit) { setCoinsGot((v) => v + 1); setScore((v) => v + 10); } return !hit; });
        for (const it of L.items) {
          if (s.got.includes(it.id) || Math.abs(it.x - s.x - 7) > 14 || Math.abs(it.y - s.y - 8) > 16) continue;
          keys.current = { l: false, r: false, j: false };
          if (L.kind === 'blocos') {
            s.got.push(it.id); setMsg(`🧱 Bloco coletado! (${s.got.length}/3)`);
            if (s.got.length === 3) { setOrder({ pool: shuffle([0, 1, 2]), pick: [] }); setSel(null); setScreen('order'); }
          } else if (L.kind === 'porta') { setSel(null); setScreen('quiz'); }
          else if (it.ok) { setSel(null); setMsg('🔑 É a certa!'); setScreen('quiz'); }
          else { s.x = Math.max(0, s.x - 40); setMsg(`❌ ${it.label} não é a certa. Procure outra!`); }
        }
      }
      if (c) draw(c, L, s, performance.now(), ctx.current.screen === 'play' ? s.got.length : 0, 3);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); };
  }, [screen === 'play', lvIdx]); // eslint-disable-line react-hooks/exhaustive-deps

  const hold = (k: 'l' | 'r' | 'j', v: boolean) => { keys.current[k] = v; };
  const tapBlock = (b: number) => {
    if (order.pick.includes(b)) return;
    const next = [...order.pick, b];
    if (b !== order.pick.length) { setMsg('❌ Não é essa! O Bloco 1 vem primeiro, depois o 2 e o 3. Tente de novo.'); setOrder({ ...order, pick: [] }); return; }
    setOrder({ ...order, pick: next });
    if (next.length === 3) { setMsg('✅ Corrente montada! Agora responda para avançar.'); setTimeout(() => { setSel(null); setScreen('quiz'); }, 700); }
  };
  const answer = (k: number) => {
    if (sel !== null) return;
    setSel(k);
    if (k === lv.q.ans) { setScore((v) => v + 100); setMsg(`🏅 Resposta certa! +100 pontos. ${lv.q.why}`); } else setMsg(`❌ Quase! ${lv.q.why}`);
  };
  const afterQuiz = () => {
    if (sel === lv.q.ans) { earn(100 + coinsGot * 5, `${lv.name} concluída`); setUnlocked((u) => Math.max(u, lvIdx + 2)); setScreen(lvIdx === 3 ? 'final' : 'phase'); }
    else { setSel(null); setMsg('Tente de novo!'); }
  };

  const blocks = [
    { n: 'Bloco 1', d: 'Início da corrente' }, { n: 'Bloco 2', d: 'Aponta para o Bloco 1' }, { n: 'Bloco 3', d: 'Aponta para o Bloco 2' },
  ];

  return (
    <div className="arcade col" style={{ gap: 6, alignItems: 'center' }}>
      <div className="arcade-title">BLOCKCHAIN – O DESAFIO · PONTOS {score}{screen !== 'menu' && screen !== 'final' ? ` · ${lv.name}` : ''}</div>
      {screen === 'menu' && (
        <div className="col" style={{ gap: 8, alignItems: 'center', width: '100%' }}>
          <div className="arcade-cab" aria-hidden="true">🕹️</div>
          <small>Complete as 4 fases e conquiste o título de EXPLORADOR FINANCEIRO. Cada fase desbloqueia a próxima.</small>
          <div className="arc-levels">
            {LEVELS.map((l, i) => (
              <button key={l.key} className="arc-level" disabled={i >= unlocked} onClick={() => startLevel(i)}>
                <span style={{ fontSize: 26 }}>{i >= unlocked ? '🔒' : l.icon}</span><b>{l.name.replace('FASE ', 'F')}</b><small>{i < unlocked - 1 || (i === 3 && unlocked > 4) ? '✅' : i < unlocked ? 'Jogar' : 'Bloqueada'}</small>
              </button>
            ))}
          </div>
          <small>Setas ← → andam · seta ↑ ou espaço pula · no celular use os botões da tela</small>
        </div>
      )}
      {screen === 'teach' && (
        <div className="arc-card col" style={{ gap: 6 }}>
          <b>{lv.icon} {lv.name}</b>
          {lv.teach.map((t) => <div key={t} className="small">• {t}</div>)}
          <div className="arc-mission">🎯 Missão: {lv.mission}</div>
          <button className="btn yellow" onClick={() => { run.current = fresh(lv); setScreen('play'); }}>▶ Jogar</button>
        </div>
      )}
      {(screen === 'play' || screen === 'order' || screen === 'quiz') && (
        <>
          <canvas ref={cv} width={W * SC} height={H * SC} className="arcade-cv" aria-label="Jogo de plataforma 8 bits" />
          <div className="small" aria-live="polite" style={{ minHeight: 18 }}>{msg || lv.mission}</div>
          <div className="row" style={{ gap: 6 }}>
            <button className="btn sm ghost" onPointerDown={() => hold('l', true)} onPointerUp={() => hold('l', false)} onPointerLeave={() => hold('l', false)} aria-label="Esquerda">◀</button>
            <button className="btn sm ghost" onPointerDown={() => hold('j', true)} onPointerUp={() => hold('j', false)} aria-label="Pular">⤴ Pular</button>
            <button className="btn sm ghost" onPointerDown={() => hold('r', true)} onPointerUp={() => hold('r', false)} onPointerLeave={() => hold('r', false)} aria-label="Direita">▶</button>
          </div>
        </>
      )}
      {screen === 'order' && (
        <div className="arc-card col" style={{ gap: 6 }}>
          <b>⛓️ Organize os blocos digitais</b>
          <div className="small">Toque nos blocos na ordem da corrente: do primeiro ao último.</div>
          <div className="row" style={{ gap: 6, justifyContent: 'center' }}>
            {order.pool.map((b) => <button key={b} className={`btn sm ${order.pick.includes(b) ? 'green' : 'light'}`} onClick={() => tapBlock(b)}>🧱 {blocks[b].n}<br /><small>{blocks[b].d}</small></button>)}
          </div>
        </div>
      )}
      {screen === 'quiz' && (
        <div className="arc-card col" style={{ gap: 6 }}>
          <b>{lv.icon} Desafio</b>
          <div>{lv.q.q}</div>
          {lv.q.opts.map((o, k) => <button key={o} className={`btn sm light ${sel !== null ? (k === lv.q.ans ? 'green' : k === sel ? 'red' : 'ghost') : ''}`} disabled={sel !== null} onClick={() => answer(k)}>{'ABC'[k]}) {o}</button>)}
          {sel !== null && <button className="btn yellow" onClick={afterQuiz}>{sel === lv.q.ans ? 'Concluir fase ➜' : 'Tentar de novo'}</button>}
        </div>
      )}
      {screen === 'phase' && (
        <div className="arc-card col" style={{ gap: 6, alignItems: 'center' }}>
          <div style={{ fontSize: 38 }}>🎉</div>
          <b>{lv.name} concluída!</b>
          <div className="small">Recompensa: +{100 + coinsGot * 5} para investir. Moedas coletadas: {coinsGot}.</div>
          <button className="btn yellow" onClick={() => startLevel(lvIdx + 1)}>Próxima fase ➜</button>
          <button className="btn sm ghost" onClick={() => setScreen('menu')}>Menu de fases</button>
        </div>
      )}
      {screen === 'final' && (
        <div className="arc-card col" style={{ gap: 6, alignItems: 'center' }}>
          <div style={{ fontSize: 44 }}>🏆</div>
          <b>PARABÉNS!</b>
          <b>VOCÊ É UM EXPLORADOR FINANCEIRO!</b>
          <div className="small">Você dominou os desafios de: ⛓️ Blockchain · 🏦 Corretora · 👛 Carteira · 🔐 Custódia.</div>
          <div>Pontuação final: <b>{score}</b></div>
          <button className="btn yellow" onClick={restart}>Jogar novamente</button>
        </div>
      )}
      {screen !== 'menu' && screen !== 'final' && <button className="btn sm ghost" onClick={restart}>🔄 Reiniciar jogo</button>}
    </div>
  );
}
