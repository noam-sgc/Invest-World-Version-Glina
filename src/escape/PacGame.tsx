import { useCallback, useEffect, useRef, useState } from 'react';
import Stage3D from './Stage3D';
import { buildPac, makeGrid, isWall, type PacApi } from './scenes';
import { Dpad, LumeSays, RunJumpButtons, fmt, useArrowKeys, useRunJump, type PhaseProps } from './common';

const GRID = makeGrid([
  '#############',
  '#o....#....o#',
  '#.###.#.###.#',
  '#...........#',
  '#.##.###.##.#',
  '#....#G#....#',
  '#.##.#.#.##.#',
  '#...........#',
  '#.###.#.###.#',
  '#o....P....o#',
  '#############',
]);
const GHOSTS = [
  { name: 'Taxa', ico: '💸', color: '#ef4444' },
  { name: 'Inflação', ico: '🎈', color: '#ec4899' },
  { name: 'Golpe', ico: '🎭', color: '#f97316' },
  { name: 'Pânico', ico: '😱', color: '#22d3ee' },
];
const DURATION = 80; // segundos
const START_CASH = 2000;
const price = (s: number) => 100 + 26 * Math.sin(s / 6.5) + 9 * Math.sin(s / 2.4 + 1);
/** Pastilhas (mesma ordem do cenário 3D): a lógica do jogo não depende do 3D. */
const PELLETS: [number, number, boolean][] = [];
GRID.rows.forEach((row, y) => [...row].forEach((c, x) => { if (c === '.' || c === 'o') PELLETS.push([x, y, c === 'o']); }));
const DIRS: [number, number][] = [[0, -1], [0, 1], [-1, 0], [1, 0]];

