import { useState } from 'react';
import T from '../tabuleiro/textos.json';

const P = T.perfil;
const MAX = P.perguntas.reduce((s, q) => s + Math.max(...q.opts.map((o) => o.p)), 0);
const ICON: Record<string, string> = { Conservador: '🛡️', Moderado: '⚖️', Agressivo: '🚀' };
const COLOR: Record<string, string> = { Conservador: '#16a34a', Moderado: '#f59e0b', Agressivo: '#dc2626' };

/** Questionário "Meu perfil de investidor" (antes ficava no Tabuleiro do Investidor). */
export default function InvestorProfile() {
  const [ans, setAns] = useState<number[]>([]);
  const [i, setI] = useState(-1); // -1 = apresentação
  const qs = P.perguntas;
  const score = ans.reduce((s, a, k) => s + (qs[k]?.opts[a]?.p ?? 0), 0);
  const faixa = P.faixas.find((f) => score <= f.max) ?? P.faixas[0];
  const restart = () => { setAns([]); setI(0); };

  if (i < 0)
    return (
      <section className="ip-card col" aria-labelledby="ip-t">
        <div className="ip-hero" aria-hidden="true">🧭</div>
        <h2 id="ip-t" style={{ margin: 0 }}>Meu perfil de investidor</h2>
        <p className="small" style={{ margin: 0 }}>{P.intro}</p>
        <div className="ip-bands">
          {P.faixas.map((f) => <div key={f.nome} style={{ borderColor: COLOR[f.nome] }}><span>{ICON[f.nome]}</span><b>{f.nome}</b></div>)}
        </div>
        <small className="muted">{qs.length} perguntas · cerca de 3 minutos</small>
        <button className="btn yellow big" onClick={() => setI(0)}>Começar o questionário</button>
      </section>
    );

  if (i >= qs.length) {
    const pctPos = Math.min(100, (score / MAX) * 100);
    return (
      <section className="ip-card col" aria-labelledby="ip-r" aria-live="polite">
        <div className="ip-hero" aria-hidden="true">{ICON[faixa.nome]}</div>
        <small className="muted">Seu resultado</small>
        <h2 id="ip-r" style={{ margin: 0, color: COLOR[faixa.nome] }}>{faixa.nome}</h2>
        <div className="ip-gauge" aria-label={`${score} pontos de ${MAX}`}>
          <div className="ip-gauge-bar" />
          <span className="ip-gauge-pin" style={{ left: `${pctPos}%` }} />
          <div className="ip-gauge-leg"><span>🛡️ Conservador</span><span>⚖️ Moderado</span><span>🚀 Agressivo</span></div>
        </div>
        <div className="small">{score} pontos de {MAX}</div>
        <p style={{ margin: 0 }}>{faixa.desc}</p>
        <div className="notice dark small">Isto é um retrato das suas respostas de hoje, não uma recomendação. O perfil pode mudar com a idade, a renda e os seus objetivos.</div>
        <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
          <button className="btn yellow" onClick={restart}>↻ Refazer</button>
          <button className="btn ghost" onClick={() => setI(-1)}>← Voltar ao início</button>
        </div>
      </section>
    );
  }

  const q = qs[i];
  return (
    <section className="ip-card col" aria-labelledby="ip-q">
      <div className="row" style={{ gap: 8 }}>
        {i > 0 ? <button className="btn sm ghost" onClick={() => setI(i - 1)}>← Anterior</button> : <button className="btn sm ghost" onClick={() => setI(-1)}>← Início</button>}
        <span className="spacer" />
        <small className="muted">Pergunta {i + 1} de {qs.length}</small>
      </div>
      <div className="ip-progress"><span style={{ width: `${(i / qs.length) * 100}%` }} /></div>
      <h3 id="ip-q" style={{ margin: 0 }}>{q.q}</h3>
      <div className="col" style={{ gap: 6 }}>
        {q.opts.map((o, k) => (
          <button key={o.t} className={`btn light ip-opt ${ans[i] === k ? 'sel' : ''}`} onClick={() => { const n = [...ans]; n[i] = k; setAns(n); setI(i + 1); }}>
            {o.t}
          </button>
        ))}
      </div>
    </section>
  );
}
