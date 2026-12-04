import { useEffect, useState } from 'react';
import { SpeechControls, speak, stopSpeaking } from './Common';
import { type Question, type Topic } from '../data/library';
import { useGame } from '../store/game';
import InteractiveLesson from './InteractiveLesson';
import LessonArt, { artFor } from './LessonArt';
import HqVideo, { type HqScene } from './HqVideo';
import { COURSE_MAP } from '../data/course';
import { useLearn } from '../store/learn';
import { altFor, conceptOf } from '../data/adapt';

/** Primeiro módulo do Curso Internacional: a leitura vira uma HQ da Lina e do Lume (com o MESMO texto, sem mudar o conteúdo). */
const HQ_TOPICS = new Set(COURSE_MAP['m10d']?.topics ?? []);
const firstEmoji = (x: string) => x.match(/\p{Extended_Pictographic}(\uFE0F|\u200D\p{Extended_Pictographic})*/u)?.[0];
function topicScenes(t: Topic): HqScene[] {
  // a explicação original, dividida em falas curtas (as frases não mudam)
  const sentences = t.explanation.split(/(?<=[.!?])\s+(?=\S)/);
  const chunks: string[] = [];
  for (const sn of sentences) {
    const last = chunks[chunks.length - 1];
    if (last && last.length + sn.length < 170) chunks[chunks.length - 1] = `${last} ${sn}`;
    else chunks.push(sn);
  }
  const arts = t.illustration.map((x) => firstEmoji(x) ?? t.icon);
  const out: HqScene[] = chunks.map((c, i) => ({ who: i % 2 ? 'lume' : 'lina', art: arts[i % arts.length] ?? t.icon, caption: i === 0 ? `${t.icon} ${t.title}` : i === 1 ? '📘 Explicação simples' : undefined, text: c }));
  out.push({ who: out.length % 2 ? 'lume' : 'lina', art: '💡', caption: '💡 Analogia', text: t.analogy });
  t.illustration.forEach((x, i) => out.push({ who: (out.length + i) % 2 ? 'lume' : 'lina', art: firstEmoji(x) ?? t.icon, caption: i === 0 ? '🎨 Ilustração' : undefined, text: x.replace(firstEmoji(x) ?? '', '').trim() || x }));
  out.push({ who: out.length % 2 ? 'lume' : 'lina', art: '🧩', caption: '🧩 Situação prática', text: t.situation });
  return out;
}

/** Modo Escola: um exemplo do dia a dia de adolescentes para o mesmo assunto */
export function EscolaExample({ topic, card }: { topic: Topic; card?: boolean }) {
  const escola = useLearn((s) => s.escola);
  const txt = escola ? altFor(conceptOf(topic.id, topic.title), true) : null;
  if (!txt) return null;
  if (card) return <div className="card-light col"><EscolaExample topic={topic} /></div>;
  return (
    <>
      <div className="chip orange" style={{ alignSelf: 'flex-start' }}>🎒 No seu dia a dia (Modo Escola)</div>
      <p>{txt}</p>
    </>
  );
}

