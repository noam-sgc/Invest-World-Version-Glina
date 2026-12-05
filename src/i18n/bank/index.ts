import b1 from './b1.json';
import b2 from './b2.json';
import b3 from './b3.json';
import b4 from './b4.json';

/**
 * Perguntas dos testes (teste inicial, teste final e desafios do Lume) em inglês e espanhol.
 * Cada pergunta: [enunciado, alternativas…, explicação]; as do Invest Games ("g…") começam pelo tema.
 */
type Tr = Record<string, { en: string[]; es: string[] }>;
const TR: Tr = { ...b1, ...b2, ...b3, ...b4 } as Tr;

/** Registra os pares português → inglês/espanhol no dicionário (tela e voz). */
export function registerBankPairs(rows: Record<string, string[]>, en: Record<string, string>, es: Record<string, string>) {
  for (const [id, pt] of Object.entries(rows)) {
    const t = TR[id];
    if (!t || t.en.length !== pt.length || t.es.length !== pt.length) continue;
    pt.forEach((p, i) => {
      if (!(p in en)) en[p] = t.en[i];
      if (!(p in es)) es[p] = t.es[i];
    });
  }
}
