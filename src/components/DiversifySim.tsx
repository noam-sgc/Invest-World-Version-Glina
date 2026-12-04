import { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import LinaVideo from './LinaVideo';
import Stage3D, { coinStack, grow, label3, m3 } from './Sim3D';
import { useLearn } from '../store/learn';

/**
 * Simulador de diversificação: guardar tudo em real, tudo em dólar ou dividir,
 * e ver o resultado em 10 anos em três cenários possíveis para o Brasil.
 * Os valores são em poder de compra (já descontada a inflação brasileira) e são hipotéticos.
 */
const SCEN = [
  { id: 'bem', label: '🇧🇷 Brasil vai bem', color: '#16a34a', real: 0.05, dolar: 0.01, why: 'juros bons no Brasil e o real se fortalece; o dólar perde valor em reais' },
  { id: 'meio', label: '⚖️ Meio-termo', color: '#f59e0b', real: 0.04, dolar: 0.045, why: 'o Brasil cresce devagar e o dólar sobe um pouco por ano' },
  { id: 'crise', label: '🌪️ Brasil em crise', color: '#dc2626', real: -0.01, dolar: 0.1, why: 'a inflação come o rendimento em reais e o dólar dispara' },
] as const;
const YEARS = 10;
const PRESETS = [
  { pct: 0, label: '🇧🇷 Tudo em real' },
  { pct: 50, label: '🧺 Dividir 50/50' },
  { pct: 100, label: '🇺🇸 Tudo em dólar' },
];
const brl = (v: number) => `R$ ${Math.round(v).toLocaleString('pt-BR')}`;

/** evolução ano a ano: a parte em real e a parte em dólar crescem cada uma no seu ritmo (aportes divididos na mesma proporção) */
function parts(start: number, monthly: number, pctUsd: number, real: number, dolar: number): { r: number[]; d: number[] } {
  const w = pctUsd / 100;
  const mr = Math.pow(1 + real, 1 / 12) - 1;
  const md = Math.pow(1 + dolar, 1 / 12) - 1;
  let vr = start * (1 - w), vd = start * w;
  const r = [vr], d = [vd];
  for (let y = 1; y <= YEARS; y++) {
    for (let k = 0; k < 12; k++) { vr = vr * (1 + mr) + monthly * (1 - w); vd = vd * (1 + md) + monthly * w; }
    r.push(vr); d.push(vd);
  }
  return { r, d };
}
function path(start: number, monthly: number, pctUsd: number, real: number, dolar: number): number[] {
  const { r, d } = parts(start, monthly, pctUsd, real, dolar);
  return r.map((v, i) => v + d[i]);
}

/** Cena 3D: uma fileira de pilhas de moedas por cenário, ano a ano (verde = parte em real, azul = parte em dólar) */
function DiversifyScene3D({ data, year, drawn }: { data: { r: number[]; d: number[] }[]; year: number; drawn: number | null }) {
  const max = Math.max(...data.map((x) => x.r[YEARS] + x.d[YEARS]), ...data.flatMap((x) => x.r.map((v, i) => v + x.d[i])), 1);
  return (
    <Stage3D
      label={`Pilhas de moedas dos três cenários até o ano ${year}: verde é a parte em real e azul a parte em dólar`}
      deps={[data.map((x) => `${Math.round(x.r[YEARS])}-${Math.round(x.d[YEARS])}`).join(), year, drawn]}
      camera={[0, 8.5, 13]}
      target={[0.6, 1.2, 0]}
      height={340}
      build={({ group, onFrame }) => {
        const H = 3.4;
        const items: { o: THREE.Object3D; d: number }[] = [];
        let marker: THREE.Object3D | null = null;
        let markerY = 0;
        SCEN.forEach((sc, ri) => {
          const z = -2.6 + ri * 2.6;
          const lane = new THREE.Mesh(new THREE.BoxGeometry(13.4, 0.06, 1.7), m3(drawn === null || drawn === ri ? sc.color : '#cbd5e1', 0, 0.8));
          lane.position.set(0.8, 0.03, z);
          lane.receiveShadow = true;
          group.add(lane);
          for (let y = 0; y <= year; y++) {
            const x = -5 + y;
            const hr = (data[ri].r[y] / max) * H, hd = (data[ri].d[y] / max) * H;
            const col = new THREE.Group();
            const cr = coinStack(hr, '#22c55e', 0.3, 'R');
            col.add(cr);
            if (hd > 0.01) { const cd = coinStack(hd, '#3b82f6', 0.3, '$'); cd.position.y = Math.max(0.1, hr); col.add(cd); }
            col.position.set(x, 0.06, z);
            group.add(col);
            items.push({ o: col, d: y === year ? 0.05 : 0 });
          }
          const name = label3(sc.label.replace(/^\S+\s/, ''), { bg: sc.color, color: '#fff', size: 0.5 });
          name.position.set(-7.4, 0.5, z);
          group.add(name);
          const v = data[ri].r[year] + data[ri].d[year];
          const tag = label3(brl(v), { bg: '#ffffff', size: 0.5 });
          tag.position.set(6.6, 0.5, z);
          group.add(tag);
          if (drawn === ri) {
            const cone = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.7, 20), m3('#facc15', 0.3, 0.4));
            cone.rotation.x = Math.PI;
            cone.position.set(-5 + year, (v / max) * H + 0.9, z);
            group.add(cone);
            marker = cone;
            markerY = cone.position.y;
          }
        });
        const yl = label3(`ano ${year}`, { bg: '#0f172a', color: '#facc15', size: 0.42 });
        yl.position.set(-5 + year, 0.3, 4.2);
        group.add(yl);
        onFrame((t) => {
          items.forEach(({ o, d }) => (d ? grow(o, t, d, 0.5) : undefined));
          if (marker) { marker.position.y = markerY + Math.sin(t * 4) * 0.25; marker.rotation.y = t * 2; }
        });
      }}
    />
  );
}

