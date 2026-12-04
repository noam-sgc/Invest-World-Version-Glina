import { useState } from 'react';
import { LumeSVG } from '../components/Characters';
import { CONCEPT_LABEL, drawTest, type QuizItem } from '../lume/quiz';
import { KEY_QUESTION } from '../data/hackathon';
import { useGame } from '../store/game';
import { usePauseClock } from '../store/ui';
import type { TestResult } from '../types';
import { useLearn } from '../store/learn';
import { altFor, altKey } from '../data/adapt';

/**
 * Teste dentro do jogo: o Lume aparece num balão por cima da cidade (que continua visível)
 * e faz perguntas rápidas de múltipla escolha, dizendo exatamente onde tocar.
 */
export default function LumeQuiz({ kind, onDone, onLater, mandatory = false }: { kind: 'pre' | 'post'; onDone: (r: TestResult) => void; onLater: () => void; mandatory?: boolean }) {
  const [started, setStarted] = useState(false);
  if (!started) {
    return (
      <div className="lume-quiz" role="dialog" aria-label={kind === 'pre' ? 'Desafio inicial do Lume' : 'Desafio final do Lume'}>
        <LumeSVG size={72} mood="wow" talking />
        <div className="grow col" style={{ gap: 8 }}>
          <div className="lq-title">{kind === 'pre' ? '⚡ Desafio relâmpago!' : '🏆 Desafio final!'}</div>
          {!mandatory && (
          <div className="lq-bubble">
            {kind === 'pre' ? (
              <>Oi! Antes de explorar, quero ver o que você já sabe: <b>10 perguntas rapidinhas</b>, cada vez sorteadas de um banco com mais de 200. Não tem problema errar!</>
            ) : (
              <>Você chegou ao fim da missão! Vou sortear <b>10 perguntas novas</b> sobre os mesmos assuntos do começo para ver quanto você evoluiu.</>
            )}
            <div className="lq-how">
              👆 <b>Como jogar:</b> toque na resposta que achar certa e depois em <b>Próxima ➜</b>. O tempo do jogo fica pausado.
            </div>
          </div>
          )}
          <div className="row wrap">
            <button className="btn green" onClick={() => setStarted(true)}>
              ▶ Começar
            </button>
            {!mandatory && (
              <button className="btn ghost sm" onClick={onLater}>
                Agora não, quero ver a cidade
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }
  return <QuizRun kind={kind} onDone={onDone} onLater={onLater} />;
}

function QuizRun({ kind, onDone, onLater }: { kind: 'pre' | 'post'; onDone: (r: TestResult) => void; onLater: () => void }) {
  usePauseClock();
  const day = useGame((s) => s.day);
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [sel, setSel] = useState<number | null>(null);
  const [result, setResult] = useState<TestResult | null>(null);
  const [keyDone, setKeyDone] = useState(false);
  const [altK, setAltK] = useState<number | null>(null);
  const escola = useLearn((s) => s.escola);
  const [test] = useState<QuizItem[]>(() => drawTest(useGame.getState().seenQuestions ?? [], useGame.getState().learned ?? []));
  const q = test[i];
  const reveal = sel !== null; // feedback imediato em todos os testes: acertou ou errou, o Lume explica

  const next = () => {
    if (sel === null) return;
    const a = [...answers, sel];
    setAnswers(a);
    setSel(null);
    if (i + 1 < test.length) setI(i + 1);
    else {
      const items = test.map((t, k) => ({ id: t.id, concept: t.concept, ok: a[k] === t.answer }));
      useGame.getState().markQuestions(test.map((t) => t.id));
      // registra erros e acertos por conceito: a trilha e as explicações se adaptam a eles
      items.forEach((x) => useLearn.getState().note(altKey(x.concept), x.ok));
      setResult({ answers: a, correct: items.filter((x) => x.ok).length, total: test.length, day, items });
    }
  };

  if (result && kind === 'post' && !keyDone) return <KeyStage onDone={(ka) => { useGame.getState().setJourney({ keyAnswers: ka }); setKeyDone(true); }} />;
  if (result) {
    const stars = result.correct >= 9 ? 3 : result.correct >= 6 ? 2 : 1;
    return (
      <div className="lume-quiz" role="dialog" aria-label="Resultado do desafio">
        <LumeSVG size={72} mood="wow" />
        <div className="grow col" style={{ gap: 8 }}>
          <div className="lq-title">{'⭐'.repeat(stars)} {result.correct} de {result.total}!</div>
          <div className="lq-bubble">
            {result.correct === result.total
              ? `🎉 Parabéns! Você acertou todas as ${result.total}! Mandou muito bem.`
              : kind === 'pre'
                ? 'Guardei seu resultado. No fim da missão você responde de novo e vê o quanto evoluiu. Abaixo, o que errou e por quê.'
                : 'Mandou bem! Compare com o começo no relatório final. Abaixo, o que ainda vale revisar.'}
          </div>
          <div className="quest-progress" aria-label="Resultado por pergunta">
            {test.map((t, k) => (
              <div key={t.id} className={answers[k] === t.answer ? 'ok' : 'bad'} />
            ))}
          </div>
          {result.correct < result.total && (
            <div className="col" style={{ gap: 6, maxHeight: 230, overflow: 'auto' }}>
              {test.map((t, k) =>
                answers[k] === t.answer ? null : (
                  <div key={t.id} className="lq-feedback no" style={{ textAlign: 'left' }}>
                    <b>✗ {t.q}</b>
                    <br />
                    Você marcou: {t.options[answers[k]]}. <b>Certo: {t.options[t.answer]}.</b> {t.explanation}
                    {altFor(altKey(t.concept), escola) && (altK === k
                      ? <div className="adapt-box" style={{ marginTop: 6 }}><b>🔁 Lina, de outro jeito:</b><p>{altFor(altKey(t.concept), escola)}</p></div>
                      : <><br /><button className="btn xs yellow" style={{ marginTop: 4 }} onClick={() => setAltK(k)}>🔁 Explicar de outro jeito</button></>)}
                  </div>
                ),
              )}
            </div>
          )}
          <button className="btn yellow" onClick={() => onDone(result)}>
            {kind === 'pre' ? '🧭 Explorar a cidade' : '🏆 Ver minha conquista'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="lume-quiz" role="dialog" aria-label={`Pergunta ${i + 1} de ${test.length}`}>
      <LumeSVG size={64} mood="think" talking />
      <div className="grow col" style={{ gap: 8, minWidth: 0 }}>
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <span className="chip blue">{i + 1}/{test.length} · {CONCEPT_LABEL[q.concept]}</span>
          <button className="btn xs ghost" onClick={onLater} title="Fechar: o desafio recomeça quando você voltar">
            ✕ Depois
          </button>
        </div>
        <div className="quest-progress">
          {test.map((t, k) => (
            <div key={k} className={k < i ? (answers[k] === t.answer ? 'ok' : 'bad') : k === i ? (sel !== null ? (sel === t.answer ? 'ok' : 'bad') : 'on') : ''} />
          ))}
        </div>
        <div className="lq-q">{q.q}</div>
        {q.generated && <div className="tiny" style={{ opacity: 0.8 }}>✨ Questão criada pelo Lume{q.source === 'web' ? ' a partir de uma pesquisa na internet' : ''}</div>}
        <div className="lq-opts">
          {q.options.map((o, k) => {
            const cls = reveal ? (k === q.answer ? 'right' : k === sel ? 'wrong' : '') : sel === k ? 'sel' : '';
            return (
              <button key={k} className={`lq-opt ${cls}`} onClick={() => !reveal && setSel(k)} disabled={reveal && k !== sel && k !== q.answer}>
                <span className="lq-letter">{String.fromCharCode(65 + k)}</span> {o}
                {reveal && k === q.answer && <b> — ✓ correta</b>}
                {reveal && k === sel && k !== q.answer && <b> — ✗ sua resposta</b>}
              </button>
            );
          })}
        </div>
        {reveal && (
          <div className={`lq-feedback ${sel === q.answer ? 'ok' : 'no'}`} role="status">
            {sel === q.answer ? (
              <>✅ <b>Parabéns, resposta certa!</b> {q.explanation}</>
            ) : (
              <>💡 <b>Quase!</b> A resposta certa é <b>{String.fromCharCode(65 + q.answer)}) {q.options[q.answer]}</b>. {q.explanation}</>
            )}
          </div>
        )}
        <div className="lq-hint">{sel === null ? '👆 Toque em uma resposta.' : '👉 Agora toque em Próxima.'}</div>
        <button className="btn green block" disabled={sel === null} onClick={next}>
          {i + 1 < test.length ? 'Próxima ➜' : 'Concluir ✓'}
        </button>
      </div>
    </div>
  );
}

/** Pergunta que revela compreensão: câmbio × preço × registro, com explicação opcional nas próprias palavras. */
function KeyStage({ onDone }: { onDone: (k: { q1: boolean; q2: boolean; explanation: string }) => void }) {
  const [a1, setA1] = useState<number | null>(null);
  const [a2, setA2] = useState<number | null>(null);
  const [txt, setTxt] = useState('');
  const k = KEY_QUESTION;
  const cur = a1 === null ? k.q1 : k.q2;
  const sel = a1 === null ? null : a2;
  return (
    <div className="lume-quiz" role="dialog" aria-label="Pergunta-chave">
      <LumeSVG size={64} mood="think" talking />
      <div className="grow col" style={{ gap: 8, minWidth: 0 }}>
        <span className="chip blue">🔑 Pergunta-chave · {a1 === null ? '1' : '2'}/2</span>
        <div className="small">{k.scenario}</div>
        <div className="lq-q">{cur.q}</div>
        {a2 === null && (
          <div className="lq-opts">
            {cur.options.map((o, i) => (
              <button key={i} className={`lq-opt ${sel === i ? 'sel' : ''}`} onClick={() => (a1 === null ? setA1(i) : setA2(i))}>
                <span className="lq-letter">{String.fromCharCode(65 + i)}</span> {o}
              </button>
            ))}
          </div>
        )}
        {a1 !== null && a2 !== null && (
          <>
            <div className="lq-feedback">{a1 === k.q1.answer ? '✓' : '✗'} {k.q1.explanation}</div>
            <div className="lq-feedback">{a2 === k.q2.answer ? '✓' : '✗'} {k.q2.explanation}</div>
            <label className="field" style={{ color: '#fff' }}>
              Explique com as suas palavras por que escolheu assim (opcional)
              <textarea className="input" rows={2} maxLength={300} value={txt} onChange={(e) => setTxt(e.target.value)} />
            </label>
            <button className="btn green block" onClick={() => onDone({ q1: a1 === k.q1.answer, q2: a2 === k.q2.answer, explanation: txt.trim() })}>
              Ver meu resultado ✓
            </button>
          </>
        )}
      </div>
    </div>
  );
}
