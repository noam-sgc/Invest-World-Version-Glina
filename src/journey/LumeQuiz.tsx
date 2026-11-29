import { useState } from 'react';
import { LumeSVG } from '../components/Characters';
import { CONCEPT_LABEL, drawTest, type QuizItem } from '../lume/quiz';
import { useGame } from '../store/game';
import { usePauseClock } from '../store/ui';
import type { TestResult } from '../types';

/**
 * Teste dentro do jogo: o Lume aparece num balão por cima da cidade (que continua visível)
 * e faz perguntas rápidas de múltipla escolha, dizendo exatamente onde tocar.
 */
export default function LumeQuiz({ kind, onDone, onLater }: { kind: 'pre' | 'post'; onDone: (r: TestResult) => void; onLater: () => void }) {
  const [started, setStarted] = useState(false);
  if (!started) {
    return (
      <div className="lume-quiz" role="dialog" aria-label={kind === 'pre' ? 'Desafio inicial do Lume' : 'Desafio final do Lume'}>
        <LumeSVG size={72} mood="wow" talking />
        <div className="grow col" style={{ gap: 8 }}>
          <div className="lq-title">{kind === 'pre' ? '⚡ Desafio relâmpago!' : '🏆 Desafio final!'}</div>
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
          <div className="row wrap">
            <button className="btn green" onClick={() => setStarted(true)}>
              ▶ Começar
            </button>
            <button className="btn ghost sm" onClick={onLater}>
              Agora não, quero ver a cidade
            </button>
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
  const [test] = useState<QuizItem[]>(() => drawTest(useGame.getState().seenQuestions ?? [], useGame.getState().learned ?? []));
  const q = test[i];
  const reveal = kind === 'post' && sel !== null;

  const next = () => {
    if (sel === null) return;
    const a = [...answers, sel];
    setAnswers(a);
    setSel(null);
    if (i + 1 < test.length) setI(i + 1);
    else {
      const items = test.map((t, k) => ({ id: t.id, concept: t.concept, ok: a[k] === t.answer }));
      useGame.getState().markQuestions(test.map((t) => t.id));
      setResult({ answers: a, correct: items.filter((x) => x.ok).length, total: test.length, day, items });
    }
  };

  if (result) {
    const stars = result.correct >= 9 ? 3 : result.correct >= 6 ? 2 : 1;
    return (
      <div className="lume-quiz" role="dialog" aria-label="Resultado do desafio">
        <LumeSVG size={72} mood="wow" />
        <div className="grow col" style={{ gap: 8 }}>
          <div className="lq-title">{'⭐'.repeat(stars)} {result.correct} de {result.total}!</div>
          <div className="lq-bubble">
            {kind === 'pre'
              ? 'Guardei seu resultado. No fim da missão você responde de novo e vê o quanto evoluiu. Agora siga o farol amarelo pela cidade!'
              : 'Mandou bem! Compare com o começo no relatório final.'}
          </div>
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
          {test.map((_, k) => (
            <div key={k} className={k < i ? 'done' : k === i ? 'on' : ''} />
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
              </button>
            );
          })}
        </div>
        {reveal && <div className={`lq-feedback ${sel === q.answer ? 'ok' : 'no'}`}>{sel === q.answer ? '✅ Isso mesmo! ' : '💡 Quase! '}{q.explanation}</div>}
        <div className="lq-hint">{sel === null ? '👆 Toque em uma resposta.' : '👉 Agora toque em Próxima.'}</div>
        <button className="btn green block" disabled={sel === null} onClick={next}>
          {i + 1 < test.length ? 'Próxima ➜' : 'Concluir ✓'}
        </button>
      </div>
    </div>
  );
}
