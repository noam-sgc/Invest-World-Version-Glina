import { useEffect, useMemo, useRef, useState } from 'react';
import { LumeSVG } from './Characters';
import { SpeechControls, speak, stopSpeaking, useSpeech, whenSpeechDone } from './Common';
import LessonArt, { artFor, type ArtKey } from './LessonArt';
import { askLumeAbout } from './LumeWidget';
import { LENSES, moduleOfLesson, type LensKey } from '../data/course';
import { TOPIC_MAP, type Topic } from '../data/library';
import { LESSON_MAP } from '../data/lessons';
import { useGame } from '../store/game';
import { toast } from '../store/ui';
import LinaVideo from './LinaVideo';
import { useLearn } from '../store/learn';
import { altFor, conceptOf } from '../data/adapt';
import { localTopic } from '../i18n/library';

/** Frases da aula (o que a Lina e o Lume dizem em volta do conteúdo) em cada idioma. */
type Lng = 'pt' | 'en' | 'es';
const PH: Record<Lng, {
  open: (tl: string) => string[]; hello: (tl: string) => string; helloDuo: (tl: string) => string; nextDuo: (o: string) => string;
  agree: string; part: (a: number, b: number) => string; newTopic: string; reveal: string; revealDuo: string; think: string; example: string;
  all: string; some: (c: number, t: number) => string; right: string; almost: (a: string) => string;
}> = {
  pt: {
    open: (tl) => [`Chegou a hora de aprender sobre ${tl}!`, `Agora vamos falar sobre ${tl}. Presta atenção, que é importante!`, `Pessoal, chegou a hora de entender ${tl}.`],
    hello: (tl) => `Olá, pessoal! Nesta aula vamos falar sobre ${tl}. Bora aprender juntos?`,
    helloDuo: (tl) => `Olá, pessoal! Nesta aula, eu e o Lume vamos falar sobre ${tl}. Vamos começar, Lume?`,
    nextDuo: (o) => `${o} Né, Lume?`,
    agree: 'É isso aí, Lina!', part: (a, b) => `Parte ${a} de ${b}: `, newTopic: 'Novo assunto',
    reveal: 'Agora é com você: toque em cada cartão para ver como funciona, passo a passo.',
    revealDuo: 'Pessoal, agora é com vocês: toquem em cada cartão para ver como funciona, passo a passo.',
    think: 'Pense assim:', example: 'Olha um exemplo, Lume:',
    all: 'Parabéns! Você acertou tudo. Mandou muito bem!', some: (c, t) => `Aula concluída! Você acertou ${c} de ${t}. Vamos rever o que faltou?`,
    right: 'Isso mesmo!', almost: (a) => `Quase! A resposta certa é ${a}.`,
  },
  en: {
    open: (tl) => [`It's time to learn about ${tl}!`, `Now let's talk about ${tl}. Pay attention, this is important!`, `Everyone, it's time to understand ${tl}.`],
    hello: (tl) => `Hi, everyone! In this lesson we're going to talk about ${tl}. Shall we learn together?`,
    helloDuo: (tl) => `Hi, everyone! In this lesson, Lume and I are going to talk about ${tl}. Shall we start, Lume?`,
    nextDuo: (o) => `${o} Right, Lume?`,
    agree: "That's right, Lina!", part: (a, b) => `Part ${a} of ${b}: `, newTopic: 'New topic',
    reveal: "Now it's your turn: tap each card to see how it works, step by step.",
    revealDuo: "Now it's your turn, everyone: tap each card to see how it works, step by step.",
    think: 'Think of it this way:', example: "Here's an example, Lume:",
    all: 'Congratulations! You got everything right. Great job!', some: (c, t) => `Lesson complete! You got ${c} out of ${t} right. Shall we review what you missed?`,
    right: "That's right!", almost: (a) => `Almost! The right answer is: ${a}.`,
  },
  es: {
    open: (tl) => [`¡Llegó la hora de aprender sobre ${tl}!`, `Ahora vamos a hablar de ${tl}. ¡Presta atención, que es importante!`, `Chicos, llegó la hora de entender ${tl}.`],
    hello: (tl) => `¡Hola a todos! En esta clase vamos a hablar de ${tl}. ¿Aprendemos juntos?`,
    helloDuo: (tl) => `¡Hola a todos! En esta clase, Lume y yo vamos a hablar de ${tl}. ¿Empezamos, Lume?`,
    nextDuo: (o) => `${o} ¿Verdad, Lume?`,
    agree: '¡Así es, Lina!', part: (a, b) => `Parte ${a} de ${b}: `, newTopic: 'Nuevo tema',
    reveal: 'Ahora te toca a ti: toca cada tarjeta para ver cómo funciona, paso a paso.',
    revealDuo: 'Ahora les toca a ustedes: toquen cada tarjeta para ver cómo funciona, paso a paso.',
    think: 'Piénsalo así:', example: 'Mira un ejemplo, Lume:',
    all: '¡Felicidades! Acertaste todo. ¡Muy bien hecho!', some: (c, t) => `¡Clase terminada! Acertaste ${c} de ${t}. ¿Repasamos lo que faltó?`,
    right: '¡Exacto!', almost: (a) => `¡Casi! La respuesta correcta es: ${a}.`,
  },
};
const LABELS: Record<Lng, Record<string, string>> = {
  pt: {},
  en: { '📘 Explicação simples': '📘 Simple explanation', '👆 Toque em cada etapa': '👆 Tap each step', '💡 Pense assim': '💡 Think of it this way', '🧩 Na prática': '🧩 In practice', '🎒 No seu dia a dia': '🎒 In your everyday life', '❓ Pausa para pensar': '❓ Time to think' },
  es: { '📘 Explicação simples': '📘 Explicación sencilla', '👆 Toque em cada etapa': '👆 Toca cada etapa', '💡 Pense assim': '💡 Piénsalo así', '🧩 Na prática': '🧩 En la práctica', '🎒 No seu dia a dia': '🎒 En tu día a día', '❓ Pausa para pensar': '❓ Pausa para pensar' },
};

