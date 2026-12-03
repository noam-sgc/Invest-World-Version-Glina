import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import T from '../tabuleiro/textos.json';
import { earn } from './earn';
import { shuffle } from './qbank';
import LinaImg from '../components/LinaImg';

type Mode = 'adulto' | 'teen';
type Hold = { cost: number; val: number };
type Metric = { tent: number; ok1: boolean; ms: number };
type Q = { q: string; opts: string[]; ans: number };
const U = T.ui as Record<string, string>;
const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ''));
const brl = (n: number) => `R$ ${Math.round(n).toLocaleString('pt-BR')}`;
const pct = (n: number) => `${n > 0 ? '+' : ''}${n.toFixed(1).replace('.', ',')}%`;
const TOTAL = T.rodadas.length;
const BLUE = '#2563eb', RED = '#dc2626';
const tone = (v: number) => (v < 0 ? RED : BLUE);

/** Tabuleiro 3D: 12 casas em volta; o peão avança a cada rodada. Arraste para girar. */
function Board3D({ pos }: { pos: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const posRef = useRef(pos);
  posRef.current = pos;
  useEffect(() => {
    const el = ref.current; if (!el) return;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch { return; }
    const w = el.clientWidth || 320, h = 230;
    renderer.setSize(w, h); renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
    scene.add(new THREE.HemisphereLight('#ffffff', '#8aa', 1.1)); const sun = new THREE.DirectionalLight('#fff', 1.2); sun.position.set(5, 9, 4); scene.add(sun);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(7.4, 7.8, 0.5, 48), new THREE.MeshStandardMaterial({ color: '#14532d' })); base.position.y = -0.45; scene.add(base);
    const N = 12, RX = 5.4, RZ = 3.6;
    const at = (i: number) => { const a = (i / N) * Math.PI * 2 - Math.PI / 2; return new THREE.Vector3(Math.cos(a) * RX, 0, Math.sin(a) * RZ); };
    const colorOf = (i: number) => (i === 0 ? '#22c55e' : i === N - 1 ? '#facc15' : T.rodadas[i - 1].conceito ? '#3b82f6' : '#f97316');
    const disposables: { dispose(): void }[] = [];
    for (let i = 0; i < N; i++) {
      const p = at(i);
      const g = new THREE.BoxGeometry(1.7, 0.4, 1.7), m = new THREE.MeshStandardMaterial({ color: colorOf(i) });
      const tile = new THREE.Mesh(g, m); tile.position.copy(p); tile.rotation.y = -Math.atan2(p.z / RZ, p.x / RX) + Math.PI / 2; scene.add(tile);
      const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d')!;
      c.fillStyle = '#fff'; c.font = 'bold 40px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(i === 0 ? '▶' : i === N - 1 ? '🏁' : String(i), 32, 34);
      const tex = new THREE.CanvasTexture(cv); const sm = new THREE.SpriteMaterial({ map: tex }); const sp = new THREE.Sprite(sm); sp.position.set(p.x, 0.75, p.z); sp.scale.set(0.9, 0.9, 1); scene.add(sp);
      disposables.push(g, m, tex, sm);
    }
    const pawn = new THREE.Group();
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.1, 18), new THREE.MeshStandardMaterial({ color: '#fde047' })); body.position.y = 0.75;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.3, 18, 14), new THREE.MeshStandardMaterial({ color: '#f59e0b' })); head.position.y = 1.5;
    pawn.add(body, head); scene.add(pawn);
    let yaw = 0, drag = false, lx = 0, raf = 0, k = 0;
    const cur = at(posRef.current).clone();
    const down = (e: PointerEvent) => { drag = true; lx = e.clientX; }; const up = () => { drag = false; };
    const mv = (e: PointerEvent) => { if (drag) { yaw += (e.clientX - lx) * 0.01; lx = e.clientX; } };
    renderer.domElement.addEventListener('pointerdown', down); window.addEventListener('pointerup', up); renderer.domElement.addEventListener('pointermove', mv);
    const loop = () => {
      raf = requestAnimationFrame(loop); k += 0.016;
      const t = at(posRef.current); cur.lerp(t, 0.06);
      pawn.position.set(cur.x, Math.abs(Math.sin(k * 6)) * 0.06 + (cur.distanceTo(t) > 0.15 ? Math.abs(Math.sin(k * 10)) * 0.5 : 0), cur.z);
      if (!drag) yaw += 0.0012;
      cam.position.set(Math.sin(yaw) * 12.5, 9.5, Math.cos(yaw) * 12.5); cam.lookAt(0, 0, 0);
      renderer.render(scene, cam);
    };
    loop();
    return () => {
      cancelAnimationFrame(raf); window.removeEventListener('pointerup', up);
      disposables.forEach((d) => d.dispose()); renderer.dispose(); renderer.domElement.remove();
    };
  }, []);
  return <div ref={ref} className="tab-board" role="img" aria-label={U.tabuleiroDica}><small className="tab-board-hint">{U.tabuleiroDica}</small></div>;
}

