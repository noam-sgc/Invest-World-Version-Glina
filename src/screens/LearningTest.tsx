import { ExitButton } from '../components/HudButtons';
import { LESSONS } from '../data/lessons';
import { usePauseClock } from '../store/ui';
import { useState } from 'react';
import { LumeSVG } from '../components/Characters';
import { TARGET_SENTENCES } from '../data/hackathon';
import { bankProgress, CONCEPT_LABEL, CORE, drawTest, type QuizItem } from '../lume/quiz';
import { useGame } from '../store/game';
import { useUI } from '../store/ui';
import type { TestResult } from '../types';
import { Reforco } from '../components/Reforco';
import { ALT } from '../data/adapt';

/** Teste de aprendizagem (mesmas perguntas no início e no fim, para medir a evolução). */
export function LearningTest({ kind, onDone }: { kind: 'pre' | 'post'; onDone: (r: TestResult) => void }) {
  usePauseClock();
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [sel, setSel] = useState<number | null>(null);
  const [test] = useState<QuizItem[]>(() => drawTest(useGame.getState().seenQuestions ?? [], useGame.getState().learned ?? []));
  const q = test[i];
  const day = useGame((s) => s.day);
  const order = q.options.map((_, k) => k);

  const next = () => {
    if (sel === null) return;
    const a = [...answers, sel];
    setAnswers(a);
    setSel(null);
    if (i + 1 < test.length) setI(i + 1);
    else {
      const items = test.map((t, k) => ({ id: t.id, concept: t.concept, ok: a[k] === t.answer }));
      useGame.getState().markQuestions(test.map((t) => t.id));
      onDone({ answers: a, correct: items.filter((x) => x.ok).length, total: test.length, day, items });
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
        {test.map((_, k) => (
          <div key={k} className={k < i ? 'done' : k === i ? 'on' : ''} />
        ))}
      </div>
      <div className="card-light col">
        <div className="chip blue" style={{ alignSelf: 'flex-start' }}>
          {i + 1}/{test.length} · {CONCEPT_LABEL[q.concept]}
        </div>
        <div className="bold" style={{ fontSize: 17 }}>{q.q}</div>
        {order.map((k) => (
          <button key={k} className={`quiz-opt ${sel === k ? 'sel' : ''}`} onClick={() => setSel(k)}>
            {String.fromCharCode(65 + k)}) {q.options[k]}
          </button>
        ))}
        <button className="btn green block" disabled={sel === null} onClick={next}>
          {i + 1 < test.length ? 'Próxima' : 'Concluir'}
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
      <div className="page-head" role="banner">
        <ExitButton onExit={() => useUI.getState().back()} small esc />
        <h1 className="grow">Antes de começar…</h1>
        <button className="btn sm ghost" onClick={() => useUI.getState().home()}>
          🚪 Sair
        </button>
      </div>
      <div className="page-body" role="main" id="conteudo" tabIndex={-1}>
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
    CORE.forEach((c) => (out[c] = { c: 0, t: 0 }));
    (r?.items ?? []).forEach((it) => {
      out[it.concept] ??= { c: 0, t: 0 };
      out[it.concept].t++;
      if (it.ok) out[it.concept].c++;
    });
    return out;
  };
  const preC = byConcept(pre);
  const postC = byConcept(post);
  const review = Object.keys(postC).filter((k) => post && postC[k].t > 0 && postC[k].c < postC[k].t);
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
            {[...new Set([...Object.keys(preC), ...Object.keys(postC)])].map((k) => (
              <tr key={k}>
                <td className="bold">{((CONCEPT_LABEL as Record<string, string>)[k] ?? k)}</td>
                <td>{pre && preC[k]?.t ? `${preC[k].c}/${preC[k].t}` : '—'}</td>
                <td>{post && postC[k]?.t ? `${postC[k].c}/${postC[k].t} ${postC[k].c === postC[k].t ? '✅' : '🔁'}` : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <section className="card-light col" style={{ gap: 6 }} aria-labelledby="frases-alvo">
        <h3 id="frases-alvo">🎯 Agora tente dizer com as suas palavras</h3>
        {TARGET_SENTENCES.map((t) => (
          <div key={t.concept} className="small">
            <b>{t.icon} {t.concept}:</b> {t.sentence}
          </div>
        ))}
        {s.journey.keyAnswers && (
          <div className="small mt">
            🔑 Pergunta-chave (câmbio × preço × registro): {s.journey.keyAnswers.q1 ? '✓' : '✗'} saldo pode cair · {s.journey.keyAnswers.q2 ? '✓' : '✗'} blockchain não impede a perda
            {s.journey.keyAnswers.explanation && <> · sua explicação: “{s.journey.keyAnswers.explanation}”</>}
          </div>
        )}
      </section>
      <div className="card-light col" style={{ gap: 6 }}>
        <h3>🧠 Banco de questões do Lume</h3>
        <div className="small">
          Você já respondeu <b>{bankProgress(s.seenQuestions ?? []).done}</b> de <b>{bankProgress(s.seenQuestions ?? []).total}</b> questões do banco
          {(s.seenQuestions ?? []).filter((x) => x.startsWith('gen-')).length > 0 && <> e <b>{(s.seenQuestions ?? []).filter((x) => x.startsWith('gen-')).length}</b> criadas pelo Lume</>}. Quando um assunto acaba, o Lume cria perguntas novas.
        </div>
        {(s.learned ?? []).length > 0 && (
          <>
            <div className="bold small mt">🔎 O que o Lume aprendeu pesquisando para você</div>
            {(s.learned ?? []).slice(0, 8).map((f) => (
              <div key={f.title} className="small">
                • <b>{f.title}</b> — <a href={f.url} target="_blank" rel="noreferrer">{f.source}</a>
              </div>
            ))}
          </>
        )}
      </div>
      <div className="grid c2">
        <div className="card-light">
          <h3 className="mb">Atividades</h3>
          <div className="small">📚 Aulas concluídas: <b>{s.completedLessons.length}/{LESSONS.length}</b></div>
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
          <b>Recomendado revisar:</b> {[...review.map((k) => ((CONCEPT_LABEL as Record<string, string>)[k] ?? k)), ...weakLessons.map((l) => `Aula ${l.slice(1)}`)].join(', ')}. Abra a
          Biblioteca Financeira e refaça os quizzes!
        </div>
      )}
      <Reforco concepts={Object.keys(ALT)} />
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
