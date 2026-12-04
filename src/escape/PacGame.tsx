import { ExitButton } from '../components/HudButtons';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Stage3D from './Stage3D';
import { buildPac, makeGrid, isWall, type PacApi } from './scenes';
import { PAC_LEVELS } from './pacMaps';
import { PAC_QUESTIONS, type PacQ } from './pacQuestions';
import { Dpad, LumeSays, RunJumpButtons, useArrowKeys, useRunJump, type PhaseProps } from './common';

const GHOSTS = [
  { name: 'Imposto de Renda', ico: '🧾', color: '#ef4444', info: 'incide sobre ganhos e rendas' },
  { name: 'IOF', ico: '💱', color: '#f97316', info: 'cobrado em câmbio e operações financeiras' },
  { name: 'Come-cotas', ico: '🍪', color: '#ec4899', info: 'IR antecipado em certos fundos' },
  { name: 'Ganho de Capital', ico: '📈', color: '#22d3ee', info: 'imposto sobre o lucro da venda' },
  { name: 'Tributo Offshore', ico: '🌍', color: '#a78bfa', info: 'regras de ativos no exterior' },
];
const DIRS: [number, number][] = [[0, -1], [0, 1], [-1, 0], [1, 0]];
const shuffle = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const INVIS = 9, RAGE = 9;