/** Conteúdo completo de um tópico: explicação, analogia, ilustração, situação e pergunta. */
export function TopicCard({ topic, onAnswered, quiet }: { topic: Topic; onAnswered?: (correct: boolean) => void; quiet?: boolean }) {
  // quiet: ambiente só de leitura (Biblioteca) — Lina e Lume não falam sozinhos
  const narration = useGame((s) => s.settings.narration) && !quiet;
  const lumeReads = useGame((s) => s.settings.lumeReads !== false) && !quiet;
  const [live, setLive] = useState(false);
  useEffect(() => {
    useGame.getState().markTopic(topic.id);
    setLive(false);
  }, [topic.id]);
  // a Lina lê a leitura em voz alta (ligado por padrão; dá para desligar nas configurações)
  useEffect(() => {
    if (lumeReads && !live && !HQ_TOPICS.has(topic.id)) speak(`${topic.title}. ${topic.explanation}. ${topic.analogy}. ${topic.situation}`, true, 'main', { character: 'lina' });
    return () => stopSpeaking();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topic.id, lumeReads, live]);
  if (live) return <div className="panel"><InteractiveLesson topicIds={[topic.id]} onClose={() => setLive(false)} /></div>;
  if (HQ_TOPICS.has(topic.id)) {
    return (
      <div className="col" style={{ gap: 10 }}>
        <HqVideo key={topic.id} title={topic.title} scenes={topicScenes(topic)} textSummary={
          <div className="col small" style={{ gap: 6 }}>
            <p><b>📘 Explicação simples:</b> {topic.explanation}</p>
            <p><b>💡 Analogia:</b> {topic.analogy}</p>
            <p><b>🎨 Ilustração:</b> {topic.illustration.join(' · ')}</p>
            <p><b>🧩 Situação prática:</b> {topic.situation}</p>
          </div>
        } />
        <EscolaExample topic={topic} card />
        <QuestionCard q={topic.question} onAnswered={onAnswered} narration={narration} hint={`${topic.id} ${topic.title}`} />
      </div>
    );
  }
  return (
    <div className="col" style={{ gap: 10 }}>
      <button className="il-start" onClick={() => { stopSpeaking(); setLive(true); }}>
        <span className="grow"><b>▶ Assistir à aula interativa</b><small>A Lina e o Lume explicam este assunto, com cartões para tocar e uma pergunta no meio.</small></span>
      </button>
      <div className="card-light col">
        <div className="row">
          <span style={{ fontSize: 30 }}>{topic.icon}</span>
          <h3 className="grow">{topic.title}</h3>
          <SpeechControls />
          <button className="btn xs light" onClick={() => speak(`${topic.title}. ${topic.explanation}. ${topic.analogy}. ${topic.situation}`, true, 'main', { character: 'lina' })} aria-label="Ouvir de novo">
            🔊
          </button>
        </div>
        <LessonArt k={artFor(topic.id)} />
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
        <EscolaExample topic={topic} />
      </div>
      <QuestionCard q={topic.question} onAnswered={onAnswered} narration={narration} hint={`${topic.id} ${topic.title}`} />
    </div>
  );
}

export function QuestionCard({ q, onAnswered, narration = false, hint }: { q: Question; onAnswered?: (correct: boolean) => void; narration?: boolean; hint?: string }) {
  const [sel, setSel] = useState<number | null>(null);
  const [round, setRound] = useState(0);
  const [alt, setAlt] = useState(false);
  const escola = useLearn((s) => s.escola);
  const answered = sel !== null;
  useEffect(() => { setSel(null); setRound(0); setAlt(false); }, [q]);
  const concept = conceptOf(hint, q.q, q.explanation);
  const altText = altFor(concept, escola);
  // na segunda tentativa as alternativas trocam de lugar (para não acertar só pela posição)
  const order = q.options.map((_, i) => i);
  if (round > 0) order.push(order.shift()!);
  return (
    <div className="card-light col">
      <div className="chip red" style={{ alignSelf: 'flex-start' }}>❓ Pergunta de compreensão{round > 0 ? ' · nova tentativa' : ''}</div>
      <div className="bold">{q.q}</div>
      {order.map((i, pos) => (
        <button
          key={`${round}-${i}`}
          className={`quiz-opt ${answered ? (i === q.answer ? 'right' : i === sel ? 'wrong' : '') : ''}`}
          disabled={answered}
          onClick={() => {
            setSel(i);
            const ok = i === q.answer;
            useLearn.getState().note(concept, ok);
            if (narration) speak(ok ? 'Isso mesmo!' : 'Quase! Veja a explicação.', true);
            onAnswered?.(ok);
          }}
        >
          {String.fromCharCode(65 + pos)}) {q.options[i]}
        </button>
      ))}
      {answered && <div className={`notice ${sel === q.answer ? 'ok' : 'warn'}`} role="status">{sel === q.answer ? <>🎉 <b>Parabéns, correto!</b> </> : <>❌ <b>Não foi dessa vez.</b> A resposta certa é <b>{q.options[q.answer]}</b>. </>}{q.explanation}</div>}
      {answered && sel !== q.answer && (
        alt ? (
          <div className="adapt-box" role="status">
            <b>🔁 Lina: vou explicar de outro jeito{escola ? ' (Modo Escola)' : ''}</b>
            <p>{altText ?? q.explanation}</p>
            <button className="btn sm yellow" onClick={() => { setSel(null); setAlt(false); setRound((r) => r + 1); }}>↻ Tentar de novo</button>
          </div>
        ) : (
          <button className="btn sm yellow" style={{ alignSelf: 'flex-start' }} onClick={() => { setAlt(true); if (narration && altText) speak(altText, true, 'main', { character: 'lina' }); }}>🔁 Explicar de outro jeito</button>
        )
      )}
    </div>
  );
}

/** Aula da Biblioteca: agora interativa, narrada pela Lina e pelo Lume. */
export function LessonPlayer({ lessonId, onClose }: { lessonId: string; onClose: () => void }) {
  return <InteractiveLesson lessonId={lessonId} onClose={onClose} />;
}
