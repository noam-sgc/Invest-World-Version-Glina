import { useState } from 'react';
import { GLOSSARY_PLUS, KEY_QUESTION, REFERENCES, SCENARIOS, TARGET_SENTENCES, type ScenarioCard } from '../data/hackathon';
import { CONCEPT_LABEL } from '../lume/quiz';
import { useGame } from '../store/game';
import { fichasCsv, useFichas, type Ficha } from '../store/fichas';
import { money } from '../utils';

/**
 * Material do desafio "Meu primeiro investimento internacional", agora dentro dos módulos da Biblioteca.
 * Cada parte é uma região com título, para facilitar a navegação com teclado e leitores de tela.
 */
export function DesafioBasico() {
  return (
    <div className="col" style={{ gap: 16 }}>
      <section aria-labelledby="d-intro" className="card-light col" style={{ gap: 6 }}>
        <h2 id="d-intro" style={{ margin: 0 }}>🌍 Meu primeiro investimento internacional</h2>
        <p className="small" style={{ margin: 0 }}>
          Objetivo: transformar cinco conceitos financeiros (cota, tokenização, carteira, registro e risco) em decisões que uma pessoa iniciante consiga explicar com suas próprias palavras. Trilha
          curta de cerca de 15 minutos: <b>situação do dia a dia → escolha → consequência → explicação</b>, com perguntas equivalentes antes e depois.
        </p>
        <p className="tiny muted" style={{ margin: 0 }}>Todos os números são inventados e apresentados como simulação. Pesquisa e revisão das fontes: 28/10/2026.</p>
      </section>
      <TargetSentences />
      <ScenarioCards />
      <KeyQuestionCard />
      <GlossaryPlus />
      <Fichas />
      <References />
    </div>
  );
}

