import { useEffect, useState } from 'react';
import { speak } from './Common';
import { type Question, type Topic } from '../data/library';
import { useGame } from '../store/game';
import InteractiveLesson from './InteractiveLesson';
import type { HqScene } from './HqVideo';
import HqComic from './HqComic';
import { appInText } from './HqPhoneLink';
import LessonArt, { artFor } from './LessonArt';
import { useLearn } from '../store/learn';
import { altFor, conceptOf } from '../data/adapt';
import { localTopic } from '../i18n/library';
import { translate } from '../i18n';

/** A leitura vira uma HQ da Lina e do Lume (com o MESMO texto, sem mudar o conteúdo). */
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
  const out: HqScene[] = chunks.map((c, i) => ({ who: i % 2 ? 'lume' : 'lina', art: arts[i % arts.length] ?? t.icon, caption: i === 0 ? `${t.icon} ${t.title}` : i === 1 ? translate('📘 Explicação simples') : undefined, text: c }));
  out.push({ who: out.length % 2 ? 'lume' : 'lina', art: '💡', caption: translate('💡 Analogia'), text: t.analogy });
  t.illustration.forEach((x, i) => out.push({ who: out.length % 2 ? 'lume' : 'lina', art: firstEmoji(x) ?? t.icon, caption: i === 0 ? '🎨 Ilustração' : undefined, text: x.replace(firstEmoji(x) ?? '', '').trim() || x }));
  out.push({ who: out.length % 2 ? 'lume' : 'lina', art: '🧩', caption: translate('🧩 Situação prática'), text: t.situation });
  // quando uma fala cita o celular, o quadrinho ao lado é um link que abre o app
  return out.flatMap((sc) => { const a = appInText(sc.text); return a ? [sc, { who: sc.who, text: '', phoneLink: a }] : [sc]; });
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
  const lng = useGame((s) => s.settings.lang) ?? 'pt';
  const lt = localTopic(topic, lng);
  useEffect(() => {
    useGame.getState().markTopic(topic.id);
  }, [topic.id]);
  // toda leitura da Biblioteca é uma história em quadrinhos estática da Lina e do Lume (sem vídeo e sem áudio; o texto é o mesmo)
  return (
      <div className="col" style={{ gap: 10 }}>
        <HqComic key={topic.id + lng} title={lt.title} scenes={topicScenes(lt)} art={<LessonArt k={artFor(topic.id)} />} />
        <EscolaExample topic={topic} card />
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