function Quiz({ q, onDone, extraOnWrong }: { q: Q; onDone: (r: { ok: boolean; first: boolean; tent: number }) => void; extraOnWrong?: React.ReactNode }) {
  const order = useMemo(() => shuffle(q.opts.map((_, i) => i)), [q]);
  const [bad, setBad] = useState<number[]>([]);
  const [okSel, setOkSel] = useState<number | null>(null);
  const [fail, setFail] = useState(false);
  const pick = (i: number) => {
    if (okSel !== null || fail) return;
    if (i === q.ans) { setOkSel(i); return; }
    const nb = [...bad, i]; setBad(nb);
    if (nb.length >= 2) setFail(true);
  };
  const tent = bad.length + (okSel !== null ? 1 : 0);
  return (
    <div className="col" style={{ gap: 8 }}>
      <h3 style={{ margin: 0 }}>{q.q}</h3>
      {order.map((i) => (
        <button key={i} className="btn light" disabled={okSel !== null || fail || bad.includes(i)}
          style={i === okSel ? { background: BLUE, color: '#fff' } : bad.includes(i) ? { background: RED, color: '#fff', opacity: 0.8 } : undefined}
          onClick={() => pick(i)}>{q.opts[i]}</button>
      ))}
      {bad.length > 0 && okSel === null && !fail && <div className="notice dark small"><b>{U.erro}</b>{extraOnWrong}</div>}
      {fail && <div className="notice dark small"><b>{U.erroFinal}</b>{extraOnWrong}<div>✔ {q.opts[q.ans]}</div></div>}
      {okSel !== null && <div className="notice dark small"><b>✅ {U.acerto}</b></div>}
      {(okSel !== null || fail) && <button className="btn yellow" onClick={() => onDone({ ok: okSel !== null, first: okSel !== null && bad.length === 0, tent: Math.max(1, tent) })}>{U.proxima}</button>}
    </div>
  );
}

function Panel({ cash, hold, mode }: { cash: number; hold: Record<string, Hold>; mode: Mode }) {
  const tot = Object.values(hold).reduce((s, h) => s + h.val, 0) + cash;
  void mode;
  return (
    <div className="tab-panel" aria-live="polite">
      <div className="row" style={{ justifyContent: 'space-between' }}><span>💰 {U.saldo}</span><b>{brl(cash)}</b></div>
      <div className="tab-hold">
        {Object.keys(hold).filter((k) => hold[k].val > 0.5).length === 0 && <small className="muted">{U.carteiraVazia}</small>}
        {T.ativos.filter((a) => hold[a.id]?.val > 0.5).map((a) => {
          const h = hold[a.id]; const v = (h.val / h.cost - 1) * 100;
          return <div key={a.id} className="tab-hrow"><span>{a.icone} {a.nome}</span><span>{brl(h.val)}</span><b style={{ color: tone(v) }}>{pct(v)}</b></div>;
        })}
      </div>
      <div className="row" style={{ justifyContent: 'space-between' }}><small>{U.total}</small><b>{brl(tot)}</b></div>
    </div>
  );
}

