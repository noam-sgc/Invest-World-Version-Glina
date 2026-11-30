import { moduleOfLesson } from '../data/course';
import { askLumeAbout } from './LumeWidget';
import { useEffect, useMemo, useState } from 'react';
import { LumeSVG } from './Characters';
import { SpeechControls, speak, stopSpeaking, whenSpeechDone } from './Common';
import { TOPIC_MAP, type Question, type Topic } from '../data/library';
import { LESSON_MAP } from '../data/lessons';
import { useGame } from '../store/game';
import { toast } from '../store/ui';

/** Conteúdo completo de um tópico: explicação, analogia, ilustração, situação e pergunta. */
export function TopicCard({ topic, onAnswered }: { topic: Topic; onAnswered?: (correct: boolean) => void }) {
  const narration = useGame((s) => s.settings.narration);
  const lumeReads = useGame((s) => s.settings.lumeReads !== false);
  useEffect(() => {
    useGame.getState().markTopic(topic.id);
  }, [topic.id]);
  // o Lume lê a leitura em voz alta (ligado por padrão; dá para desligar nas configurações)
  useEffect(() => {
    if (lumeReads) speak(`${topic.title}. ${topic.explanation}. ${topic.analogy}. ${topic.situation}`, true);
    return () => stopSpeaking();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topic.id, lumeReads]);
  return (
    <div className="col" style={{ gap: 10 }}>
      <div className="card-light col">
        <div className="row">
          <span style={{ fontSize: 30 }}>{topic.icon}</span>
          <h3 className="grow">{topic.title}</h3>
          <SpeechControls />
          <button className="btn xs light" onClick={() => speak(`${topic.title}. ${topic.explanation}. ${topic.analogy}. ${topic.situation}`, true)} aria-label="Ouvir de novo">
            🔊
          </button>
        </div>
        <div className="chip blue" style={{ alignSelf: 'flex-start' }}>📘 Explicação simples</div>
        <p>{topic.explanation}</p>
        <div className="chip yellow" style={{ alignSelf: 'flex-start' }}>💡 Analogia</div>
        <p>{topic.analogy}</p>
        <div className="chip purple" style={{ alignSelf: 'flex-start' }}>🎨 Ilustração</div>
        <div className="comic">
          {topic.illustration.map((x, i) => (
            <div key={i}>{x}</div>
          ))}
        </div>
        <div className="chip green" style={{ alignSelf: 'flex-start' }}>🧩 Situação prática</div>
        <p>{topic.situation}</p>
      </div>
      <QuestionCard q={topic.question} onAnswered={onAnswered} narration={narration} />
    </div>
  );
}

export function QuestionCard({ q, onAnswered, narration = false }: { q: Question; onAnswered?: (correct: boolean) => void; narration?: boolean }) {
  const [sel, setSel] = useState<number | null>(null);
  const answered = sel !== null;
  useEffect(() => setSel(null), [q]);
  return (
    <div className="card-light col">
      <div className="chip red" style={{ alignSelf: 'flex-start' }}>❓ Pergunta de compreensão</div>
      <div className="bold">{q.q}</div>
      {q.options.map((o, i) => (
        <button
          key={i}
          className={`quiz-opt ${answered ? (i === q.answer ? 'right' : i === sel ? 'wrong' : '') : ''}`}
          disabled={answered}
          onClick={() => {
            setSel(i);
            const ok = i === q.answer;
            if (narration) speak(ok ? 'Isso mesmo!' : 'Quase! Veja a explicação.', true);
            onAnswered?.(ok);
          }}
        >
          {String.fromCharCode(65 + i)}) {o}
        </button>
      ))}
      {answered && <div className={`notice ${sel === q.answer ? 'ok' : 'warn'}`} role="status">{sel === q.answer ? <>🎉 <b>Parabéns, correto!</b> </> : <>❌ <b>Não foi dessa vez.</b> A resposta certa é <b>{String.fromCharCode(65 + q.answer)}) {q.options[q.answer]}</b>. </>}{q.explanation}</div>}
    </div>
  );
}

