import { useMemo, useState } from 'react';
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
      <ScenarioCards />
      <KeyQuestionCard />
      <GlossaryPlus />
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
  return { end: usdEnd * rate, lines: [`Em dólar: US$ ${usd.toFixed(2)} → US$ ${usdEnd.toFixed(2)} (${(c.assetUsd * 100).toFixed(0)}%)`, `Dólar: 5,00 → ${rate.toFixed(2)} (${c.fx > 0 ? '+' : ''}${(c.fx * 100).toFixed(0)}%)`] };
}

const CHOICES = ['Aumenta', 'Diminui', 'Fica igual'] as const;

/** Pergunta rápida do cartão (opções embaralhadas). */
function CardQuiz({ quiz }: { quiz: NonNullable<ScenarioCard['quiz']> }) {
  const order = useMemo(() => quiz.opts.map((_, i) => i).sort(() => Math.random() - 0.5), [quiz]);
  const [sel, setSel] = useState<number | null>(null);
  return (
    <div className="sc-quiz">
      <div className="small bold">🧠 {quiz.q}</div>
      {order.map((i) => (
        <button key={i} className={`btn sm light sc-opt ${sel !== null && i === quiz.ans ? 'ok' : sel === i ? 'bad' : ''}`} disabled={sel !== null} onClick={() => setSel(i)}>
          {quiz.opts[i]}
        </button>
      ))}
      {sel !== null && <div className="small">{sel === quiz.ans ? '✅ Isso mesmo!' : '❌ Não foi dessa vez.'} {quiz.why}</div>}
    </div>
  );
}

/**
 * Cartões de cenário: primeiro aparecem as opções (galeria); ao abrir um cartão,
 * a pessoa faz a escolha, vê a consequência e tem um botão para voltar às opções.
 */
export function ScenarioCards() {
  const [cur, setCur] = useState<string | null>(null);
  const [pick, setPick] = useState<Record<string, string>>({});
  const [seen, setSeen] = useState<string[]>([]);
  const card = SCENARIOS.find((c) => c.id === cur);
  const open = (id: string) => setCur(id);
  const back = () => setCur(null);

  if (!card)
    return (
      <section aria-labelledby="d-cenarios" className="col" style={{ gap: 10 }}>
        <h2 id="d-cenarios" style={{ margin: 0 }}>🃏 Cartões de cenário (simulação)</h2>
        <p className="small muted" style={{ margin: 0 }}>Escolha um cartão. Leia a situação, faça sua escolha e só depois veja a consequência e a explicação.</p>
        <div className="sc-gallery">
          {SCENARIOS.map((c, i) => (
            <button key={c.id} className={`sc-tile ${seen.includes(c.id) ? 'seen' : ''}`} onClick={() => open(c.id)} style={{ ['--h' as string]: `${(i * 57) % 360}` }}>
              <span className="sc-num">Cartão {i + 1}</span>
              <span className="sc-ico" aria-hidden="true">{c.icon}</span>
              <b>{c.title}</b>
              <small>{seen.includes(c.id) ? '✅ Já jogado · abrir de novo' : 'Toque para abrir'}</small>
            </button>
          ))}
        </div>
      </section>
    );

  const idx = SCENARIOS.indexOf(card);
  const r = scenarioResult(card);
  const done = !!pick[card.id];
  const right = card.noMath ? null : r.end > 1000.5 ? 'Aumenta' : r.end < 999.5 ? 'Diminui' : 'Fica igual';
  const choose = (o: string) => { setPick({ ...pick, [card.id]: o }); if (!seen.includes(card.id)) setSeen([...seen, card.id]); };
  const go = (d: number) => { const n = SCENARIOS[(idx + d + SCENARIOS.length) % SCENARIOS.length]; setCur(n.id); };

  return (
    <section aria-labelledby="d-cenario-aberto" className="col" style={{ gap: 10 }}>
      <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
        <button className="btn sm yellow" onClick={back}>← Voltar aos cartões</button>
        <span className="spacer" />
        <small className="muted">Cartão {idx + 1} de {SCENARIOS.length}</small>
      </div>
      <article className="sc-open card-light col" style={{ gap: 8 }}>
        <div className="sc-open-head">
          <span className="sc-ico" aria-hidden="true">{card.icon}</span>
          <div>
            <h2 id="d-cenario-aberto" style={{ margin: 0 }}>{card.title}</h2>
            <div className="tiny bold">SIMULAÇÃO · números inventados</div>
          </div>
        </div>
        <p className="small" style={{ margin: 0 }}><b>Situação:</b> {card.setup}</p>
        {card.noMath ? (
          card.quiz && <CardQuiz key={card.id} quiz={card.quiz} />
        ) : !done ? (
          <div className="col" style={{ gap: 6 }}>
            <div className="small bold">Sua escolha: o que acontece com o saldo na sua moeda?</div>
            <div className="sc-choices">
              {CHOICES.map((o) => <button key={o} className="btn light" onClick={() => choose(o)}>{o === 'Aumenta' ? '📈' : o === 'Diminui' ? '📉' : '➖'} {o}</button>)}
            </div>
          </div>
        ) : (
          <>
            <div className={`sc-verdict ${pick[card.id] === right ? 'ok' : 'bad'}`}>
              Você escolheu <b>{pick[card.id]}</b>: {pick[card.id] === right ? '✅ acertou!' : `❌ o resultado foi “${right}”.`}
            </div>
            <div className="sc-result">
              <div><small>Começou com</small><b>{money(1000)}</b></div>
              <span aria-hidden="true">➜</span>
              <div><small>Terminou com</small><b style={{ color: r.end >= 1000 ? '#16a34a' : '#dc2626' }}>{money(r.end)}</b></div>
            </div>
            <ul className="small" style={{ margin: 0, paddingLeft: 18 }}>{r.lines.map((l) => <li key={l}>{l}</li>)}</ul>
            <div className="small"><b>Explicação:</b> {card.lesson}</div>
            <div className="small"><b>E a blockchain?</b> {card.blockchain}</div>
            {card.quiz && <CardQuiz key={card.id} quiz={card.quiz} />}
            <button className="btn sm ghost" style={{ alignSelf: 'flex-start' }} onClick={() => { const n = { ...pick }; delete n[card.id]; setPick(n); }}>↩ Escolher de novo</button>
          </>
        )}
        {card.noMath && <><div className="small"><b>Explicação:</b> {card.lesson}</div><div className="small"><b>E a blockchain?</b> {card.blockchain}</div></>}
      </article>
      <div className="row" style={{ gap: 8 }}>
        <button className="btn sm ghost" onClick={() => go(-1)}>← Cartão anterior</button>
        <span className="spacer" />
        <button className="btn sm ghost" onClick={() => go(1)}>Próximo cartão →</button>
      </div>
      <button className="btn yellow" onClick={back}>🃏 Ver todas as opções de cartões</button>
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
