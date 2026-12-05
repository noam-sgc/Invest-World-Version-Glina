import type { Topic } from '../../data/library';
import { localize } from '../../utils';
import p1 from './part1.json';
import p2 from './part2.json';
import p3 from './part3.json';
import p4 from './part4.json';
import p5 from './part5.json';
import p6 from './part6.json';

/**
 * Conteúdos da Biblioteca Financeira em inglês e espanhol (os textos das videoaulas, das leituras e das perguntas).
 * Cada assunto: [título, explicação, analogia, situação, ilustração[], pergunta, opções[], explicação da resposta].
 */
type Row = [string, string, string, string, string[], string, string[], string];
const TR: Record<string, { en: Row; es: Row }> = { ...p1, ...p2, ...p3, ...p4, ...p5, ...p6 } as unknown as Record<string, { en: Row; es: Row }>;

/** O assunto no idioma pedido (português volta igual). Valores em R$ seguem a moeda da cidade. */
export function localTopic(t: Topic, lang: string | undefined): Topic {
  if (!lang || lang === 'pt') return t;
  const r = TR[t.id]?.[lang as 'en' | 'es'];
  if (!r) return t;
  const L = localize;
  return {
    ...t,
    title: L(r[0]),
    explanation: L(r[1]),
    analogy: L(r[2]),
    situation: L(r[3]),
    illustration: r[4].map(L),
    question: { ...t.question, q: L(r[5]), options: r[6].map(L), explanation: L(r[7]) },
  };
}

/** Registra os pares português → inglês/espanhol no dicionário da tela (leituras e cartões da Biblioteca). */
export function registerLibraryPairs(topics: Topic[], en: Record<string, string>, es: Record<string, string>) {
  for (const t of topics) {
    const tr = TR[t.id];
    if (!tr) continue;
    const pt: string[] = [t.title, t.explanation, t.analogy, t.situation, ...t.illustration, t.question.q, ...t.question.options, t.question.explanation];
    const flat = (r: Row) => [r[0], r[1], r[2], r[3], ...r[4], r[5], ...r[6], r[7]];
    const e = flat(tr.en), s = flat(tr.es);
    if (e.length !== pt.length || s.length !== pt.length) continue;
    pt.forEach((p, i) => {
      if (!(p in en)) en[p] = e[i];
      if (!(p in es)) es[p] = s[i];
    });
  }
}