export default function PacGame({ onFinish, onExit }: PhaseProps) {
  const [lvl, setLvl] = useState(0);
  const [started, setStarted] = useState(false);
  const [between, setBetween] = useState(false);
  const total = useRef({ gems: 0, hits: 0, right: 0, asked: 0, caught: 0 });
  const L = PAC_LEVELS[lvl];
  const GRID = useMemo(() => makeGrid(L.rows), [L]);
  const PELLETS = useMemo(() => {
    const out: [number, number, number][] = [];
    GRID.rows.forEach((row, y) => [...row].forEach((c, x) => { if (c === '.' || c === 'o' || c === 'q') out.push([x, y, c === 'o' ? 1 : c === 'q' ? 2 : 0]); }));
    return out;
  }, [GRID]);
  const gemTotal = PELLETS.filter((p) => p[2] === 0).length;
  const GH = GHOSTS.slice(0, L.ghosts);
  const api = useRef<PacApi | null>(null);
  const g = useRef({ px: 0, py: 0, dir: [0, 0] as [number, number], want: [0, 0] as [number, number], ghosts: [] as { x: number; y: number; rx: number; ry: number; out: number; scared: boolean }[], eaten: new Set<number>(), shield: 0, invuln: 0, invis: 0, rage: 0, gems: 0, hits: 0, jumpCd: 0, secs: 0, paused: false, done: false });
  const [hud, setHud] = useState({ gems: 0, hits: 0, shield: 0, invis: 0, rage: 0 });
  const [say, setSay] = useState('Pac-Man dos Impostos! 🟡 Colete as gemas de investimento 💎. Cada fantasma é um imposto: o nome dele aparece sobre a cabeça. As gemas roxas ❓ trazem uma pergunta: acertou, você fica invisível e continua coletando; errou, os fantasmas se enfurecem! A gema azul deixa você comer os fantasmas.');
  const [q, setQ] = useState<{ q: PacQ; opts: { t: string; ok: boolean }[]; picked: number | null } | null>(null);
  const used = useRef<Set<number>>(new Set());
  const [runOn, setRunOn] = useState(false);
  const runOnRef = useRef(false);
  runOnRef.current = runOn;
  const hop = useCallback(() => { const s = g.current; if (s.jumpCd > 0) return; s.jumpCd = 2; s.invuln = Math.max(s.invuln, 0.9); api.current?.hop(); }, []);
  const shiftRun = useRunJump(hop);
  const setWant = useCallback((dx: number, dy: number) => { g.current.want = [dx, dy]; }, []);
  useArrowKeys(setWant, !q);

  // reinicia o estado a cada nível
  useEffect(() => {
    const s = g.current;
    s.px = L.start[0]; s.py = L.start[1]; s.dir = [0, 0]; s.want = [0, 0];
    s.ghosts = GH.map((_, i) => ({ x: L.home[0], y: L.home[1], rx: 0, ry: 0, out: i * 14, scared: false }));
    s.eaten = new Set(); s.shield = 0; s.invuln = 1.5; s.invis = 0; s.rage = 0; s.gems = 0; s.secs = 0; s.paused = false; s.done = false;
    setHud({ gems: 0, hits: total.current.hits, shield: 0, invis: 0, rage: 0 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lvl]);

  const ask = () => {
    const s = g.current;
    s.paused = true;
    let k = Math.floor(Math.random() * PAC_QUESTIONS.length);
    for (let t = 0; t < 30 && used.current.has(k); t++) k = Math.floor(Math.random() * PAC_QUESTIONS.length);
    used.current.add(k); if (used.current.size >= PAC_QUESTIONS.length) used.current.clear();
    const item = PAC_QUESTIONS[k];
    setQ({ q: item, opts: shuffle(item.opts.map((t, i) => ({ t, ok: i === item.a }))), picked: null });
  };
  const answer = (i: number) => {
    if (!q || q.picked !== null) return;
    const ok = q.opts[i].ok;
    total.current.asked++;
    const s = g.current;
    if (ok) {
      total.current.right++;
      s.invis = INVIS; s.rage = 0;
      api.current?.flash('#065f46');
      setSay(`✅ Certo! ${q.q.why} Você ficou invisível aos impostos por ${INVIS}s: continue coletando!`);
    } else {
      s.rage = RAGE; s.invis = 0;
      api.current?.flash('#7f1d1d');
      setSay(`❌ Não foi dessa vez. ${q.q.why} Os fantasmas-imposto foram ativados e podem te capturar por ${RAGE}s!`);
    }
    setQ({ ...q, picked: i });
  };
  const closeQ = () => { setQ(null); g.current.paused = false; };

  useEffect(() => {
    if (!started) return;
    const s = g.current;
    const ghostNext = (gh: typeof s.ghosts[number]) => {
      const opts = DIRS.filter(([dx, dy]) => !isWall(GRID, gh.x + dx, gh.y + dy) && !(dx === -gh.rx && dy === -gh.ry));
      const all = opts.length ? opts : DIRS.filter(([dx, dy]) => !isWall(GRID, gh.x + dx, gh.y + dy));
      if (!all.length) return;
      let pick = all[Math.floor(Math.random() * all.length)];
      const chase = s.invis > 0 ? 0 : s.rage > 0 ? 0.92 : L.chase;
      const d = (a: [number, number]) => Math.hypot(gh.x + a[0] - s.px, gh.y + a[1] - s.py);
      if (!gh.scared && Math.random() < chase) pick = [...all].sort((a, b) => d(a) - d(b))[0];
      else if (gh.scared && Math.random() < 0.6) pick = [...all].sort((a, b) => d(b) - d(a))[0];
      gh.rx = pick[0]; gh.ry = pick[1]; gh.x += pick[0]; gh.y += pick[1];
    };
    let tick = 0;
    const id = setInterval(() => {
      if (s.paused || s.done) return;
      tick++;
      const dt = 0.17;
      s.secs += dt;
      s.shield = Math.max(0, s.shield - dt); s.invuln = Math.max(0, s.invuln - dt); s.jumpCd = Math.max(0, s.jumpCd - dt);
      s.invis = Math.max(0, s.invis - dt); s.rage = Math.max(0, s.rage - dt);
      api.current?.setInvisible(s.invis > 0); api.current?.setEnraged(s.rage > 0);
      const [wx, wy] = s.want;
      if ((wx || wy) && !isWall(GRID, s.px + wx, s.py + wy)) s.dir = [wx, wy];
      const [dx, dy] = s.dir;
      let mid: [number, number] | null = null;
      if ((dx || dy) && !isWall(GRID, s.px + dx, s.py + dy)) { s.px += dx; s.py += dy; mid = [s.px, s.py]; if ((runOnRef.current || shiftRun.current) && !isWall(GRID, s.px + dx, s.py + dy)) { s.px += dx; s.py += dy; } }
      api.current?.setPlayer(s.px, s.py, Math.atan2(dx, dy));
      let askNow = false;
      PELLETS.forEach(([x, y, kind], i) => {
        if (((x === s.px && y === s.py) || (mid && x === mid[0] && y === mid[1])) && !s.eaten.has(i)) {
          s.eaten.add(i); api.current?.hidePellet(i);
          if (kind === 1) {
            s.shield = 6; s.ghosts.forEach((gh) => (gh.scared = true)); api.current?.flash('#0e7490');
            setSay('💠 Gema devoradora! Por alguns segundos você come os fantasmas-imposto: encoste neles!');
          } else if (kind === 2) askNow = true;
          else s.gems++;
        }
      });
      if (s.shield <= 0) s.ghosts.forEach((gh) => (gh.scared = false));
      // fantasmas: em modo furioso andam a cada passo
      const every = s.rage > 0 ? 1 : 2;
      if (tick % every === 0) s.ghosts.forEach((gh) => { if (s.secs * 6 >= gh.out) ghostNext(gh); });
      s.ghosts.forEach((gh, i) => {
        api.current?.setGhost(i, gh.x, gh.y, gh.scared);
        if (gh.x === s.px && gh.y === s.py) {
          if (gh.scared) { gh.x = L.home[0]; gh.y = L.home[1]; gh.out = s.secs * 6 + 10; total.current.caught++; s.gems += 3; setSay(`Você devorou ${GHOSTS[i].name} ${GHOSTS[i].ico}! +3 gemas de bônus.`); }
          else if (s.invuln <= 0 && s.invis <= 0) {
            s.hits++; total.current.hits++; s.invuln = 2.4; s.gems = Math.max(0, s.gems - 4);
            api.current?.flash('#7f1d1d');
            setSay(`${GHOSTS[i].name} ${GHOSTS[i].ico} (${GHOSTS[i].info}) te pegou e levou 4 gemas! Responda às gemas ❓ para ficar invisível.`);
            s.px = L.start[0]; s.py = L.start[1]; s.dir = [0, 0]; s.want = [0, 0];
          }
        }
      });
      setHud({ gems: s.gems, hits: total.current.hits, shield: s.shield, invis: s.invis, rage: s.rage });
      if (askNow) ask();
      if (!s.done && s.gems >= Math.ceil(gemTotal * L.need)) {
        s.done = true; total.current.gems += s.gems;
        if (lvl < PAC_LEVELS.length - 1) { setBetween(true); setStarted(false); }
        else {
          const t = total.current;
          const acc = t.asked ? t.right / t.asked : 0;
          const stars = t.hits <= 3 && acc >= 0.7 ? 3 : t.hits <= 8 && acc >= 0.5 ? 2 : 1;
          onFinish(stars, Math.max(0, t.gems * 10 + t.right * 60 + t.caught * 30 - t.hits * 25 + 300), `Você coletou ${t.gems} gemas nos 3 níveis, acertou ${t.right} de ${t.asked} perguntas e foi pego ${t.hits}×.`);
        }
      }
    }, 170);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started, lvl]);

  const goal = Math.ceil(gemTotal * L.need);
  return (
    <div className="escape-phase">
      <Stage3D<PacApi> key={lvl} label="Labirinto neon do Pac-Man dos Impostos" build={(c) => buildPac(c, GRID, GH.map((x) => x.color), GH.map((x) => x.name))} onReady={(a) => { api.current = a; a.setPlayer(L.start[0], L.start[1], 0); GH.forEach((_, i) => a.setGhost(i, L.home[0], L.home[1], false)); }} />
      <div className="escape-panel">
        <div className="escape-top"><ExitButton onExit={onExit} title="Sair do jogo" small esc /><span className="chip yellow">{L.name}</span>{hud.shield > 0 && <span className="chip blue">💠 Devorador {Math.ceil(hud.shield)}s</span>}{hud.invis > 0 && <span className="chip green">👻 Invisível {Math.ceil(hud.invis)}s</span>}{hud.rage > 0 && <span className="chip red">😡 Impostos ativados {Math.ceil(hud.rage)}s</span>}</div>
        <LumeSays text={say} />
        <div className="escape-stats"><span>💎 Investimentos: <b>{hud.gems}/{goal}</b></span><span>Pegaram você: <b>×{hud.hits}</b></span><span>Fantasmas: <b>{GH.length}</b></span></div>
        <div className="escape-legend tiny">{GH.map((x) => <span key={x.name} style={{ color: x.color, marginRight: 8 }}>{x.ico} <b>{x.name}</b> · {x.info}</span>)}</div>
        {q ? (
          <div className="escape-q" role="group" aria-label="Pergunta da gema especial">
            <p><b>❓ {q.q.q}</b></p>
            {q.opts.map((o, i) => (
              <button key={i} className={`btn ${q.picked === null ? 'ghost' : o.ok ? 'green' : q.picked === i ? 'red' : 'ghost'}`} disabled={q.picked !== null} onClick={() => answer(i)}>{o.t}</button>
            ))}
            {q.picked !== null && <button className="btn yellow" onClick={closeQ}>Continuar ▶</button>}
          </div>
        ) : between ? (
          <button className="btn green big" onClick={() => { setBetween(false); setLvl(lvl + 1); setSay(`Nível ${lvl + 1} concluído! O próximo labirinto é maior e tem mais impostos. 🔥`); }}>Próximo nível ▶</button>
        ) : !started ? <button className="btn green big" onClick={() => setStarted(true)}>Começar ▶</button> : (
          <div className="escape-actions">
            <Dpad onDir={setWant} />
            <RunJumpButtons run={shiftRun} onJump={hop} runOn={runOn} setRunOn={setRunOn} />
          </div>
        )}
        <p className="tiny muted">Meta do nível: coletar {Math.round(L.need * 100)}% das gemas. Simulação fictícia e educativa.</p>
      </div>
    </div>
  );
}