export default function DiversifySim() {
  const escola = useLearn((s) => s.escola);
  const [start, setStart] = useState(escola ? 500 : 1000);
  const [monthly, setMonthly] = useState(escola ? 30 : 100);
  const [pct, setPct] = useState(50);
  const [year, setYear] = useState(YEARS);
  const [play, setPlay] = useState(false);
  const [drawn, setDrawn] = useState<number | null>(null);
  // ▶ passar os 10 anos: o tempo anda um ano a cada 0,7 s
  useEffect(() => {
    if (!play) return;
    if (year >= YEARS) { setPlay(false); return; }
    const t = setTimeout(() => setYear((y) => y + 1), 700);
    return () => clearTimeout(t);
  }, [play, year]);
  const sceneData = useMemo(() => SCEN.map((s) => parts(start, monthly, pct, s.real, s.dolar)), [start, monthly, pct]);

  const mine = useMemo(() => SCEN.map((s) => path(start, monthly, pct, s.real, s.dolar)), [start, monthly, pct]);
  const rows = useMemo(() => {
    const opts = PRESETS.some((p) => p.pct === pct) ? PRESETS : [...PRESETS, { pct, label: `🎚️ Sua divisão (${100 - pct}% real / ${pct}% dólar)` }].sort((a, b) => a.pct - b.pct);
    return opts.map((o) => {
      const end = SCEN.map((s) => path(start, monthly, o.pct, s.real, s.dolar)[YEARS]);
      return { ...o, end, worst: Math.min(...end), best: Math.max(...end) };
    });
  }, [start, monthly, pct]);
  const invested = start + monthly * 12 * YEARS;
  const me = rows.find((r) => r.pct === pct)!;
  const safest = rows.reduce((a, b) => (b.best - b.worst < a.best - a.worst ? b : a));
  const bestWorst = rows.reduce((a, b) => (b.worst > a.worst ? b : a));

  const lina =
    pct === 0
      ? `Tudo em real vai muito bem se o Brasil for bem, mas numa crise o seu dinheiro perde força: no pior cenário você termina com ${brl(me.worst)}.`
      : pct === 100
        ? `Tudo em dólar te protege numa crise no Brasil, mas se o real se fortalecer você ganha pouco: no pior cenário termina com ${brl(me.worst)}.`
        : `Dividindo, você nunca fica com o melhor resultado, mas também nunca com o pior. A diferença entre o melhor e o pior cenário cai para ${brl(me.best - me.worst)}. Isso é diversificar!`;

  return (
    <div className="card-light col s3-card" style={{ gap: 10 }}>
      <h3 style={{ margin: 0 }}>🌎 Simulador de diversificação: real × dólar em 10 anos</h3>
      <p className="small" style={{ margin: 0 }}>
        {escola
          ? 'Você guardou um dinheiro da mesada e vai continuar guardando um pouco por mês. Melhor deixar tudo em real, tudo em dólar ou dividir? Ninguém sabe o futuro, então veja três cenários.'
          : 'Você tem um dinheiro guardado e vai continuar aplicando todo mês. Melhor deixar tudo em real, tudo em dólar ou dividir? Ninguém sabe o futuro, então veja três cenários.'}
      </p>

      <div className="row wrap" style={{ gap: 12 }}>
        <label className="col small" style={{ gap: 2 }}>
          {escola ? 'Quanto você já guardou' : 'Valor inicial'}: <b>{brl(start)}</b>
          <input type="range" min={100} max={10000} step={100} value={start} onChange={(e) => setStart(+e.target.value)} aria-label="Valor inicial" />
        </label>
        <label className="col small" style={{ gap: 2 }}>
          {escola ? 'Quanto guarda por mês' : 'Aporte por mês'}: <b>{brl(monthly)}</b>
          <input type="range" min={0} max={1000} step={10} value={monthly} onChange={(e) => setMonthly(+e.target.value)} aria-label="Aporte mensal" />
        </label>
      </div>

      <div className="div-opts" role="group" aria-label="Como guardar">
        {PRESETS.map((p) => (
          <button key={p.pct} className={`btn sm ${pct === p.pct ? 'yellow' : 'light'}`} aria-pressed={pct === p.pct} onClick={() => { setPct(p.pct); setDrawn(null); }}>{p.label}</button>
        ))}
      </div>
      <label className="col small" style={{ gap: 2 }}>
        Ou escolha a sua divisão: <b>{100 - pct}% em real · {pct}% em dólar</b>
        <input type="range" min={0} max={100} step={10} value={pct} onChange={(e) => setPct(+e.target.value)} aria-label="Porcentagem em dólar" />
      </label>

      <div className="col" style={{ gap: 6 }}>
        <div className="small bold">Sua escolha em 3D: cada fileira é um futuro possível · 🟢 parte em real · 🔵 parte em dólar</div>
        <DiversifyScene3D data={sceneData} year={year} drawn={drawn} />
        <div className="row wrap" style={{ gap: 8, justifyContent: 'center' }}>
          <button className="btn sm green" onClick={() => { setDrawn(null); setYear(0); setPlay(true); }}>▶ Passar os 10 anos</button>
          <label className="small row" style={{ gap: 6 }}>Ano <input type="range" min={0} max={YEARS} value={year} onChange={(e) => { setPlay(false); setYear(+e.target.value); }} aria-label="Ano" /> <b>{year}</b></label>
          <button className="btn sm yellow" onClick={() => { setPlay(false); setYear(YEARS); setDrawn(Math.floor(Math.random() * SCEN.length)); }}>🎲 Sortear o futuro</button>
        </div>
        {drawn !== null && (
          <div className="adapt-box" role="status" aria-live="polite">
            <b>🎲 Saiu: {SCEN[drawn].label}!</b>
            <p>Com a sua divisão você terminou com <b>{brl(mine[drawn][YEARS])}</b>. Tudo em real daria {brl(rows.find((r) => r.pct === 0)!.end[drawn])} e tudo em dólar {brl(rows.find((r) => r.pct === 100)!.end[drawn])}. Ninguém escolhe o futuro: por isso vale pensar no pior cenário antes de decidir.</p>
          </div>
        )}
        <div className="div-legend" style={{ justifyContent: 'center' }}>
          {SCEN.map((s, k) => <span key={s.id}><i style={{ background: s.color }} />{s.label}: <b>{brl(mine[k][year])}</b></span>)}
        </div>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table className="div-table">
          <thead>
            <tr><th>Em 10 anos</th>{SCEN.map((s) => <th key={s.id}>{s.label}</th>)}<th>Pior × melhor</th></tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.pct} className={r.pct === pct ? 'me' : ''}>
                <td>{r.label}</td>
                {r.end.map((v, k) => <td key={k} style={{ color: v === r.worst ? '#dc2626' : v === r.best ? '#16a34a' : undefined }}>{brl(v)}</td>)}
                <td>{brl(r.best - r.worst)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="tiny muted">Você colocou {brl(invested)} no total. Valores em poder de compra de hoje (já descontada a inflação).</div>
      </div>

      <div className="row" style={{ gap: 10, alignItems: 'flex-end' }}>
        <div style={{ width: 70, flex: '0 0 70px' }}><LinaVideo clip="busto" alt="Lina" /></div>
        <div className="adapt-box grow" role="status" aria-live="polite">
          <b>Lina</b>
          <p>{lina}</p>
          <p className="small">
            Quem fica com <b>o menor "pior resultado"</b>: {bestWorst.label}. Quem tem <b>a menor diferença</b> entre o melhor e o pior cenário: {safest.label}.
          </p>
        </div>
      </div>

      <details className="small">
        <summary>Como os cenários foram montados?</summary>
        <ul style={{ margin: '6px 0' }}>
          {SCEN.map((s) => <li key={s.id}><b>{s.label}:</b> em real {Math.round(s.real * 1000) / 10}% ao ano; em dólar {Math.round(s.dolar * 1000) / 10}% ao ano (em reais), porque {s.why}.</li>)}
        </ul>
        São números hipotéticos e redondos, só para comparar. Não são previsão nem recomendação, e o caminho de verdade tem altos e baixos no meio. Lá fora ainda existem custos de câmbio e impostos.
      </details>
    </div>
  );
}