/** Mini-aula em "vídeo": slides animados narrados pelo Lume, seguidos de quiz. */
export function LessonPlayer({ lessonId, onClose }: { lessonId: string; onClose: () => void }) {
  const lesson = LESSON_MAP[lessonId];
  const topics = lesson.topics.map((t) => TOPIC_MAP[t]);
  const narration = useGame((s) => s.settings.narration);
  const slides = useMemo<{ icon: string; title: string; text: string; comic?: string[] }[]>(
    () =>
      [
        ...topics.flatMap((t) => [
          { icon: t.icon, title: t.title, text: t.explanation },
          { icon: '💡', title: 'Pense assim…', text: t.analogy, comic: t.illustration },
          { icon: '🧩', title: 'Na prática', text: t.situation },
        ]),
        // toda aula fecha com os 6 conteúdos do módulo: cotas, registro, blockchain, tokenização, carteira e offshore
        ...(() => {
          const m = moduleOfLesson(lessonId);
          if (!m) return [];
          return [
            { icon: '🍕📜🔗', title: 'Cotas, registro e blockchain neste tema', text: `🍕 Cotas: ${m.lenses.cotas}\n\n📜 Registro: ${m.lenses.registro}\n\n🔗 Blockchain: ${m.lenses.blockchain}` },
            { icon: '🪙👛🏝️', title: 'Tokenização, carteira e offshore neste tema', text: `🪙 Tokenização: ${m.lenses.tokenizacao}\n\n👛 Carteira: ${m.lenses.carteira}\n\n🏝️ Offshore: ${m.lenses.offshore}` },
          ];
        })(),
      ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lessonId],
  );
  const [i, setI] = useState(0);
  const [phase, setPhase] = useState<'video' | 'quiz' | 'done'>('video');
  const [qi, setQi] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [results, setResults] = useState<boolean[]>([]);
  const slide = slides[i];
  // a mini-aula anda sozinha como um filme: pausar, voltar e avançar a qualquer momento
  const [playing, setPlaying] = useState(true);
  const slideSecs = Math.max(6, Math.min(22, Math.round((slide.text.length + slide.title.length) / 14) + (slide.comic ? 3 : 0)));
  useEffect(() => {
    if (phase !== 'video' || !playing) return;
    const go = () => {
      stopSpeaking();
      if (i < slides.length - 1) setI(i + 1);
      else setPhase('quiz');
    };
    // espera o tempo mínimo e o fim da narração antes de passar o slide
    let cancel = () => {};
    const id = setTimeout(() => { cancel = narration ? whenSpeechDone(go, 40000) : (go(), () => {}); }, slideSecs * 1000);
    return () => { clearTimeout(id); cancel(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i, phase, playing, slideSecs, narration]);
  useEffect(() => {
    if (!playing) stopSpeaking();
  }, [playing]);

  useEffect(() => {
    if (phase === 'video' && narration && playing) speak(`${slide.title}. ${slide.text}`, true);
    return () => {
      stopSpeaking();
    };
  }, [i, phase, narration, slide, playing]);

  const finishQuiz = (c: number) => {
    useGame.getState().completeLesson(lesson.id, { correct: c, total: topics.length });
    toast({ icon: '🎓', title: `Curso ${lesson.course} · Aula ${lesson.number} concluída!`, body: `Quiz: ${c}/${topics.length} · +${60 + c * 10} XP`, kind: 'success' });
    setPhase('done');
  };

  return (
    <div className="col" style={{ gap: 10 }}>
      <div className="row">
        <div className="grow">
          <div className="tiny bold" style={{ color: 'var(--yellow)' }}>CURSO {lesson.course?.toUpperCase()} · AULA {lesson.number}</div>
          <h3>{lesson.title}</h3>
        </div>
        <SpeechControls />
        <button className="btn sm ghost" onClick={() => { stopSpeaking(); onClose(); }}>
          ✕
        </button>
      </div>
      {phase === 'video' && (
        <>
          <div className="slide" key={i} style={{ animation: 'rise 0.35s' }}>
            <div className="row" style={{ alignSelf: 'stretch' }}>
              <LumeSVG size={56} talking={narration} />
              <div className="tiny bold" style={{ opacity: 0.8 }}>▶ Mini-aula narrada pelo Lume · {i + 1}/{slides.length} · 📝 o texto abaixo é a transcrição (o áudio é opcional)</div>
            </div>
            <div className="big">{slide.icon}</div>
            <h2 style={{ fontSize: 24 }}>{slide.title}</h2>
            <p style={{ maxWidth: 560, fontSize: 16, whiteSpace: 'pre-line' }}>{slide.text}</p>
            {'comic' in slide && slide.comic && (
              <div className="comic" style={{ alignSelf: 'stretch' }}>
                {slide.comic.map((c, k) => (
                  <div key={k} style={{ animation: `rise 0.3s ${k * 0.15}s both` }}>{c}</div>
                ))}
              </div>
            )}
          </div>
          <div className="progress" aria-hidden="true">
            <div style={{ width: `${((i + 1) / slides.length) * 100}%` }} />
          </div>
          {playing && <div className="film-slide-timer" aria-hidden="true"><b key={`${i}-${playing}`} style={{ animationDuration: `${slideSecs}s` }} /></div>}
          <div className="row wrap" style={{ alignItems: 'center' }}>
            <button className="btn ghost" disabled={i === 0} onClick={() => setI(i - 1)} aria-label="Voltar um quadro" title="Voltar um quadro">
              ⏮ Voltar
            </button>
            <button className="btn yellow" onClick={() => setPlaying(!playing)} aria-label={playing ? 'Pausar a aula' : 'Continuar a aula'} title={playing ? 'Pausar' : 'Continuar'}>
              {playing ? '⏸ Pausar' : '▶ Continuar'}
            </button>
            {i < slides.length - 1 ? (
              <button className="btn ghost" onClick={() => setI(i + 1)} aria-label="Avançar um quadro" title="Avançar um quadro">
                Avançar ⏭
              </button>
            ) : (
              <button className="btn green" onClick={() => { stopSpeaking(); setPhase('quiz'); }}>
                Ir para o quiz ✓
              </button>
            )}
            <div className="spacer" />
            <button className="btn ghost" onClick={() => { stopSpeaking(); setPlaying(false); askLumeAbout(topics[Math.min(topics.length - 1, Math.floor(i / 3))].id); }} title="Tirar dúvida com o Lume sobre este assunto">
              💬 Perguntar ao Lume
            </button>
          </div>
        </>
      )}
      {phase === 'quiz' && (
        <>
          <div className="tiny bold">Pergunta {qi + 1} de {topics.length}</div>
          <div className="quest-progress" aria-label="Acertos e erros" style={{ background: 'rgba(15,23,42,0.35)', padding: 3, borderRadius: 6 }}>
            {topics.map((_, k) => (
              <div key={k} className={k < results.length ? (results[k] ? 'ok' : 'bad') : k === qi ? 'on' : ''} />
            ))}
          </div>
          <QuestionCard
            q={topics[qi].question}
            narration={narration}
            onAnswered={(ok) => {
              setAnswered(true);
              setResults((r) => [...r.slice(0, qi), ok]);
              if (ok) setCorrect((c) => c + 1);
            }}
          />
          <button
            className="btn green"
            disabled={!answered}
            onClick={() => {
              setAnswered(false);
              if (qi + 1 < topics.length) setQi(qi + 1);
              else finishQuiz(correct);
            }}
          >
            {qi + 1 < topics.length ? 'Próxima pergunta' : 'Concluir aula'}
          </button>
        </>
      )}
      {phase === 'done' && (
        <div className="panel col" style={{ alignItems: 'center', textAlign: 'center' }}>
          <LumeSVG size={100} mood="wow" />
          <h2>Aula concluída!</h2>
          <p>Você acertou {correct} de {topics.length}. {correct < topics.length ? 'Veja abaixo o que errou e por quê.' : '🎉 Parabéns, você acertou tudo! Mandou muito bem!'}</p>
          <div className="quest-progress" style={{ alignSelf: 'stretch', background: 'rgba(15,23,42,0.35)', padding: 3, borderRadius: 6 }}>
            {results.map((r, k) => (
              <div key={k} className={r ? 'ok' : 'bad'} />
            ))}
          </div>
          {results.map((r, k) =>
            r ? null : (
              <div key={k} className="notice warn small" style={{ textAlign: 'left', alignSelf: 'stretch' }}>
                <b>✗ {topics[k].question.q}</b>
                <br />
                Certo: <b>{topics[k].question.options[topics[k].question.answer]}</b>. {topics[k].question.explanation}
              </div>
            ),
          )}
          <div className="small muted">Agora pratique: {lesson.activities.slice(0, 3).join(' · ')}</div>
          <button className="btn yellow" onClick={onClose}>
            Praticar no ambiente
          </button>
        </div>
      )}
    </div>
  );
}