export function TargetSentences() {
  return (
    <section aria-labelledby="d-frases" className="col" style={{ gap: 8 }}>
      <h2 id="d-frases">🎯 O que você deve conseguir dizer no final</h2>
      <p className="small muted" style={{ margin: 0 }}>Uma frase por conceito. Tente dizer com as suas palavras, sem decorar.</p>
      <ul className="grid c2" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {TARGET_SENTENCES.map((t) => (
          <li key={t.concept} className="card-light">
            <div className="bold">
              {t.icon} {t.concept}
            </div>
            <div className="small">“{t.sentence}”</div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function TokenLimits() {
  return (
    <section aria-labelledby="d-token" className="card-light col" style={{ gap: 6 }}>
      <h2 id="d-token">🪙 Três coisas diferentes: token, direitos e desempenho</h2>
      <ol className="small" style={{ margin: 0, paddingLeft: 20 }}>
        <li>
          <b>Representação digital (o token):</b> mostra que você tem algo registrado em um sistema.
        </li>
        <li>
          <b>Direitos (os documentos da oferta):</b> o que você realmente pode receber ou decidir está escrito nos documentos, não no token.
        </li>
        <li>
          <b>Desempenho (o investimento):</b> o valor sobe ou desce com o negócio, o mercado e o câmbio.
        </li>
      </ol>
      <div className="notice warn small">
        Ter um token <b>não impede perdas</b>, <b>não garante liquidez</b> (pode não ter comprador) e <b>não prova sozinho que o ativo existe</b>: é preciso verificar o emissor, a custódia e os documentos.
      </div>
    </section>
  );
}

function scenarioResult(c: ScenarioCard, start = 1000) {
  if (c.early) {
    const afterDiscount = start * (1 - c.early.discount);
    const gain = Math.max(0, afterDiscount - start);
    const tax = gain * c.early.tax;
    const fee = afterDiscount * c.early.fee;
    return { end: afterDiscount - tax - fee, lines: [`Desconto por vender antes: −${money(start * c.early.discount)}`, `Imposto sobre ganho: −${money(tax)}`, `Taxa: −${money(fee)}`] };
  }
  const usd = start / 5;
  const usdEnd = usd * (1 + c.assetUsd);
  const rate = 5 * (1 + c.fx);
  return { end: usdEnd * rate, lines: [`Em dólar siliciano: SD$ ${usd.toFixed(2)} → SD$ ${usdEnd.toFixed(2)} (${(c.assetUsd * 100).toFixed(0)}%)`, `Dólar Siliciano: 5,00 → ${rate.toFixed(2)} (${c.fx > 0 ? '+' : ''}${(c.fx * 100).toFixed(0)}%)`] };
}

export function ScenarioCards() {
  const [open, setOpen] = useState<Record<string, number>>({});
  return (
    <section aria-labelledby="d-cenarios" className="col" style={{ gap: 8 }}>
      <h2 id="d-cenarios">🃏 Cartões de cenário (simulação)</h2>
      <p className="small muted" style={{ margin: 0 }}>Leia a situação, faça sua escolha e só depois veja a consequência e a explicação.</p>
      <div className="grid c3">
        {SCENARIOS.map((c) => {
          const stage = open[c.id] ?? 0;
          const r = scenarioResult(c);
          return (
            <article key={c.id} className="card-light col" style={{ gap: 6 }} aria-labelledby={`sc-${c.id}`}>
              <h3 id={`sc-${c.id}`} style={{ margin: 0 }}>
                {c.icon} {c.title}
              </h3>
              <div className="tiny bold">SIMULAÇÃO · números inventados</div>
              <p className="small" style={{ margin: 0 }}>
                <b>Situação:</b> {c.setup}
              </p>
              {stage === 0 && (
                <div className="col" style={{ gap: 4 }}>
                  <div className="small bold">Sua escolha: o que acontece com o saldo na sua moeda?</div>
                  {['Aumenta', 'Diminui', 'Fica igual'].map((o) => (
                    <button key={o} className="btn sm light" onClick={() => setOpen({ ...open, [c.id]: 1 })}>
                      {o}
                    </button>
                  ))}
                </div>
              )}
              {stage >= 1 && (
                <>
                  <div className="small">
                    <b>Consequência:</b> 1.000 → <b>{r.end.toFixed(2)}</b> ({r.end >= 1000 ? 'ganho' : 'perda'} de {Math.abs(r.end - 1000).toFixed(2)})
                  </div>
                  <ul className="tiny" style={{ margin: 0, paddingLeft: 18 }}>
                    {r.lines.map((l) => (
                      <li key={l}>{l}</li>
                    ))}
                  </ul>
                  <div className="small">
                    <b>Explicação:</b> {c.lesson}
                  </div>
                  <div className="small">
                    <b>E a blockchain?</b> {c.blockchain}
                  </div>
                </>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}

export function KeyQuestionCard() {
  const [a1, setA1] = useState<number | null>(null);
  const [a2, setA2] = useState<number | null>(null);
  const [txt, setTxt] = useState('');
  const q = KEY_QUESTION;
  const Opt = ({ qq, sel, onSel }: { qq: typeof q.q1; sel: number | null; onSel: (k: number) => void }) => (
    <div className="col" style={{ gap: 4 }}>
      <div className="small bold">{qq.q}</div>
      {qq.options.map((o, k) => (
        <button key={k} className={`quiz-opt ${sel === null ? '' : k === qq.answer ? 'right' : k === sel ? 'wrong' : ''}`} disabled={sel !== null} onClick={() => onSel(k)}>
          {String.fromCharCode(65 + k)}) {o}
          {sel !== null && k === qq.answer && ' — ✓ correta'}
          {sel !== null && k === sel && k !== qq.answer && ' — ✗ sua resposta'}
        </button>
      ))}
      {sel !== null && <div className="small">💡 {qq.explanation}</div>}
    </div>
  );
  return (
    <section aria-labelledby="d-chave" className="card-light col" style={{ gap: 8 }}>
      <h2 id="d-chave">🔑 Uma pergunta que revela compreensão</h2>
      <p className="small" style={{ margin: 0 }}>{q.scenario}</p>
      <Opt qq={q.q1} sel={a1} onSel={setA1} />
      {a1 !== null && <Opt qq={q.q2} sel={a2} onSel={setA2} />}
      {a2 !== null && (
        <label className="field">
          Explique sua escolha com as suas palavras (opcional)
          <textarea className="input" rows={2} value={txt} maxLength={300} onChange={(e) => setTxt(e.target.value)} />
        </label>
      )}
    </section>
  );
}

export function GlossaryPlus() {
  return (
    <section aria-labelledby="d-glossario" className="col" style={{ gap: 8 }}>
      <h2 id="d-glossario">📖 Glossário com analogias e seus limites</h2>
      <div className="tbl-wrap card-light">
        <table className="tbl">
          <caption className="sr-only">Termo, explicação, analogia, limite da analogia e fonte</caption>
          <thead>
            <tr>
              <th scope="col">Termo</th>
              <th scope="col">Em uma frase</th>
              <th scope="col">Analogia</th>
              <th scope="col">Limite da analogia</th>
              <th scope="col">Fonte</th>
            </tr>
          </thead>
          <tbody>
            {GLOSSARY_PLUS.map((g) => (
              <tr key={g.term}>
                <th scope="row">{g.term}</th>
                <td>{g.phrase}</td>
                <td>{g.analogy}</td>
                <td>{g.limit}</td>
                <td>
                  <a href={g.source.url} target="_blank" rel="noreferrer">
                    {g.source.name}
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/** Fichas anônimas para quem aplica o teste com participantes. */
export function Fichas() {
  const { fichas, add, update, remove } = useFichas();
  const s = useGame();
  const conceptMap = (items?: { concept: string; ok: boolean }[]) =>
    Object.fromEntries((items ?? []).map((i) => [(CONCEPT_LABEL as Record<string, string>)[i.concept] ?? i.concept, i.ok ? 'certo' : 'errado']));
  const fromJourney = (): Omit<Ficha, 'code' | 'createdAt'> => ({
    minutes: s.journey.startedAtMs && s.journey.endedAtMs ? Math.round((s.journey.endedAtMs - s.journey.startedAtMs) / 60000) : null,
    pre: conceptMap(s.preTest?.items),
    post: conceptMap(s.postTest?.items),
    preScore: s.preTest ? `${s.preTest.correct}/${s.preTest.total}` : '',
    postScore: s.postTest ? `${s.postTest.correct}/${s.postTest.total}` : '',
    keyQuestion: s.journey.keyAnswers ? `${s.journey.keyAnswers.q1 ? 'certo' : 'errado'} / ${s.journey.keyAnswers.q2 ? 'certo' : 'errado'}` : '',
    explanation: s.journey.keyAnswers?.explanation ?? '',
    difficulty: '',
    adjustment: '',
    device: /Mobi|Android|iPhone/i.test(navigator.userAgent) ? 'celular' : 'computador',
  });
  const download = (name: string, text: string, type: string) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type }));
    a.download = name;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  return (
    <section aria-labelledby="d-fichas" className="card-light col" style={{ gap: 8 }}>
      <h2 id="d-fichas">📋 Fichas anônimas de teste (para quem aplica)</h2>
      <p className="small" style={{ margin: 0 }}>
        Uma ficha por participante, só com código (P01, P02…). <b>Não escreva nome nem informações financeiras de verdade.</b> Ao final da jornada curta, toque em “Nova ficha com esta jornada” para
        importar o tempo e os acertos antes/depois por conceito. Compare os erros por conceito, não só a pontuação total.
      </p>
      <div className="row wrap">
        <button className="btn sm yellow" onClick={() => add(fromJourney())}>
          ＋ Nova ficha com esta jornada
        </button>
        <button className="btn sm" disabled={!fichas.length} onClick={() => download('fichas-anonimas.csv', fichasCsv(fichas), 'text/csv')}>
          ⬇️ Baixar planilha (CSV)
        </button>
      </div>
      {fichas.map((f) => (
        <article key={f.code} className="card-light col" style={{ gap: 4, border: '2px solid #c7d2fe' }} aria-label={`Ficha ${f.code}`}>
          <div className="row">
            <h3 className="grow" style={{ margin: 0 }}>
              {f.code}
            </h3>
            <button className="btn xs red" onClick={() => remove(f.code)} aria-label={`Apagar ficha ${f.code}`}>
              Apagar
            </button>
          </div>
          <div className="small">
            ⏱️ Tempo: {f.minutes ?? '—'} min · Antes: {f.preScore || '—'} · Depois: {f.postScore || '—'} · Pergunta-chave: {f.keyQuestion || '—'} · {f.device}
          </div>
          {Object.keys(f.post).length > 0 && (
            <div className="tiny">
              {Object.keys({ ...f.pre, ...f.post }).map((c) => `${c}: ${f.pre[c] ?? '—'} → ${f.post[c] ?? '—'}`).join(' · ')}
            </div>
          )}
          {f.explanation && <div className="tiny">💬 “{f.explanation}”</div>}
          <label className="field">
            Dificuldade observada
            <input className="input" value={f.difficulty} onChange={(e) => update(f.code, { difficulty: e.target.value })} maxLength={200} />
          </label>
          <label className="field">
            Ajuste feito na explicação ou na tela
            <input className="input" value={f.adjustment} onChange={(e) => update(f.code, { adjustment: e.target.value })} maxLength={200} />
          </label>
        </article>
      ))}
    </section>
  );
}

export function References() {
  return (
    <section aria-labelledby="d-ref" className="card-light col" style={{ gap: 6 }}>
      <h2 id="d-ref">📚 Referências comentadas</h2>
      <ul className="small" style={{ margin: 0, paddingLeft: 18 }}>
        {REFERENCES.map((r) => (
          <li key={r.url}>
            <a href={r.url} target="_blank" rel="noreferrer">
              {r.name}
            </a>{' '}
            ({r.lang}) — {r.note}
          </li>
        ))}
      </ul>
      <div className="tiny muted">Termos para aprofundar: educação financeira, risco cambial, diversificação, teach-back, avaliação de aprendizagem, linguagem simples, acessibilidade cognitiva.</div>
    </section>
  );
}