let fichaN = 0;
export default function Tabuleiro({ onExit }: { onExit: () => void }) {
  const [screen, setScreen] = useState<'modo' | 'menu' | 'perfil' | 'pre' | 'jogo' | 'glossario' | 'cartoes' | 'pos' | 'explica' | 'final'>('modo');
  const [mode, setMode] = useState<Mode>('adulto');
  const [pAns, setPAns] = useState<number[]>([]);
  const [pre, setPre] = useState<boolean[]>([]);
  const [post, setPost] = useState<boolean[]>([]);
  const [tIdx, setTIdx] = useState(0);
  const [r, setR] = useState(0);
  const [step, setStep] = useState<'teach' | 'quiz' | 'market' | 'sim'>('teach');
  const [cash, setCash] = useState(0);
  const [hold, setHold] = useState<Record<string, Hold>>({});
  const [metrics, setMetrics] = useState<Record<string, Metric>>({});
  const [outcome, setOutcome] = useState<{ happened: boolean; ef: Record<string, number> } | null>(null);
  const [worst, setWorst] = useState(0);
  const [text, setText] = useState('');
  const [checked, setChecked] = useState(false);
  const [diff, setDiff] = useState('');
  const [adj, setAdj] = useState('');
  const [copied, setCopied] = useState(false);
  const t0 = useRef(Date.now());
  const roundT0 = useRef(Date.now());
  const paid = useRef(false);
  const [code, setCode] = useState('');
  const lm = <K extends keyof typeof T.lina>(k: K) => T.lina[k][mode];

  const tests = useMemo(() => T.conceitos.map((c) => c.teste), []);
  const profileScore = pAns.reduce((s, a, i) => s + (T.perfil.perguntas[i]?.opts[a]?.p ?? 0), 0);
  const faixa = T.perfil.faixas.find((f) => profileScore <= f.max) ?? T.perfil.faixas[0];
  const round = T.rodadas[Math.min(r, TOTAL - 1)];
  const concept = 'conceito' in round && round.conceito ? T.conceitos.find((c) => c.id === round.conceito)! : null;
  const card = 'cartao' in round && round.cartao ? (T.cartoes as Record<string, typeof T.cartoes.cen1>)[round.cartao] : null;
  const ev = (T.eventos as Record<string, { titulo: string; texto: string; p: number; ef: Record<string, number[]>; porque: string }>)[round.evento];

  const buy = (id: string, v: number) => { if (cash < v) return; setCash((c) => c - v); setHold((h) => ({ ...h, [id]: { cost: (h[id]?.cost ?? 0) + v, val: (h[id]?.val ?? 0) + v } })); };
  const sell = (id: string, f: number) => {
    const h = hold[id]; if (!h) return;
    setCash((c) => c + h.val * f);
    setHold((x) => ({ ...x, [id]: { cost: h.cost * (1 - f), val: h.val * (1 - f) } }));
  };
  const simulate = () => {
    const happened = Math.random() < ev.p; const ef: Record<string, number> = {};
    const nh: Record<string, Hold> = {};
    for (const a of T.ativos) { const e = ev.ef[a.id]; const pc = happened ? e[0] : e[1]; ef[a.id] = pc; const h = hold[a.id]; if (h) nh[a.id] = { cost: h.cost, val: h.val * (1 + pc / 100) }; }
    setHold((h) => ({ ...h, ...nh })); setOutcome({ happened, ef });
    for (const a of T.ativos) { const h = nh[a.id]; if (h && h.val > 0.5) setWorst((w) => Math.min(w, (h.val / h.cost - 1) * 100)); }
    setStep('sim');
  };
  const startGame = () => { setR(0); setStep('teach'); setCash(0); setHold({}); setMetrics({}); setWorst(0); roundT0.current = Date.now(); setScreen('jogo'); };
  const finishQuiz = (res: { ok: boolean; first: boolean; tent: number }) => {
    const key = concept ? concept.id : String(round.cartao);
    setMetrics((m) => ({ ...m, [key]: { tent: res.tent, ok1: res.first, ms: Date.now() - roundT0.current } }));
    const rw = T.recompensas; setCash((c) => c + (res.first ? rw.primeira : res.ok ? rw.segunda : rw.erro)); setStep('market');
  };
  const nextRound = () => { setOutcome(null); if (r + 1 >= TOTAL) { setTIdx(0); setScreen('pos'); } else { setR(r + 1); setStep('teach'); roundT0.current = Date.now(); } };
  const reward = (m?: Metric) => (m ? (m.ok1 ? T.recompensas.primeira : m.tent > 1 ? T.recompensas.segunda : T.recompensas.erro) : 0);

  useEffect(() => {
    if (screen === 'final' && !paid.current) { paid.current = true; fichaN += 1; earn(150, 'Tabuleiro do Investidor concluído'); }
    if (screen === 'final' && !code) { let n = 1; try { n = (parseInt(localStorage.getItem('iw-ficha') ?? '0', 10) || 0) + 1; localStorage.setItem('iw-ficha', String(n)); } catch { n = fichaN; } setCode(`P${String(n).padStart(2, '0')}`); }
  }, [screen, code]);

  const shell = (children: React.ReactNode, showPanel = false) => (
    <div className="tab-root">
      <div className="tab-head"><b>{T.titulo}</b><small>{T.aviso}</small></div>
      {showPanel && <Panel cash={cash} hold={hold} mode={mode} />}
      {children}
    </div>
  );
  const linaSay = (k: 'acertou' | 'errou' | 'boasVindas' | 'final') => <div className="tab-lina"><LinaImg src="/lina/lina2.png" /><div className="tab-bubble"><b>Lina</b><br />{lm(k)}</div></div>;

  if (screen === 'modo') return shell(
    <div className="panel col" style={{ gap: 10 }}>
      {linaSay('boasVindas')}
      <h3 style={{ margin: 0 }}>{U.escolhaModo}</h3>
      {(['adulto', 'teen'] as Mode[]).map((m) => (
        <button key={m} className={`btn ${mode === m ? 'yellow' : 'light'}`} onClick={() => setMode(m)}><b>{T.modos[m].nome}</b><br /><small>{T.modos[m].desc}</small></button>
      ))}
      <button className="btn yellow big" onClick={() => { t0.current = Date.now(); setScreen('menu'); }}>{U.comecar}</button>
      <button className="btn ghost" onClick={onExit}>{U.menuSair}</button>
    </div>
  );

  if (screen === 'menu') return shell(
    <div className="panel col" style={{ gap: 8 }}>
      <h3 style={{ margin: 0 }}>{U.menuTitulo}</h3>
      <button className="btn light" onClick={() => { setPAns([]); setTIdx(0); setScreen('perfil'); }}>🧭 {U.menuPerfil}</button>
      <button className="btn yellow" onClick={() => { setPre([]); setTIdx(0); setScreen('pre'); }}>🎲 {U.menuJogar}</button>
      <button className="btn light" onClick={() => setScreen('glossario')}>📖 {U.menuGlossario}</button>
      <button className="btn light" onClick={() => setScreen('cartoes')}>🃏 {U.menuCartoes}</button>
      <button className="btn ghost" onClick={onExit}>{U.menuSair}</button>
    </div>
  );

  if (screen === 'perfil') {
    const qs = T.perfil.perguntas;
    if (tIdx >= qs.length) return shell(
      <div className="panel col" style={{ gap: 8 }}>
        <h3 style={{ margin: 0 }}>{U.perfilResultado}: <span style={{ color: BLUE }}>{faixa.nome}</span></h3>
        <div>{profileScore} {U.pontos}</div>
        <p>{faixa.desc}</p>
        <small className="muted">{T.perfil.intro}</small>
        <button className="btn yellow" onClick={() => setScreen('menu')}>{U.voltarMenu}</button>
      </div>
    );
    const q = qs[tIdx];
    return shell(
      <div className="panel col" style={{ gap: 8 }}>
        <small className="muted">{U.perfilTitulo} · {fill(U.perfilNota, { n: tIdx + 1, total: qs.length })}</small>
        <h3 style={{ margin: 0 }}>{q.q}</h3>
        {q.opts.map((o, i) => <button key={o.t} className="btn light" onClick={() => { setPAns((a) => { const n = [...a]; n[tIdx] = i; return n; }); setTIdx(tIdx + 1); }}>{o.t}</button>)}
      </div>
    );
  }

  if (screen === 'pre' || screen === 'pos') {
    const isPre = screen === 'pre'; const arr = isPre ? pre : post; const setArr = isPre ? setPre : setPost;
    if (tIdx >= tests.length) return shell(
      <div className="panel col" style={{ gap: 8 }}>
        <h3 style={{ margin: 0 }}>{isPre ? U.preTitulo : U.posTitulo}: {arr.filter(Boolean).length}/{tests.length}</h3>
        {isPre ? <button className="btn yellow" onClick={startGame}>{U.comecar}</button> : <button className="btn yellow" onClick={() => { setText(''); setChecked(false); setScreen('explica'); }}>{U.proxima}</button>}
      </div>
    );
    const base = tests[tIdx];
    return shell(
      <div className="panel col" style={{ gap: 8 }}>
        <h3 style={{ margin: 0 }}>{isPre ? U.preTitulo : U.posTitulo}</h3>
        <small className="muted">{tIdx === 0 ? (isPre ? U.preIntro : U.posIntro) : ''} {fill(U.pergunta, { n: tIdx + 1, total: tests.length })}</small>
        <TestQ key={`${screen}${tIdx}`} q={base} onPick={(ok) => { setArr((a) => { const n = [...a]; n[tIdx] = ok; return n; }); setTIdx(tIdx + 1); }} />
      </div>
    );
  }

  if (screen === 'glossario') return shell(
    <div className="panel col" style={{ gap: 8 }}>
      <h3 style={{ margin: 0 }}>{U.glossarioTitulo}</h3>
      {T.glossario.map((g) => (
        <div key={g.termo} className="notice dark small" style={{ textAlign: 'left' }}>
          <b>{g.termo}</b>: {g.explicacao}<br />
          <i>{U.glAnalogia}:</i> {g.analogia}<br />
          <i>{U.glLimite}:</i> {g.limite}<br />
          <i>{U.glFonte}:</i> {g.fonte}
        </div>
      ))}
      <button className="btn yellow" onClick={() => setScreen('menu')}>{U.voltarMenu}</button>
    </div>
  );

  if (screen === 'cartoes') return shell(
    <div className="panel col" style={{ gap: 8 }}>
      <h3 style={{ margin: 0 }}>{U.cartoesTitulo}</h3>
      <small className="muted">{U.cartaoNumeros}</small>
      {(['cen1', 'cen2', 'cen3'] as const).map((k) => <div key={k} className="notice dark small" style={{ textAlign: 'left' }}><b>{T.cartoes[k].titulo}</b><br />{T.cartoes[k].texto}<br /><i>{T.cartoes[k].porque}</i></div>)}
      <button className="btn yellow" onClick={() => setScreen('menu')}>{U.voltarMenu}</button>
    </div>
  );

  if (screen === 'explica') {
    const present = T.explicaChecklist.map((c) => c.kw.some((k) => text.toLowerCase().includes(k)));
    return shell(
      <div className="panel col" style={{ gap: 8 }}>
        <h3 style={{ margin: 0 }}>{U.explicaTitulo}</h3>
        <p>{U.explicaPergunta}</p>
        <textarea className="input" rows={5} value={text} placeholder={U.explicaPlaceholder} onChange={(e) => setText(e.target.value)} aria-label={U.explicaTitulo} />
        {!checked && <button className="btn yellow" disabled={text.trim().length < 10} onClick={() => setChecked(true)}>{U.explicaChecar}</button>}
        {checked && (
          <>
            {T.explicaChecklist.map((c, i) => <div key={c.t} style={{ color: present[i] ? BLUE : RED }}>{present[i] ? '✔' : '✖'} {c.t} ({present[i] ? U.explicaPresente : U.explicaFaltou})</div>)}
            <div className="notice dark small"><b>{U.explicaModelo}:</b> {T.explicaModelo}</div>
            <button className="btn yellow" onClick={() => setScreen('final')}>{U.proxima}</button>
          </>
        )}
      </div>
    );
  }

  if (screen === 'final') {
    const ms = Date.now() - t0.current; const mm = Math.floor(ms / 60000), ss = Math.floor((ms % 60000) / 1000);
    const preN = pre.filter(Boolean).length, posN = post.filter(Boolean).length;
    const weak = T.conceitos.filter((_, i) => !post[i]);
    const hs = Object.values(hold).filter((h) => h.cost > 0.5); const cVar = hs.length ? (hs.reduce((a, h) => a + h.val, 0) / hs.reduce((a, h) => a + h.cost, 0) - 1) * 100 : 0;
    const ficha = JSON.stringify({ codigo: code, modo: mode, tempo: fill(U.tempoMin, { m: mm, s: ss }), antes: pre, depois: post, perfil: faixa.nome, dificuldade: diff, ajuste: adj }, null, 2);
    return shell(
      <div className="panel col" style={{ gap: 8 }}>
        {linaSay('final')}
        <h3 style={{ margin: 0 }}>{U.finalTitulo}</h3>
        <div>{U.finalAntes}: <b>{preN}/{tests.length}</b> · {U.finalDepois}: <b>{posN}/{tests.length}</b> · {U.finalGanho}: <b style={{ color: tone(posN - preN) }}>{posN - preN > 0 ? '+' : ''}{posN - preN}</b></div>
        <div>{U.perfilResultado}: <b>{faixa.nome}</b>{pAns.length === 0 ? '' : ` (${profileScore} ${U.pontos})`}</div>
        <h4 style={{ margin: '6px 0 0' }}>{U.metricas}</h4>
        <table className="tab-table"><thead><tr><th>{U.colLicao}</th><th>{U.colTentativas}</th><th>{U.colAcertou}</th><th>{U.colTempo}</th></tr></thead>
          <tbody>{Object.entries(metrics).map(([k, m]) => { const c = T.conceitos.find((x) => x.id === k); const nm = c ? c.nome : (T.cartoes as Record<string, { titulo: string }>)[k]?.titulo ?? k; return <tr key={k}><td>{nm}</td><td>{m.tent}</td><td style={{ color: m.ok1 ? BLUE : RED }}>{m.ok1 ? U.sim : U.nao}</td><td>{Math.round(m.ms / 1000)}s</td></tr>; })}</tbody></table>
        <h4 style={{ margin: '6px 0 0' }}>{U.revisar}</h4>
        {weak.length === 0 ? <div>{U.nadaRevisar}</div> : weak.map((c) => <div key={c.id} className="notice dark small" style={{ textAlign: 'left' }}><b>{c.icone} {c.nome}</b>: {c.simples[mode]}</div>)}
        <h4 style={{ margin: '6px 0 0' }}>{U.diversificacao}</h4>
        <div className="small">{Object.values(hold).filter((h) => h.cost > 0).length === 0 ? U.semHistorico : fill(U.melhorPior, { p: worst.toFixed(1).replace('.', ','), c: cVar.toFixed(1).replace('.', ',') })}</div>
        <Panel cash={cash} hold={hold} mode={mode} />
        <h4 style={{ margin: '6px 0 0' }}>{U.fichaTitulo}</h4>
        <small className="muted">{U.fichaAviso}</small>
        <div>{U.fichaCodigo}: <b>{code}</b> · {fill(U.tempoMin, { m: mm, s: ss })}</div>
        <input className="input" placeholder={U.fichaDificuldade} value={diff} onChange={(e) => setDiff(e.target.value)} aria-label={U.fichaDificuldade} />
        <input className="input" placeholder={U.fichaAjuste} value={adj} onChange={(e) => setAdj(e.target.value)} aria-label={U.fichaAjuste} />
        <button className="btn light" onClick={() => { navigator.clipboard?.writeText(ficha).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1800); }).catch(() => undefined); }}>{copied ? U.fichaCopiada : U.fichaCopiar}</button>
        <button className="btn yellow" onClick={() => { paid.current = false; setCode(''); setScreen('menu'); }}>{U.jogarDeNovo}</button>
        <button className="btn ghost" onClick={onExit}>{U.menuSair}</button>
      </div>
    );
  }

  // ===== jogo =====
  const teachText = concept
    ? <>
        <h3 style={{ margin: 0 }}>{concept.icone} {concept.nome}</h3>
        {pre[T.conceitos.indexOf(concept)] === false && <div className="notice dark small"><b>{U.reforcoPre}</b> {concept.simples[mode]}</div>}
        <p>{concept.explica[mode]}</p>
        <div className="notice dark small" style={{ textAlign: 'left' }}><b>{U.analogia}:</b> {concept.analogia[mode]}</div>
        <div className="notice dark small" style={{ textAlign: 'left' }}><b>{U.exemplo}:</b> {concept.exemplo[mode]}</div>
        <div className="notice dark small" style={{ textAlign: 'left' }}><b>{U.naoGarante}:</b> {concept.naoGarante}</div>
      </>
    : card && <><h3 style={{ margin: 0 }}>🃏 {card.titulo}</h3><p>{card.texto}</p><small className="muted">{U.cartaoNumeros}</small></>;
  const quizQ: Q | null = concept ? { q: concept.licao.q, opts: concept.licao.opts, ans: concept.licao.ans } : card ? { q: card.q, opts: card.opts, ans: card.ans } : null;
  const reforco = concept ? concept.simples[mode] : card?.porque ?? '';

  return shell(
    <div className="col" style={{ gap: 8 }}>
      <Board3D pos={step === 'teach' || step === 'quiz' ? r : Math.min(r + 1, 11)} />
      <div className="panel col" style={{ gap: 8 }}>
        <small className="muted">{fill(U.rodada, { n: r + 1, total: TOTAL })}</small>
        {step === 'teach' && (<>{teachText}<button className="btn yellow" onClick={() => setStep('quiz')}>{U.seguir}</button></>)}
        {step === 'quiz' && quizQ && (<>
          <b>{U.quiz}</b>
          <Quiz q={quizQ} onDone={finishQuiz} extraOnWrong={<div style={{ marginTop: 4 }}><b>{U.reforco}:</b> {reforco}<br />{lm('errou')}</div>} />
        </>)}
        {step === 'market' && (<>
          <div className="notice dark small"><b>✅ {fill(U.recompensa, { v: brl(reward(metrics[concept ? concept.id : String(round.cartao)])) })}</b></div>
          <h3 style={{ margin: 0 }}>{U.mercado}</h3>
          <div className="notice dark small" style={{ textAlign: 'left' }}><b>{U.evento}: {ev.titulo}</b><br />{ev.texto}<br /><small>{fill(U.chanceEvento, { p: Math.round(ev.p * 100) })}</small></div>
          {T.ativos.map((a) => {
            const h = hold[a.id]; const has = !!h && h.val > 0.5;
            return (
              <div key={a.id} className="tab-asset">
                <div><b>{a.icone} {a.nome}</b><br /><small className="muted">{a.tipo}</small></div>
                <div className="tab-actions">
                  {T.compras.map((v) => <button key={v} className="btn sm light" disabled={cash < v} title={cash < v ? U.semSaldo : ''} onClick={() => buy(a.id, v)}>{U.comprar} {brl(v)}</button>)}
                  {has && <><button className="btn sm ghost" onClick={() => sell(a.id, 0.5)}>{U.venderMetade}</button><button className="btn sm ghost" onClick={() => sell(a.id, 1)}>{U.vender}</button></>}
                </div>
              </div>
            );
          })}
          <button className="btn yellow big" onClick={simulate}>{U.simular}</button>
        </>)}
        {step === 'sim' && outcome && (<>
          <h3 style={{ margin: 0 }}>{U.resultadoRodada}: <span style={{ color: outcome.happened ? BLUE : RED }}>{outcome.happened ? U.aconteceu : U.naoAconteceu}</span></h3>
          <div className="notice dark small" style={{ textAlign: 'left' }}>{ev.porque}</div>
          {T.ativos.map((a) => <div key={a.id} className="tab-hrow"><span>{a.icone} {a.nome}</span><b style={{ color: tone(outcome.ef[a.id]) }}>{pct(outcome.ef[a.id])}</b></div>)}
          <button className="btn yellow big" onClick={nextRound}>{r + 1 >= TOTAL ? U.irParaTeste : U.proximaRodada}</button>
        </>)}
      </div>
    </div>,
    step === 'market' || step === 'sim'
  );
}

function TestQ({ q, onPick }: { q: Q; onPick: (ok: boolean) => void }) {
  const order = useMemo(() => shuffle(q.opts.map((_, i) => i)), [q]);
  return <div className="col" style={{ gap: 8 }}><h3 style={{ margin: 0 }}>{q.q}</h3>{order.map((i) => <button key={i} className="btn light" onClick={() => onPick(i === q.ans)}>{q.opts[i]}</button>)}</div>;
}
