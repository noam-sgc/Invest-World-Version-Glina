import { useMemo, useState } from 'react';
import { MultiLine } from './Charts';
import LinaVideo from './LinaVideo';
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

/** evolução ano a ano (aportes mensais, rebalanceando para manter a divisão escolhida) */
function path(start: number, monthly: number, pctUsd: number, real: number, dolar: number): number[] {
  const w = pctUsd / 100;
  const r = (1 - w) * real + w * dolar; // retorno anual da carteira na divisão escolhida
  const m = Math.pow(1 + r, 1 / 12) - 1;
  const out = [start];
  let v = start;
  for (let y = 1; y <= YEARS; y++) {
    for (let k = 0; k < 12; k++) v = v * (1 + m) + monthly;
    out.push(v);
  }
  return out;
}

export default function DiversifySim() {
  const escola = useLearn((s) => s.escola);
  const [start, setStart] = useState(escola ? 500 : 1000);
  const [monthly, setMonthly] = useState(escola ? 30 : 100);
  const [pct, setPct] = useState(50);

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
          <button key={p.pct} className={`btn sm ${pct === p.pct ? 'yellow' : 'light'}`} aria-pressed={pct === p.pct} onClick={() => setPct(p.pct)}>{p.label}</button>
        ))}
      </div>
      <label className="col small" style={{ gap: 2 }}>
        Ou escolha a sua divisão: <b>{100 - pct}% em real · {pct}% em dólar</b>
        <input type="range" min={0} max={100} step={10} value={pct} onChange={(e) => setPct(+e.target.value)} aria-label="Porcentagem em dólar" />
      </label>

      <div>
        <div className="small bold">Sua escolha ano a ano, nos 3 cenários</div>
        <div style={{ maxWidth: 520, margin: '0 auto' }}>
          <MultiLine series={SCEN.map((s, k) => ({ data: mine[k], color: s.color, label: s.label }))} height={150} format={brl} />
          <div className="row small muted" style={{ justifyContent: 'space-between' }}><span>hoje</span><span>5 anos</span><span>10 anos</span></div>
        </div>
        <div className="div-legend">
          {SCEN.map((s, k) => <span key={s.id}><i style={{ background: s.color }} />{s.label}: <b>{brl(mine[k][YEARS])}</b></span>)}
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