type Who = 'lina' | 'lume';
type Kind = 'intro' | 'talk' | 'reveal' | 'quiz' | 'lenses';
interface Step { kind: Kind; who: Who; text: string; label: string; topic: number; art: ArtKey; items?: string[] }

const sentences = (t: string) => t.split(/(?<=[.!?])\s+(?=[A-ZÁÉÍÓÚÂÊÔÃÕÇ0-9"“(])/).map((s) => s.trim()).filter(Boolean);
const plain = (s: string) => s.replace(/\p{Extended_Pictographic}|️|‍/gu, '').replace(/[⬆⬇➡↔]/g, '').trim();

/** Monta o roteiro da aula: a Lina e o Lume se revezam, com etapas para tocar e perguntas no meio. */
// imagens que se revezam na lousa ao longo do assunto (a principal e outras relacionadas)
const RELATED: Partial<Record<ArtKey, ArtKey[]>> = {
  globe: ['globe', 'exchange', 'stock', 'wallet', 'risk'], exchange: ['exchange', 'globe', 'tax', 'wallet'], stock: ['stock', 'globe', 'compound', 'risk'],
  security: ['security', 'registry', 'chain', 'wallet'], tax: ['tax', 'exchange', 'analysis', 'globe'], wallet: ['wallet', 'risk', 'compound', 'globe'],
  risk: ['risk', 'wallet', 'analysis', 'stock'], token: ['token', 'chain', 'registry', 'cota'], chain: ['chain', 'registry', 'token', 'security'],
  cota: ['cota', 'company', 'token', 'stock'], offshore: ['offshore', 'globe', 'tax', 'registry'], funds: ['funds', 'wallet', 'stock', 'globe'],
  company: ['company', 'cota', 'stock', 'compound'], bond: ['bond', 'compound', 'risk', 'wallet'], compound: ['compound', 'bond', 'inflation', 'goals'],
};
const artAt = (base: ArtKey, n: number) => { const l = RELATED[base] ?? [base, 'analysis', 'wallet']; return l[n % l.length]; };

function buildSteps(topics: Topic[], _lessonId?: string, conversa = false, escola = false, lang: Lng = 'pt'): Step[] {
  const P = PH[lang];
  const lb = (l: string) => LABELS[lang][l] ?? l;
  const out: Step[] = [];
  topics.forEach((t, ti) => {
    const base = artFor(t.id);
    let n = 0;
    const art0 = base;
    const nextArt = () => (conversa ? artAt(base, ++n) : base);
    let lumeFirst = true;
    const lumeSays = (txt: string) => { if (!conversa || !lumeFirst) return txt; lumeFirst = false; return `${P.agree} ${txt}`; };
    const n0 = topics.length > 1 ? P.part(ti + 1, topics.length) : '';
    const art = art0;
    // abertura de cada assunto falando com quem assiste
    const tl = t.title.toLowerCase();
    const OPEN = P.open(tl);
    if (conversa) {
      const intro = ti === 0 ? P.helloDuo(tl) : P.nextDuo(OPEN[(ti - 1) % OPEN.length]);
      out.push({ kind: 'intro', who: 'lina', label: `🎬 ${n0 || P.newTopic}`.replace(/: $/, ''), topic: ti, art, text: intro });
    } else out.push({ kind: 'intro', who: ti % 2 ? 'lume' : 'lina', label: `🎬 ${n0 || P.newTopic}`.replace(/: $/, ''), topic: ti, art, text: ti === 0 ? P.hello(tl) : OPEN[(ti - 1) % OPEN.length] });
    const ss = sentences(t.explanation);
    const half = Math.ceil(ss.length / 2);
    const a = ss.slice(0, half).join(' '), b = ss.slice(half).join(' ');
    if (conversa) {
      // o Lume responde primeiro ("É isso aí, Lina!") e a Lina completa
      out.push({ kind: 'talk', who: 'lume', label: lb('📘 Explicação simples'), topic: ti, art: nextArt(), text: lumeSays(a) });
      if (b) out.push({ kind: 'talk', who: 'lina', label: lb('📘 Explicação simples'), topic: ti, art: nextArt(), text: b });
    } else {
      out.push({ kind: 'talk', who: 'lina', label: lb('📘 Explicação simples'), topic: ti, art, text: a });
      if (b) out.push({ kind: 'talk', who: 'lume', label: lb('📘 Explicação simples'), topic: ti, art, text: b });
    }
    if (t.illustration?.length) out.push({ kind: 'reveal', who: 'lume', label: lb('👆 Toque em cada etapa'), topic: ti, art: nextArt(), items: t.illustration, text: conversa ? P.revealDuo : P.reveal });
    out.push({ kind: 'talk', who: 'lume', label: lb('💡 Pense assim'), topic: ti, art: nextArt(), text: conversa ? lumeSays(`${P.think} ${t.analogy}`) : t.analogy });
    out.push({ kind: 'talk', who: 'lina', label: lb('🧩 Na prática'), topic: ti, art: nextArt(), text: conversa ? `${P.example} ${t.situation}` : t.situation });
    // Modo Escola: a Lina dá um exemplo do dia a dia de adolescentes
    const teen = escola && lang === 'pt' ? altFor(conceptOf(t.id, t.title), true) : null; // exemplos do Modo Escola ainda só em português
    if (teen) out.push({ kind: 'talk', who: 'lina', label: lb('🎒 No seu dia a dia'), topic: ti, art: nextArt(), text: teen });
    out.push({ kind: 'quiz', who: 'lina', label: lb('❓ Pausa para pensar'), topic: ti, art: conversa ? 'analysis' : art, text: t.question.q });
  });
  return out;
}

function Cast({ who, talking }: { who: Who; talking: boolean }) {
  return (
    <div className="il-cast" aria-hidden="true">
      <div className={`il-who lina ${who === 'lina' ? 'on' : ''} ${who === 'lina' && talking ? 'talking' : ''}`}>
        <LinaVideo clip="busto" alt="Lina" />
        <span>Lina</span>
      </div>
      <div className={`il-who lume ${who === 'lume' ? 'on' : ''} ${who === 'lume' && talking ? 'talking' : ''}`}>
        <LumeSVG size={110} talking={who === 'lume' && talking} />
        <span>Lume</span>
      </div>
    </div>
  );
}

/**
 * Aula interativa narrada pela Lina e pelo Lume: ilustração animada do assunto, falas em balões
 * (cada um com a sua voz), cartões para tocar, perguntas no meio da aula e resumo no fim.
 */
/** Legenda que vai aparecendo palavra por palavra, no ritmo da fala (completa quando a fala acaba). */
function Typewriter({ text }: { text: string }) {
  const words = useMemo(() => text.split(/(\s+)/), [text]);
  const [n, setN] = useState(0);
  const speaking = useSpeech((s) => s.speaking);
  const narration = useGame((s) => s.settings.narration !== false);
  const started = useRef(false);
  useEffect(() => { setN(0); started.current = false; }, [text]);
  useEffect(() => { if (speaking) started.current = true; else if (started.current) setN(words.length); }, [speaking, words.length]);
  useEffect(() => {
    if (n >= words.length) return;
    const msPerChar = narration ? 62 : 38;
    const t = setTimeout(() => setN((x) => x + 2), Math.max(40, (words[n]?.length ?? 1) * msPerChar));
    return () => clearTimeout(t);
  }, [n, words, narration]);
  return <span className="tw">{words.slice(0, n).join('')}<span className="tw-rest">{words.slice(n).join('')}</span></span>;
}

/** Aulas que já usam o formato de videoaula (Lina e Lume dentro do vídeo). */
export const VIDEO_LESSONS = new Set(['a20']);

export default function InteractiveLesson({ lessonId, topicIds, onClose }: { lessonId?: string; topicIds?: string[]; onClose: () => void }) {
  const videoMode = !!lessonId && VIDEO_LESSONS.has(lessonId);
  const lesson = lessonId ? LESSON_MAP[lessonId] : undefined;
  const lng = (useGame((s) => s.settings.lang) ?? 'pt') as Lng;
  const topics = useMemo(() => (topicIds ?? lesson?.topics ?? []).map((t) => TOPIC_MAP[t]).filter(Boolean).map((t) => localTopic(t, lng)), [lessonId, topicIds?.join('|'), lng]); // eslint-disable-line react-hooks/exhaustive-deps
  const escola = useLearn((s) => s.escola);
  const steps = useMemo(() => buildSteps(topics, lessonId, !!lessonId && VIDEO_LESSONS.has(lessonId), escola, lng), [topics, lessonId, escola, lng]);
  const module = lessonId ? moduleOfLesson(lessonId) : undefined;
  const narration = useGame((s) => s.settings.narration !== false);

  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [done, setDone] = useState(false);
  const [revealed, setRevealed] = useState<number[]>([]);
  const [answers, setAnswers] = useState<Record<number, number>>({}); // tópico -> opção escolhida
  const [altOn, setAltOn] = useState<Record<number, boolean>>({}); // tópico -> explicação de outro jeito aberta
  const [lensOpen, setLensOpen] = useState<LensKey[]>([]);
  const [talking, setTalking] = useState(false);
  const step = steps[Math.min(i, steps.length - 1)];
  const topic = topics[step?.topic ?? 0];
  const alive = useRef(true);
  useEffect(() => () => { alive.current = false; stopSpeaking(); }, []);

  const say = (text: string, who: Who) => {
    if (!narration) return;
    setTalking(true);
    speak(text, true, 'main', { character: who });
  };

  // ao entrar em cada passo: quem fala lê o balão
  useEffect(() => {
    if (done || !step) return;
    setRevealed([]);
    setLensOpen([]);
    if (step.kind === 'intro' || step.kind === 'talk' || step.kind === 'reveal' || step.kind === 'lenses') say(step.text, step.who);
    if (step.kind === 'quiz' && answers[step.topic] === undefined) say(`${step.text}`, step.who);
    useGame.getState().markTopic(topic.id);
    return () => stopSpeaking();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i, done]);

  // a fala acabou: tira a animação de "falando"
  useEffect(() => {
    if (!talking) return;
    return whenSpeechDone(() => { if (alive.current) setTalking(false); }, 60000);
  }, [talking, i]);

  const next = () => {
    stopSpeaking();
    if (i < steps.length - 1) setI(i + 1);
    else finish();
  };
  const prev = () => { stopSpeaking(); if (i > 0) setI(i - 1); };

  // anda sozinha nas falas (como um filme); para nas etapas de tocar e nas perguntas
  useEffect(() => {
    if (done || !playing || !step || (step.kind !== 'intro' && step.kind !== 'talk')) return;
    const minMs = Math.max(2500, Math.min(16000, step.text.length * (narration ? 30 : 65)));
    let cancel = () => {};
    const t = setTimeout(() => { cancel = narration ? whenSpeechDone(next, 45000) : (next(), () => {}); }, minMs);
    return () => { clearTimeout(t); cancel(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i, playing, done, narration]);

  const correct = topics.filter((t, k) => answers[k] === t.question.answer).length;
  const finish = () => {
    stopSpeaking();
    setDone(true);
    if (lesson) {
      useGame.getState().completeLesson(lesson.id, { correct, total: topics.length });
      toast({ icon: '🎓', title: `Aula ${lesson.number || ''} concluída!`.replace('  ', ' '), body: `Perguntas: ${correct}/${topics.length} · +${60 + correct * 10} XP`, kind: 'success' });
    }
    const all = correct === topics.length;
    setTimeout(() => say(all ? PH[lng].all : PH[lng].some(correct, topics.length), 'lina'), 300);
  };

  if (!topics.length) return <div className="notice warn">Aula sem conteúdo.</div>;

  const header = (
    <div className="il-head">
      <div className="grow" style={{ minWidth: 0 }}>
        <div className="tiny bold" style={{ color: 'var(--yellow)' }}>
          {lesson ? `${lesson.course ? 'CURSO INTERNACIONAL · ' : ''}${lesson.number ? `AULA ${lesson.number}` : 'AULA'}` : 'AULA INTERATIVA'} · COM A LINA E O LUME
        </div>
        <h3 style={{ margin: 0 }}>{lesson?.title ?? topics[0].title}</h3>
      </div>
      <SpeechControls compact />
      <button className="btn sm ghost" onClick={() => { stopSpeaking(); onClose(); }} aria-label="Fechar a aula">✕</button>
    </div>
  );

  if (done) {
    const all = correct === topics.length;
    return (
      <div className="il-root">
        {header}
        <div className="il-done">
          <Cast who="lina" talking={talking} />
          <h2>{all ? '🎉 Aula concluída com nota máxima!' : '🎓 Aula concluída!'}</h2>
          <div className="il-score">{topics.map((t, k) => <span key={k} className={answers[k] === t.question.answer ? 'ok' : 'bad'}>{answers[k] === t.question.answer ? '✓' : '✗'}</span>)}</div>
          <p>Você acertou <b>{correct}</b> de <b>{topics.length}</b>.</p>
          <div className="il-recap">
            {topics.map((t, k) => (
              <div key={t.id} className={`il-recap-item ${answers[k] === t.question.answer ? 'ok' : 'bad'}`}>
                <LessonArt k={artFor(t.id)} caption={false} />
                <div>
                  <b>{t.icon} {t.title}</b>
                  <div className="small">{sentences(t.explanation)[0]}</div>
                  {answers[k] !== t.question.answer && <div className="tiny" style={{ marginTop: 4 }}>✗ Resposta certa: <b>{t.question.options[t.question.answer]}</b>. {t.question.explanation}</div>}
                </div>
              </div>
            ))}
          </div>
          {lesson && <div className="small muted">Agora pratique na cidade: {lesson.activities.slice(0, 3).join(' · ')}</div>}
          <div className="row wrap" style={{ justifyContent: 'center' }}>
            <button className="btn ghost" onClick={() => { setAnswers({}); setDone(false); setI(0); setPlaying(true); }}>↻ Ver a aula de novo</button>
            <button className="btn yellow" onClick={() => { stopSpeaking(); onClose(); }}>{lesson ? 'Praticar no ambiente' : 'Voltar'}</button>
          </div>
        </div>
      </div>
    );
  }

  const quizAnswer = answers[step.topic];
  const answered = step.kind === 'quiz' && quizAnswer !== undefined;
  const speaker: Who = step.kind === 'quiz' && answered ? (quizAnswer === topic.question.answer ? 'lume' : 'lina') : step.who;
  const subText = step.kind === 'quiz' && answered
    ? quizAnswer === topic.question.answer
      ? <span>🎉 {PH[lng].right} {topic.question.explanation}</span>
      : <span>{PH[lng].almost(topic.question.options[topic.question.answer])} {topic.question.explanation}</span>
    : <Typewriter text={step.text} />;
  // errou? a Lina explica de outro jeito (no Modo Escola, com exemplo da idade) e dá para tentar de novo
  const altText = topic && lng === 'pt' ? altFor(conceptOf(topic.id, topic.title), escola) : null; // outros idiomas: usa a analogia traduzida
  const retry = step.kind === 'quiz' && answered && quizAnswer !== topic.question.answer ? (
    altOn[step.topic] ? (
      <div className="adapt-box" role="status">
        <b>🔁 Lina: vou explicar de outro jeito{escola ? ' (Modo Escola)' : ''}</b>
        <p>{altText ?? topic.analogy}</p>
        <button className="btn sm yellow" onClick={() => { stopSpeaking(); setAnswers((a) => { const c = { ...a }; delete c[step.topic]; return c; }); setAltOn((o) => ({ ...o, [step.topic]: false })); }}>↻ Tentar de novo</button>
      </div>
    ) : (
      <button className="btn sm yellow" style={{ alignSelf: 'flex-start' }} onClick={() => { setAltOn((o) => ({ ...o, [step.topic]: true })); say(altText ?? topic.analogy, 'lina'); }}>🔁 Explicar de outro jeito</button>
    )
  ) : null;
  const canNext = step.kind === 'quiz' ? answered : step.kind === 'reveal' ? revealed.length >= (step.items?.length ?? 0) : true;

  return (
    <div className="il-root">
      {header}
      <div className="il-progress" aria-label={`Passo ${i + 1} de ${steps.length}`}>
        {topics.map((t, k) => {
          const first = steps.findIndex((s) => s.topic === k);
          return (
            <button key={t.id} className={`il-chip ${k === step.topic ? 'on' : k < step.topic ? 'past' : ''}`} onClick={() => { stopSpeaking(); setI(first); }} title={t.title}>
              <span>{t.icon}</span><small>{t.title}</small>
            </button>
          );
        })}
      </div>
      <div className="progress" aria-hidden="true"><div style={{ width: `${((i + 1) / steps.length) * 100}%` }} /></div>

      {videoMode ? (
        <>
          <div className="il-video" key={i}>
            <div className="ilv-studio" aria-hidden="true" />
            <div className="ilv-board"><LessonArt k={step.art} caption={false} /></div>
            <div className="ilv-chip">{step.label} · {topic.icon} {step.kind === 'lenses' ? module?.title : topic.title}</div>
            <div className={`ilv-lina ${speaker === 'lina' ? 'on' : ''}`}><LinaVideo clip="busto" alt="Lina" /></div>
            <div className={`ilv-lume ${speaker === 'lume' ? 'on' : ''}`}><LumeSVG size={140} talking={speaker === 'lume' && talking} /></div>
            <div className={`ilv-sub ${speaker}`} role="status" aria-live="polite">
              <b>{speaker === 'lina' ? 'Lina' : 'Lume'}</b>
              {subText}
            </div>
          </div>
          <div className={`ilv-sub-out ${speaker}`} aria-hidden="true"><b>{speaker === 'lina' ? 'Lina' : 'Lume'}</b>{subText}</div>
          <div className="ilv-inter">
          {step.kind === 'reveal' && (
            <div className="il-cards">
              {step.items!.map((it, k) => {
                const open = revealed.includes(k);
                return (
                  <button key={k} className={`il-card ${open ? 'open' : ''}`} disabled={open} style={{ animationDelay: `${k * 0.08}s` }}
                    onClick={() => {
                      const r = [...revealed, k];
                      setRevealed(r);
                      say(plain(it), k % 2 ? 'lina' : 'lume');
                      if (r.length >= step.items!.length && playing) setTimeout(() => { if (alive.current) whenSpeechDone(next, 8000); }, 900);
                    }}>
                    <span className="il-card-n">{k + 1}</span>
                    {open ? <span className="il-card-txt">{it}</span> : <span className="il-card-q">?</span>}
                  </button>
                );
              })}
            </div>
          )}

          {step.kind === 'quiz' && (
            <div className="il-quiz">
              {topic.question.options.map((o, k) => (
                <button key={k}
                  className={`quiz-opt ${answered ? (k === topic.question.answer ? 'right' : k === quizAnswer ? 'wrong' : '') : ''}`}
                  disabled={answered}
                  onClick={() => {
                    setAnswers((a) => ({ ...a, [step.topic]: k }));
                    const ok = k === topic.question.answer;
                    useLearn.getState().note(conceptOf(topic.id, topic.title), ok);
                    say(ok ? `${PH[lng].right} ${topic.question.explanation}` : `${PH[lng].almost(topic.question.options[topic.question.answer])} ${topic.question.explanation}`, ok ? 'lume' : 'lina');
                  }}>
                  {String.fromCharCode(65 + k)}) {o}
                </button>
              ))}
            </div>
          )}
          {retry}

          {step.kind === 'lenses' && module && (
            <div className="il-lenses">
              {LENSES.map((l, k) => {
                const open = lensOpen.includes(l.key);
                return (
                  <button key={l.key} className={`il-lens ${open ? 'open' : ''}`} style={{ ['--c' as string]: l.color }}
                    onClick={() => { if (!open) setLensOpen([...lensOpen, l.key]); say(`${l.label}. ${module.lenses[l.key]}`, k % 2 ? 'lina' : 'lume'); }}>
                    <span className="il-lens-ico">{l.icon}</span>
                    <b>{l.label}</b>
                    {open && <span className="small">{module.lenses[l.key]}</span>}
                  </button>
                );
              })}
            </div>
          )}
          </div>
        </>
      ) : (
      <div className="il-stage" key={i}>
        <div className="il-left">
          <div className="il-label">{step.label}</div>
          <LessonArt k={step.art} />
          <div className="il-topic"><span>{topic.icon}</span> {step.kind === 'lenses' ? module?.title : topic.title}</div>
        </div>
        <div className="il-right">
          <Cast who={step.kind === 'quiz' && answered ? (quizAnswer === topic.question.answer ? 'lume' : 'lina') : step.who} talking={talking} />
          <div className={`il-bubble ${step.kind === 'quiz' && answered ? (quizAnswer === topic.question.answer ? 'lume' : 'lina') : step.who}`} role="status" aria-live="polite">
            <b>{(step.kind === 'quiz' && answered ? (quizAnswer === topic.question.answer ? 'lume' : 'lina') : step.who) === 'lina' ? 'Lina' : 'Lume'}</b>
            {step.kind === 'quiz' && answered
              ? quizAnswer === topic.question.answer
                ? <span>🎉 {PH[lng].right} {topic.question.explanation}</span>
                : <span>{PH[lng].almost(topic.question.options[topic.question.answer])} {topic.question.explanation}</span>
              : <span>{step.text}</span>}
          </div>

          {step.kind === 'reveal' && (
            <div className="il-cards">
              {step.items!.map((it, k) => {
                const open = revealed.includes(k);
                return (
                  <button key={k} className={`il-card ${open ? 'open' : ''}`} disabled={open} style={{ animationDelay: `${k * 0.08}s` }}
                    onClick={() => {
                      const r = [...revealed, k];
                      setRevealed(r);
                      say(plain(it), k % 2 ? 'lina' : 'lume');
                      if (r.length >= step.items!.length && playing) setTimeout(() => { if (alive.current) whenSpeechDone(next, 8000); }, 900);
                    }}>
                    <span className="il-card-n">{k + 1}</span>
                    {open ? <span className="il-card-txt">{it}</span> : <span className="il-card-q">?</span>}
                  </button>
                );
              })}
            </div>
          )}

          {step.kind === 'quiz' && (
            <div className="il-quiz">
              {topic.question.options.map((o, k) => (
                <button key={k}
                  className={`quiz-opt ${answered ? (k === topic.question.answer ? 'right' : k === quizAnswer ? 'wrong' : '') : ''}`}
                  disabled={answered}
                  onClick={() => {
                    setAnswers((a) => ({ ...a, [step.topic]: k }));
                    const ok = k === topic.question.answer;
                    useLearn.getState().note(conceptOf(topic.id, topic.title), ok);
                    say(ok ? `${PH[lng].right} ${topic.question.explanation}` : `${PH[lng].almost(topic.question.options[topic.question.answer])} ${topic.question.explanation}`, ok ? 'lume' : 'lina');
                  }}>
                  {String.fromCharCode(65 + k)}) {o}
                </button>
              ))}
            </div>
          )}
          {retry}

          {step.kind === 'lenses' && module && (
            <div className="il-lenses">
              {LENSES.map((l, k) => {
                const open = lensOpen.includes(l.key);
                return (
                  <button key={l.key} className={`il-lens ${open ? 'open' : ''}`} style={{ ['--c' as string]: l.color }}
                    onClick={() => { if (!open) setLensOpen([...lensOpen, l.key]); say(`${l.label}. ${module.lenses[l.key]}`, k % 2 ? 'lina' : 'lume'); }}>
                    <span className="il-lens-ico">{l.icon}</span>
                    <b>{l.label}</b>
                    {open && <span className="small">{module.lenses[l.key]}</span>}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
      )}

      <div className="il-controls">
        <button className="btn ghost" disabled={i === 0} onClick={prev} aria-label="Voltar um passo">⏮ Voltar</button>
        <button className="btn yellow" onClick={() => { if (playing) stopSpeaking(); setPlaying(!playing); }} aria-label={playing ? 'Pausar a aula' : 'Continuar a aula'}>{playing ? '⏸ Pausar' : '▶ Continuar'}</button>
        <button className={`btn ${canNext ? 'green' : 'ghost'}`} disabled={!canNext} onClick={next} aria-label="Avançar">
          {i < steps.length - 1 ? (step.kind === 'quiz' ? 'Continuar ▶' : 'Avançar ⏭') : 'Concluir aula ✓'}
        </button>
        <button className="btn ghost" onClick={() => say(step.kind === 'quiz' && answered ? topic.question.explanation : step.text, step.who)} aria-label="Ouvir de novo">🔊 Ouvir de novo</button>
        <div className="spacer" />
        <button className="btn ghost" onClick={() => { stopSpeaking(); setPlaying(false); askLumeAbout(topic.id); }}>💬 Perguntar ao Lume</button>
      </div>
      {!canNext && <div className="tiny muted" style={{ textAlign: 'center' }}>{step.kind === 'quiz' ? 'Escolha uma resposta para continuar.' : 'Toque em todos os cartões para continuar.'}</div>}
    </div>
  );
}
