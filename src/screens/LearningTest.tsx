import { usePauseClock } from '../store/ui';
import { useMemo, useState } from 'react';
import { LumeSVG } from '../components/Characters';
import { LEARNING_TEST, CONCEPT_LABEL } from '../data/tests';
import { useGame } from '../store/game';
import { useUI } from '../store/ui';
import type { TestResult } from '../types';

/** Teste de aprendizagem (mesmas perguntas no início e no fim, para medir a evolução). */
export function LearningTest({ kind, onDone }: { kind: 'pre' | 'post'; onDone: (r: TestResult) => void }) {
  usePauseClock();
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [sel, setSel] = useState<number | null>(null);
  const q = LEARNING_TEST[i];
  const day = useGame((s) => s.day);
  const order = useMemo(() => q.options.map((_, k) => k), [q]);

  const next = () => {
    if (sel === null) return;
    const a = [...answers, sel];
    setAnswers(a);
    setSel(null);
    if (i + 1 < LEARNING_TEST.length) setI(i + 1);
    else {
      const correct = a.filter((x, k) => x === LEARNING_TEST[k].answer).length;
      onDone({ answers: a, correct, total: LEARNING_TEST.length, day });
    }
  };

  return (
    <div className="col" style={{ gap: 12 }}>
      <div className="row">
        <LumeSVG size={64} mood="think" />
        <div className="grow">
          <div className="bold" style={{ fontFamily: 'var(--font-title)', fontSize: 20 }}>{kind === 'pre' ? 'Teste inicial' : 'Teste final'}</div>
          <div className="small muted">
            {kind === 'pre' ? 'Responda com o que você já sabe — não tem problema errar! Ao final da jornada você faz de novo e compara.' : 'Agora vamos ver o quanto você aprendeu!'}
          </div>
        </div>
      </div>
      <div className="journey-steps">
        {LEARNING_TEST.map((_, k) => (
          <div key={k} className={k < i ? 'done' : k === i ? 'on' : ''} />
        ))}
      </div>
      <div className="card-light col">
        <div className="chip blue" style={{ alignSelf: 'flex-start' }}>
          {i + 1}/{LEARNING_TEST.length} · {CONCEPT_LABEL[q.concept]}
        </div>
        <div className="bold" style={{ fontSize: 17 }}>{q.q}</div>
        {order.map((k) => (
          <button key={k} className={`quiz-opt ${sel === k ? 'sel' : ''}`} onClick={() => setSel(k)}>
            {String.fromCharCode(65 + k)}) {q.options[k]}
          </button>
        ))}
        <button className="btn green block" disabled={sel === null} onClick={next}>
          {i + 1 < LEARNING_TEST.length ? 'Próxima' : 'Concluir'}
        </button>
      </div>
    </div>
  );
}