export default function PacGame({ onFinish, onExit }: PhaseProps) {
  const api = useRef<PacApi | null>(null);
  const g = useRef({
    px: 6, py: 9, dir: [0, 0] as [number, number], want: [0, 0] as [number, number],
    ghosts: GHOSTS.map((_, i) => ({ x: 6, y: 5, rx: -1, ry: 0, out: i * 18, scared: false })),
    eaten: new Set<number>(), shield: 0, invuln: 0, cash: START_CASH, units: 0, secs: 0, hits: 0, shieldsUsed: 0, caught: 0, trades: 0, buyPrice: 0, profitTrades: 0, jumpCd: 0,
  });
  const [hud, setHud] = useState({ cash: START_CASH, units: 0, secs: 0, shield: 0, hits: 0, p: price(0) });
  const [say, setSay] = useState('Pac-Man das Oscilações! 🟡 Colete moedinhas (renda), desvie dos fantasmas (taxa, inflação, golpe e pânico) e use os botões: COMPRE quando o preço estiver BARATO e VENDA quando estiver CARO. Setas ou botões para andar, Shift para correr e J para pular por cima dos fantasmas!');
  const [started, setStarted] = useState(false);
  const done = useRef(false);
  const [runOn, setRunOn] = useState(false);
  const runOnRef = useRef(false);
  runOnRef.current = runOn;
  const hop = useCallback(() => {
    const s = g.current;
    if (s.jumpCd > 0) return;
    s.jumpCd = 2; s.invuln = Math.max(s.invuln, 0.9);
    api.current?.hop();
  }, []);
  const shiftRun = useRunJump(hop);

  const setWant = useCallback((dx: number, dy: number) => { g.current.want = [dx, dy]; }, []);
  useArrowKeys(setWant, true);

  const trade = (kind: 'buy' | 'sell') => {
    const s = g.current;
    const p = price(s.secs);
    if (kind === 'buy') {
      if (s.cash < 20) return;
      const spend = s.cash * 0.6;
      s.units += spend / p; s.cash -= spend; s.buyPrice = p;
      setSay(p < 95 ? 'Boa! Você comprou com o preço abaixo da média. 👍' : 'Hmm, o preço não estava barato. Compre quando estiver abaixo da média (100)!');
    } else {
      if (s.units <= 0) return;
      const gain = s.units * p;
      s.cash += gain; s.trades++;
      if (p > s.buyPrice) s.profitTrades++;
      setSay(p > s.buyPrice ? `Vendeu mais caro do que comprou: lucro! 📈` : 'Vendeu abaixo do preço de compra: prejuízo. Espere o preço subir quando puder.');
      s.units = 0;
    }
  };

  useEffect(() => {
    if (!started) return;
    const s = g.current;
    const ghostNext = (gh: typeof s.ghosts[number]) => {
      const opts = DIRS.filter(([dx, dy]) => !isWall(GRID, gh.x + dx, gh.y + dy) && !(dx === -gh.rx && dy === -gh.ry));
      const all = opts.length ? opts : DIRS.filter(([dx, dy]) => !isWall(GRID, gh.x + dx, gh.y + dy));
      if (!all.length) return;
      let pick = all[Math.floor(Math.random() * all.length)];
      if (!gh.scared && Math.random() < 0.55) {
        pick = [...all].sort((a, b) => Math.hypot(gh.x + a[0] - s.px, gh.y + a[1] - s.py) - Math.hypot(gh.x + b[0] - s.px, gh.y + b[1] - s.py))[0];
      } else if (gh.scared && Math.random() < 0.6) {
        pick = [...all].sort((a, b) => Math.hypot(gh.x + b[0] - s.px, gh.y + b[1] - s.py) - Math.hypot(gh.x + a[0] - s.px, gh.y + a[1] - s.py))[0];
      }
      gh.rx = pick[0]; gh.ry = pick[1];
      gh.x += pick[0]; gh.y += pick[1];
    };
    let tick = 0;
    const id = setInterval(() => {
      tick++;
      s.secs += 0.17;
      s.shield = Math.max(0, s.shield - 0.17);
      s.invuln = Math.max(0, s.invuln - 0.17);
      s.jumpCd = Math.max(0, s.jumpCd - 0.17);
      // jogador anda
      const [wx, wy] = s.want;
      if ((wx || wy) && !isWall(GRID, s.px + wx, s.py + wy)) s.dir = [wx, wy];
      const [dx, dy] = s.dir;
      let mid: [number, number] | null = null;
      if ((dx || dy) && !isWall(GRID, s.px + dx, s.py + dy)) { s.px += dx; s.py += dy; mid = [s.px, s.py]; if ((runOnRef.current || shiftRun.current) && !isWall(GRID, s.px + dx, s.py + dy)) { s.px += dx; s.py += dy; } }
      api.current?.setPlayer(s.px, s.py, Math.atan2(dx, dy));
      // coleta
      PELLETS.forEach(([x, y, power], i) => {
        if (((x === s.px && y === s.py) || (mid && x === mid[0] && y === mid[1])) && !s.eaten.has(i)) {
          s.eaten.add(i);
          api.current?.hidePellet(i);
          if (power) {
            s.shield = 6; s.shieldsUsed++;
            s.ghosts.forEach((gh) => (gh.scared = true));
            api.current?.flash('#0e7490');
            setSay('💎 Reserva de emergência! Por alguns segundos os fantasmas ficam fracos: encoste neles para evitar perdas.');
          } else s.cash += 6;
        }
      });
      if (s.shield <= 0) s.ghosts.forEach((gh) => (gh.scared = false));
      // fantasmas (um pouco mais lentos que o jogador)
      if (tick % 2 === 0) s.ghosts.forEach((gh) => { if (s.secs * 6 >= gh.out) ghostNext(gh); });
      s.ghosts.forEach((gh, i) => {
        api.current?.setGhost(i, gh.x, gh.y, gh.scared);
        if (gh.x === s.px && gh.y === s.py) {
          if (gh.scared) { gh.x = 6; gh.y = 5; gh.out = s.secs * 6 + 10; s.caught++; s.cash += 40; setSay(`Você neutralizou ${GHOSTS[i].name} ${GHOSTS[i].ico} e ganhou 40 de bônus!`); }
          else if (s.invuln <= 0) {
            s.hits++;
            s.invuln = 1.6;
            s.cash *= 0.93; s.units *= 0.93;
            api.current?.flash('#7f1d1d');
            setSay(`${GHOSTS[i].name} ${GHOSTS[i].ico} te pegou! Cada encontro custa 7% do seu patrimônio. Desvie e use a reserva de emergência (💎).`);
            s.px = 6; s.py = 9; s.dir = [0, 0]; s.want = [0, 0];
          }
        }
      });
      const p = price(s.secs);
      setHud({ cash: s.cash, units: s.units, secs: s.secs, shield: s.shield, hits: s.hits, p });
      if (s.secs >= DURATION && !done.current) {
        done.current = true;
        const wealth = s.cash + s.units * p;
        const gain = wealth / START_CASH - 1;
        const stars = gain >= 0.15 ? 3 : gain >= 0.03 ? 2 : 1;
        onFinish(stars, Math.max(0, Math.round(wealth - START_CASH + 500)), `Patrimônio final: ${fmt(wealth)} (${gain >= 0 ? '+' : ''}${(gain * 100).toFixed(1)}%). Fantasmas te pegaram ${s.hits}×; negociações com lucro: ${s.profitTrades}/${s.trades}.`);
      }
    }, 170);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started]);

  const wealth = hud.cash + hud.units * hud.p;
  const label = hud.p < 92 ? { t: '🟢 BARATO — hora de comprar!', c: 'green' } : hud.p > 108 ? { t: '🔴 CARO — hora de vender!', c: 'red' } : { t: '🟡 Preço na média — espere', c: 'yellow' };
  const W = 300, H = 60;
  const wave = Array.from({ length: 60 }, (_, i) => `${(i / 59) * W},${H - ((price(Math.max(0, hud.secs - 6) + i * 0.3) - 62) / 76) * H}`).join(' ');
  return (
    <div className="escape-phase">
      <Stage3D<PacApi> label="Labirinto neon do Pac-Man das Oscilações" build={(c) => buildPac(c, GRID, GHOSTS.map((x) => x.color))} onReady={(a) => { api.current = a; a.setPlayer(6, 9, 0); GHOSTS.forEach((_, i) => a.setGhost(i, 6, 5, false)); }} />
      <div className="escape-panel">
        <div className="escape-top"><button className="btn xs ghost" onClick={onExit}>← Sair</button><span className="chip yellow">⏱ {Math.max(0, Math.ceil(DURATION - hud.secs))}s</span>{hud.shield > 0 && <span className="chip blue">💎 Escudo {Math.ceil(hud.shield)}s</span>}<span className="chip red">Pegaram você ×{hud.hits}</span></div>
        <LumeSays text={say} />
        <div className={`escape-wave ${label.c}`}><svg viewBox={`0 0 ${W} ${H}`} aria-label="Oscilação do preço"><polyline points={wave} fill="none" stroke="currentColor" strokeWidth="2.5" /></svg><b>{label.t}</b><span>Preço {hud.p.toFixed(0)} (média 100)</span></div>
        <div className="escape-stats"><span>Caixa: <b>{fmt(hud.cash)}</b></span><span>Cotas: <b>{hud.units.toFixed(1)}</b></span><span>Patrimônio: <b>{fmt(wealth)}</b></span></div>
        {!started ? <button className="btn green big" onClick={() => setStarted(true)}>Começar ▶</button> : (
          <div className="escape-actions">
            <button className="btn green" onClick={() => trade('buy')}>🛒 Comprar</button>
            <button className="btn red" onClick={() => trade('sell')}>💰 Vender tudo</button>
            <Dpad onDir={setWant} />
            <RunJumpButtons run={shiftRun} onJump={hop} runOn={runOn} setRunOn={setRunOn} />
          </div>
        )}
        <p className="tiny muted">Simulação fictícia e educativa. Preços e fantasmas são só um jogo.</p>
      </div>
    </div>
  );
}
