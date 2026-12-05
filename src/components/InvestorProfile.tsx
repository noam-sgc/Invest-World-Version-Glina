import { useState } from 'react';
import T from '../tabuleiro/textos.json';
import { useLearn } from '../store/learn';

const P = T.perfil;
type Perg = { q: string; opts: { t: string; p: number }[] };
/** Modo Escola: as mesmas três dimensões (risco, prazo e objetivo), com a vida de um adolescente */
const TEEN: Perg[] = [
  { q: 'Para que você está guardando dinheiro?', opts: [{ t: 'Faculdade ou meu futuro, daqui a muitos anos', p: 3 }, { t: 'Uma viagem ou um curso daqui a uns 2 anos', p: 2 }, { t: 'Um celular ou videogame no ano que vem', p: 1 }, { t: 'Um lanche ou um jogo neste mês', p: 0 }] },
  { q: 'Quanto tempo você consegue esperar sem mexer nesse dinheiro?', opts: [{ t: 'Mais de 5 anos', p: 3 }, { t: 'Entre 3 e 5 anos', p: 2 }, { t: 'Entre 1 e 3 anos', p: 1 }, { t: 'Menos de 1 ano', p: 0 }] },
  { q: 'Você acha que vai precisar tirar parte desse dinheiro antes do tempo?', opts: [{ t: 'Não', p: 3 }, { t: 'Só um pouquinho', p: 2 }, { t: 'Não tenho certeza', p: 1 }, { t: 'Sim, bastante', p: 0 }] },
  { q: 'Nos próximos anos, a sua mesada ou o dinheiro que você recebe (bico, presentes) deve…', opts: [{ t: 'Aumentar (vou começar estágio ou trabalho)', p: 3 }, { t: 'Ficar parecido', p: 2 }, { t: 'Diminuir', p: 0 }] },
  { q: 'De tudo o que você tem guardado, quanto colocaria nesse investimento?', opts: [{ t: 'Menos da metade', p: 3 }, { t: 'Entre metade e três quartos', p: 1 }, { t: 'Quase tudo', p: 0 }] },
  { q: 'Você tem um dinheiro separado para emergências (por exemplo, se o celular quebrar)?', opts: [{ t: 'Sim', p: 3 }, { t: 'Não', p: 0 }] },
  { q: 'No parque de diversões, qual brinquedo combina com o jeito que você quer investir?', opts: [{ t: 'Carrossel: nada de sustos', p: 0 }, { t: 'Roda-gigante: um friozinho de vez em quando', p: 2 }, { t: 'Montanha-russa: aguento descidas por um tempo', p: 4 }, { t: 'Montanha-russa radical: quero emoção para tentar ganhar mais', p: 6 }] },
  { q: 'Quanto você já sabe sobre investir?', opts: [{ t: 'Quase nada, estou começando', p: 0 }, { t: 'Já joguei simuladores e sei o básico', p: 2 }, { t: 'Já invisto com ajuda de um adulto e entendo os riscos', p: 4 }] },
];
const TEEN_DESC: Record<string, string> = {
  Conservador: 'Você é do time do carrossel: prefere segurança. Tudo bem! Seu dinheiro oscila menos, mas também cresce mais devagar.',
  Moderado: 'Você é da roda-gigante: aceita um friozinho na barriga em troca de chances de crescer mais, equilibrando segurança e risco.',
  Agressivo: 'Você curte a montanha-russa: aguenta descidas por mais tempo. Atenção: isso não é saber tudo do mercado, é aceitar mais risco.',
};
const maxOf = (qs: Perg[]) => qs.reduce((s, q) => s + Math.max(...q.opts.map((o) => o.p)), 0);
const ICON: Record<string, string> = { Conservador: '🛡️', Moderado: '⚖️', Agressivo: '🚀' };
const COLOR: Record<string, string> = { Conservador: '#16a34a', Moderado: '#f59e0b', Agressivo: '#dc2626' };

/** Questionário "Meu perfil de investidor" (antes ficava no Tabuleiro do Investidor). */
export default function InvestorProfile({ onSim, kids = false, onResult, skipIntro = false, goLabel, onGo, onBack }: { onBack?: () => void; onSim?: () => void; kids?: boolean; onResult?: (nome: string) => void; skipIntro?: boolean; goLabel?: string; onGo?: (nome: string) => void } = {}) {
  const escola = useLearn((s) => s.escola) || kids;
  const [ans, setAns] = useState<number[]>([]);
  const [i, setI] = useState(skipIntro ? 0 : -1); // -1 = apresentação
  const qs: Perg[] = escola ? TEEN : P.perguntas;
  const MAX = maxOf(qs);
  const score = ans.reduce((s, a, k) => s + (qs[k]?.opts[a]?.p ?? 0), 0);
  // as faixas valem para a pontuação máxima do questionário geral (28)
  const norm = (score * maxOf(P.perguntas)) / MAX;
  const faixa0 = P.faixas.find((f) => norm <= f.max) ?? P.faixas[0];
  const faixa = escola ? { ...faixa0, desc: TEEN_DESC[faixa0.nome] ?? faixa0.desc } : faixa0;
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
        <small className="muted">{qs.length} perguntas · cerca de 3 minutos{escola ? ' · 🎒 versão Modo Escola' : ''}</small>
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
        {onGo && <button className="btn yellow big block" onClick={() => onGo(faixa.nome)}>{goLabel ?? '✈️ Viajar'}</button>}
        <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
          <button className="btn yellow" onClick={restart}>↻ Refazer</button>
          <button className="btn ghost" onClick={() => { if (onBack) onBack(); else { setAns([]); setI(-1); } }}>← Voltar ao início</button>
          {onSim && <button className="btn green" onClick={onSim}>🌎 Se quiser, teste no simulador Real × Dólar</button>}
          {onResult && <button className="btn green" onClick={() => onResult(faixa.nome)}>{onGo ? '🧭 Ver minha orientação' : 'Continuar ➜'}</button>}
        </div>
      </section>
    );
  }

  const q = qs[i];
  return (
    <section className="ip-card col" aria-labelledby="ip-q">
      <div className="row" style={{ gap: 8 }}>
        {i > 0 ? <button className="btn sm ghost" onClick={() => setI(i - 1)}>← Anterior</button> : <button className="btn sm ghost" onClick={() => (onBack ? onBack() : setI(-1))}>← Início</button>}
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