export function PreTestScreen() {
  const save = useGame((s) => s.savePreTest);
  const go = useUI((s) => s.go);
  const [done, setDone] = useState<TestResult | null>(null);
  return (
    <div className="page">
      <div className="page-head">
        <h2>Antes de começar…</h2>
      </div>
      <div className="page-body">
        <div className="container" style={{ maxWidth: 640 }}>
          {!done ? (
            <LearningTest
              kind="pre"
              onDone={(r) => {
                save(r);
                setDone(r);
              }}
            />
          ) : (
            <div className="panel col" style={{ alignItems: 'center', textAlign: 'center' }}>
              <LumeSVG size={110} mood="wow" />
              <h2>Você acertou {done.correct} de {done.total}!</h2>
              <p className="muted">Guardei seu resultado. Ao final da jornada, você fará o teste de novo e verá sua evolução no relatório.</p>
              <button className="btn yellow big" onClick={() => go('world')}>
                Entrar na cidade →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/** Relatório final de aprendizagem (seção 5). */
export function ReportView() {
  const s = useGame();
  const pre = s.preTest;
  const post = s.postTest;
  const byConcept = (r: TestResult | null) => {
    const out: Record<string, { c: number; t: number }> = {};
    LEARNING_TEST.forEach((q, k) => {
      out[q.concept] ??= { c: 0, t: 0 };
      out[q.concept].t++;
      if (r && r.answers[k] === q.answer) out[q.concept].c++;
    });
    return out;
  };
  const preC = byConcept(pre);
  const postC = byConcept(post);
  const review = Object.keys(postC).filter((k) => post && postC[k].c < postC[k].t);
  const weakLessons = Object.entries(s.quizResults).filter(([, r]) => r.correct / r.total < 0.67).map(([id]) => id);

  return (
    <div className="col" style={{ gap: 12 }}>
      <div className="grid c3">
        <div className="card-light">
          <div className="tiny muted bold">TESTE INICIAL</div>
          <div className="big-number">{pre ? `${pre.correct}/${pre.total}` : '—'}</div>
        </div>
        <div className="card-light">
          <div className="tiny muted bold">TESTE FINAL</div>
          <div className="big-number" style={{ color: '#16a34a' }}>{post ? `${post.correct}/${post.total}` : '—'}</div>
        </div>
        <div className="card-light">
          <div className="tiny muted bold">EVOLUÇÃO</div>
          <div className="big-number" style={{ color: pre && post && post.correct >= pre.correct ? '#16a34a' : '#dc2626' }}>
            {pre && post ? `${post.correct - pre.correct >= 0 ? '+' : ''}${post.correct - pre.correct}` : '—'}
          </div>
        </div>
      </div>
      <div className="card-light">
        <h3 className="mb">Conceitos</h3>
        <table className="tbl">
          <thead>
            <tr>
              <th>Conceito</th>
              <th>Antes</th>
              <th>Depois</th>
            </tr>
          </thead>
          <tbody>
            {Object.keys(preC).map((k) => (
              <tr key={k}>
                <td className="bold">{CONCEPT_LABEL[k as keyof typeof CONCEPT_LABEL]}</td>
                <td>{pre ? `${preC[k].c}/${preC[k].t}` : '—'}</td>
                <td>{post ? `${postC[k].c}/${postC[k].t} ${postC[k].c === postC[k].t ? '✅' : '🔁'}` : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="grid c2">
        <div className="card-light">
          <h3 className="mb">Atividades</h3>
          <div className="small">📚 Aulas concluídas: <b>{s.completedLessons.length}/14</b></div>
          <div className="small">🎯 Missões: <b>{s.missionsDone.length}</b></div>
          <div className="small">🏆 Conquistas: <b>{s.achievements.length}</b></div>
          <div className="small">📖 Conteúdos lidos: <b>{s.topicsRead.length}</b></div>
          <div className="small">🧮 Simuladores usados: <b>{s.simulatorsUsed.length}</b></div>
          <div className="small">♟️ Decisões em cenários: <b>{s.scenarioDecisions.length}</b></div>
          <div className="small">🛡️ Situações de segurança corretas: <b>{Object.values(s.securityAnswers).filter(Boolean).length}</b></div>
        </div>
        <div className="card-light">
          <h3 className="mb">Desempenho nos quizzes</h3>
          {Object.keys(s.quizResults).length === 0 && <div className="small muted">Nenhum quiz de aula feito ainda.</div>}
          {Object.entries(s.quizResults).map(([id, r]) => (
            <div key={id} className="row small">
              <span className="grow">Aula {id.slice(1)}</span>
              <b>{r.correct}/{r.total}</b>
            </div>
          ))}
        </div>
      </div>
      {(review.length > 0 || weakLessons.length > 0) && (
        <div className="notice warn">
          <b>Recomendado revisar:</b> {[...review.map((k) => CONCEPT_LABEL[k as keyof typeof CONCEPT_LABEL]), ...weakLessons.map((l) => `Aula ${l.slice(1)}`)].join(', ')}. Abra a
          Biblioteca Financeira e refaça os quizzes!
        </div>
      )}
      {Object.keys(s.journey.explanations).length > 0 && (
        <div className="card-light">
          <h3 className="mb">Suas explicações com suas palavras</h3>
          {Object.entries(s.journey.explanations).map(([k, v]) => (
            <p key={k} className="small">
              <b>{k}:</b> {v}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}
