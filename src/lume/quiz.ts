import { registerLocalizable } from '../utils';
import { localSymbol } from '../utils';
import { ASSETS, KIND_LABEL } from '../data/assets';
import { EXCHANGE_FEES } from '../data/exchange';
import { GLOSSARY } from '../data/library';
import { BANK_1 } from '../data/questionBank1';
import { BANK_2 } from '../data/questionBank2';
import { BANK_3 } from '../data/questionBank3';
import type { BankQuestion, Concept } from '../data/questionTypes';
import type { LearnedFact } from '../store/game';
import { tokenize } from './brain';

/**
 * Motor de questões do Lume:
 * - banco com ~200 questões de 4 alternativas sobre os assuntos do jogo;
 * - cada teste sorteia uma questão por assunto, priorizando as ainda não respondidas, e embaralha as alternativas;
 * - quando o banco de um assunto acaba, o Lume GERA questões novas (cálculos com dados do jogo,
 *   definições do glossário com alternativas parecidas e o que ele aprendeu pesquisando na internet).
 */
export const BANK: BankQuestion[] = [...BANK_1, ...BANK_2, ...BANK_3];

export const CONCEPT_LABEL: Record<Concept, string> = {
  cota: 'Cotas',
  acao: 'Ações',
  tokenizacao: 'Tokenização',
  registro: 'Blockchain e registro',
  carteira: 'Carteira',
  risco: 'Riscos',
  golpes: 'Golpes e segurança',
  diversificacao: 'Diversificação',
  papeis: 'Emissor, custódia e corretora',
  fundos: 'Fundos, ETFs e RSDRs',
  cambio: 'Câmbio',
  juros: 'Juros',
  inflacao: 'Inflação',
  rendafixa: 'Renda fixa',
  bolsa: 'Bolsa e taxas',
  orcamento: 'Orçamento',
  credito: 'Crédito e dívidas',
  empreender: 'Empreendedorismo',
  perfil: 'Perfil e liquidez',
  internacional: 'Investimento internacional',
  offshore: 'Offshore',
  nacional: 'Investimento nacional',
  intlbasico: 'Básico para investimento internacional',
};

/** Assuntos medidos no teste inicial e no final (para comparar a evolução por assunto). */
export const CORE: Concept[] = ['cota', 'registro', 'tokenizacao', 'carteira', 'offshore', 'acao', 'nacional', 'internacional', 'risco', 'golpes'];
export const ALL_CONCEPTS = Object.keys(CONCEPT_LABEL) as Concept[];

export interface QuizItem extends BankQuestion {
  generated?: boolean;
}

const shuffle = <T>(a: T[]) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};
const pick = <T>(a: T[]) => a[Math.floor(Math.random() * a.length)];
const rint = (a: number, b: number) => Math.round(a + Math.random() * (b - a));
const money = (v: number) => `${localSymbol()} ${v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const pctf = (v: number, d = 1) => `${(v * 100).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d })}%`;
const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7).toString(36);

/** Embaralha as alternativas mantendo a referência da correta. */
export function shuffleOptions(q: BankQuestion): QuizItem {
  const order = shuffle(q.options.map((_, i) => i));
  return { ...q, options: order.map((i) => q.options[i]), answer: order.indexOf(q.answer) };
}

/** Alternativas numéricas distintas (garante 4 diferentes). */
function numericQ(concept: Concept, q: string, correct: number, wrong: number[], fmt: (v: number) => string, explanation: string): QuizItem {
  const seen = new Set([fmt(correct)]);
  const opts = [fmt(correct)];
  for (const w of [...wrong, correct * 1.1, correct * 0.9, correct * 1.25, correct * 0.75]) {
    const f = fmt(w);
    if (!seen.has(f) && w > 0) {
      seen.add(f);
      opts.push(f);
    }
    if (opts.length === 4) break;
  }
  return { id: `gen-${concept}-${hash(q + opts.join())}`, concept, q, options: opts, answer: 0, explanation, source: 'lume', generated: true };
}

/** Pergunta de definição com alternativas parecidas (as mais próximas em palavras, para ficar difícil). */
function definitionQ(concept: Concept, term: string, def: string, pool: { term: string; def: string }[], source: BankQuestion['source'] = 'lume', url?: string): QuizItem | null {
  const tk = new Set(tokenize(def));
  const others = pool
    .filter((g) => g.term !== term && g.def !== def)
    .map((g) => ({ g, sim: tokenize(g.def).filter((t) => tk.has(t)).length + Math.random() * 0.5 }))
    .sort((a, b) => b.sim - a.sim)
    .slice(0, 3)
    .map((x) => x.g.def);
  if (others.length < 3) return null;
  const q = source === 'web' ? `🔎 Pesquisa do Lume: qual frase descreve "${term}"?` : `📖 Qual é a melhor definição de "${term}"?`;
  return { id: `gen-${concept}-${hash(term + def)}`, concept, q, options: [def, ...others], answer: 0, explanation: `${term}: ${def}`, source, sourceUrl: url, generated: true };
}

/** Palavras que ligam termos do glossário e pesquisas da internet aos assuntos. */
const CONCEPT_WORDS: Record<Concept, string[]> = {
  cota: ['cota', 'ltda', 'socio', 'contrato social'],
  acao: ['acao', 'acoes', 'dividend', 'acionista', 's.a', 'sociedade anonima'],
  tokenizacao: ['token', 'tokeniz'],
  registro: ['blockchain', 'hash', 'bloco', 'contrato inteligente', 'registro'],
  carteira: ['carteira', 'patrimonio', 'preco medio'],
  risco: ['risco', 'volatil', 'liquidez'],
  golpes: ['golpe', 'piramide', 'phishing', 'fraude', 'seguranca'],
  diversificacao: ['diversific', 'correlac'],
  papeis: ['emissor', 'custodia', 'corretora', 'fgc', 'cvm'],
  fundos: ['fundo', 'etf', 'fii', 'indice', 'bdr', 'rsdr'],
  cambio: ['cambio', 'dolar', 'moeda', 'spread'],
  juros: ['juro', 'selic', 'cdi'],
  inflacao: ['inflac', 'ipca', 'deflac', 'poder de compra'],
  rendafixa: ['renda fixa', 'cdb', 'tesouro', 'lci', 'lca', 'debenture', 'titulo'],
  bolsa: ['bolsa', 'pregao', 'ipo', 'emolumento', 'home broker'],
  orcamento: ['orcamento', 'gasto', 'reserva', 'meta'],
  credito: ['credito', 'cartao', 'divida', 'emprestimo', 'cet', 'parcel'],
  empreender: ['empresa', 'lucro', 'receita', 'capital', 'empreend', 'caixa'],
  perfil: ['perfil', 'suitability', 'objetivo', 'liquidez', 'prazo'],
  internacional: ['exterior', 'internacional', 'export', 'import', 'pais'],
  offshore: ['offshore', 'paraiso fiscal', 'conta no exterior', 'holding'],
  nacional: ['nacional', 'tesouro', 'cdb', 'lci', 'lca', 'fgc'],
  intlbasico: ['corretora', 'custodia', 'bolsa mundial', 'spread', 'cambio', 'risco cambial', 'exterior', 'cotas mundiais', 'bitributac'],
};
const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
export const conceptOf = (text: string): Concept | null => {
  const t = norm(text);
  let best: Concept | null = null;
  let score = 0;
  for (const c of ALL_CONCEPTS) {
    const s = CONCEPT_WORDS[c].filter((w) => t.includes(w)).length;
    if (s > score) {
      score = s;
      best = c;
    }
  }
  return best;
};

/** Gera uma questão nova sobre o assunto. */
export function generate(concept: Concept, learned: LearnedFact[] = []): QuizItem {
  const g = GENERATORS[concept]?.();
  if (g) return g;
  // pesquisas da internet sobre o assunto
  const web = learned.filter((f) => conceptOf(f.title + ' ' + f.extract) === concept);
  const pool = [...GLOSSARY, ...learned.map((f) => ({ term: f.title, def: firstSentence(f.extract) }))];
  if (web.length && Math.random() < 0.6) {
    const f = pick(web);
    const q = definitionQ(concept, f.title, firstSentence(f.extract), pool, 'web', f.url);
    if (q) return q;
  }
  const terms = GLOSSARY.filter((x) => conceptOf(x.term + ' ' + x.def) === concept);
  const t = pick(terms.length ? terms : GLOSSARY);
  return definitionQ(concept, t.term, t.def, pool) ?? GEN_FALLBACK();
}

export const firstSentence = (s: string) => {
  const m = s.match(/^(.{40,260}?[.!?])(\s|$)/);
  return (m ? m[1] : s.slice(0, 220)).trim();
};

const GEN_FALLBACK = (): QuizItem => GENERATORS.juros!()!;

const GENERATORS: Partial<Record<Concept, () => QuizItem | null>> = {
  juros: () => {
    const P = rint(5, 50) * 100;
    const r = rint(3, 14) / 100;
    const n = rint(2, 5);
    const comp = P * Math.pow(1 + r, n);
    const simp = P * (1 + r * n);
    return numericQ('juros', `🧮 SR$ ${P.toLocaleString('pt-BR')} aplicados a ${Math.round(r * 100)}% ao ano, com juros compostos, por ${n} anos, viram aproximadamente:`, comp, [simp, P * Math.pow(1 + r, n - 1), P * (1 + r) * n], money, `${P} × (1 + ${r.toFixed(2)})^${n} ≈ ${comp.toFixed(2)}. Com juros simples seriam ${simp.toFixed(2)}.`);
  },
  cambio: () => {
    const amount = rint(5, 40) * 100;
    const rate = rint(380, 620) / 100;
    const spread = rint(2, 6) / 100;
    const got = amount / (rate * (1 + spread / 2));
    return numericQ('cambio', `💱 O dólar siliciano comercial está a ${rate.toFixed(2)} e a casa de câmbio cobra spread de ${Math.round(spread * 100)}% (metade na venda). Com ${amount.toLocaleString('pt-BR')} em moeda local, você compra cerca de:`, got, [amount / rate, amount * rate, amount / (rate * (1 + spread))], (v) => `SD$ ${v.toFixed(2)}`, `${amount} ÷ (${rate.toFixed(2)} × ${(1 + spread / 2).toFixed(3)}) ≈ ${got.toFixed(2)}.`);
  },
  inflacao: () => {
    const nom = rint(6, 16) / 100;
    const inf = rint(2, 9) / 100;
    const real = (1 + nom) / (1 + inf) - 1;
    return numericQ('inflacao', `📈 Um investimento rendeu ${Math.round(nom * 100)}% no ano e a inflação foi ${Math.round(inf * 100)}%. O ganho real foi de aproximadamente:`, real, [nom - inf + 0.012, nom + inf, nom * inf + 0.01, nom], (v) => pctf(v), `(1 + ${nom}) ÷ (1 + ${inf}) − 1 ≈ ${(real * 100).toFixed(1)}%.`);
  },
  cota: () => {
    const total = pick([100, 200, 250, 400, 500, 1000]);
    const mine = rint(1, Math.floor(total / 4));
    const profit = rint(10, 90) * 100;
    const part = (mine / total) * profit;
    return numericQ('cota', `🍕 Uma empresa limitada tem ${total} cotas e distribuiu SR$ ${profit.toLocaleString('pt-BR')} de lucro. Quem tem ${mine} cotas recebe:`, part, [(mine / 100) * profit, profit / mine, (mine / total) * 100], money, `${mine} ÷ ${total} = ${((mine / total) * 100).toFixed(2)}% de ${profit}.`);
  },
  carteira: () => {
    const w = rint(10, 60) / 100;
    const r = rint(-25, 30) / 100;
    const c = w * r;
    return numericQ('carteira', `👛 Um ativo representa ${Math.round(w * 100)}% da sua carteira e variou ${r >= 0 ? '+' : ''}${Math.round(r * 100)}%. O efeito dele na carteira inteira foi de:`, Math.abs(c) < 0.0005 ? 0.001 : c, [r, w, r / w], (v) => `${v >= 0 ? '+' : ''}${pctf(v)}`, `${Math.round(w * 100)}% × ${Math.round(r * 100)}% = ${(c * 100).toFixed(1)}%.`);
  },
  bolsa: () => {
    const v = rint(20, 300) * 100;
    if (Math.random() < 0.5) {
      const fee = v * EXCHANGE_FEES.trade * 2;
      return numericQ('bolsa', `🏛️ Você comprou SR$ ${v.toLocaleString('pt-BR')} em ações e depois vendeu pelo mesmo valor. Com taxa de negociação de ${(EXCHANGE_FEES.trade * 100).toFixed(2)}% em cada operação, quanto pagou de taxas no total?`, fee, [fee / 2, v * EXCHANGE_FEES.trade * 10, v * 0.03], money, `${(EXCHANGE_FEES.trade * 100).toFixed(2)}% × ${v} × 2 operações.`);
    }
    const offer = v * 10;
    const fees = EXCHANGE_FEES.listing + offer * (EXCHANGE_FEES.underwriting + EXCHANGE_FEES.registration);
    return numericQ('bolsa', `🔔 Uma empresa vai abrir capital vendendo SR$ ${offer.toLocaleString('pt-BR')} em ações. Taxas: listagem SR$ ${EXCHANGE_FEES.listing}, coordenador ${(EXCHANGE_FEES.underwriting * 100).toFixed(0)}% e registro ${(EXCHANGE_FEES.registration * 100).toFixed(1)}%. Quanto ela paga de taxas?`, fees, [offer * EXCHANGE_FEES.underwriting, fees - EXCHANGE_FEES.listing, offer * 0.1], money, 'Listagem fixa + percentuais sobre o valor da oferta.');
  },
  acao: () => {
    const qty = rint(5, 60);
    const buy = rint(800, 4000) / 100;
    const sell = buy * (1 + rint(-30, 40) / 100);
    const res = (sell - buy) * qty;
    return numericQ('acao', `📄 Você comprou ${qty} ações a ${money(buy)} e vendeu a ${money(sell)}. O resultado, sem taxas, foi:`, res === 0 ? 0.01 : res, [sell - buy, sell * qty - buy, (sell - buy) * qty * 1.5], (v) => `${v >= 0 ? '+' : '−'}${money(Math.abs(v)).replace('SR$ ', 'SR$ ')}`, `(${sell.toFixed(2)} − ${buy.toFixed(2)}) × ${qty}.`);
  },
  diversificacao: () => {
    const wa = rint(2, 8) / 10;
    const ra = rint(-30, 30) / 100;
    const rb = rint(-5, 12) / 100;
    const tot = wa * ra + (1 - wa) * rb;
    return numericQ('diversificacao', `🧺 Uma carteira tem ${Math.round(wa * 100)}% em ações (que variaram ${Math.round(ra * 100)}%) e ${Math.round((1 - wa) * 100)}% em renda fixa (que rendeu ${Math.round(rb * 100)}%). O resultado da carteira foi:`, tot === 0 ? 0.001 : tot, [ra + rb, (ra + rb) / 2 + 0.013, ra], (v) => `${v >= 0 ? '+' : ''}${pctf(v)}`, 'Média ponderada pelos pesos de cada parte.');
  },
  credito: () => {
    const price = rint(5, 40) * 100;
    const n = pick([6, 10, 12, 18, 24]);
    const parc = (price * (1 + rint(8, 45) / 100)) / n;
    const extra = parc * n - price;
    return numericQ('credito', `💳 Um produto custa SR$ ${price.toLocaleString('pt-BR')} à vista ou ${n}× de SR$ ${parc.toFixed(2)}. Quanto você paga a mais no parcelado?`, extra, [parc, extra / n, parc * n], money, `${n} × ${parc.toFixed(2)} − ${price} = ${extra.toFixed(2)}.`);
  },
  orcamento: () => {
    const renda = rint(15, 80) * 100;
    const kind = pick([0.5, 0.3, 0.2]);
    const label = kind === 0.5 ? 'necessidades' : kind === 0.3 ? 'desejos' : 'poupar e investir';
    return numericQ('orcamento', `📒 Pela regra 50/30/20, com renda de SR$ ${renda.toLocaleString('pt-BR')}, quanto vai para ${label}?`, renda * kind, [renda * 0.5, renda * 0.3, renda * 0.2, renda * 0.25].filter((x) => x !== renda * kind), money, `${Math.round(kind * 100)}% de ${renda}.`);
  },
  empreender: () => {
    const rec = rint(20, 90) * 100;
    const cmv = rec * rint(35, 60) / 100;
    const fix = rint(3, 15) * 100;
    const lucro = rec - cmv - fix;
    return numericQ('empreender', `🏪 Uma loja faturou SR$ ${rec.toLocaleString('pt-BR')}, gastou SR$ ${Math.round(cmv).toLocaleString('pt-BR')} com mercadorias e SR$ ${fix.toLocaleString('pt-BR')} de aluguel. O lucro foi:`, lucro === 0 ? 1 : lucro, [rec - cmv, rec - fix, rec], (v) => (v >= 0 ? money(v) : `prejuízo de ${money(-v)}`), 'Lucro = receita − custos (mercadorias e aluguel).');
  },
  fundos: () => {
    const kinds = ['etf', 'fii', 'bdr', 'acao'] as const;
    const a = pick(ASSETS.filter((x) => (kinds as readonly string[]).includes(x.kind)));
    const label = (k: string) => (k === 'bdr' ? 'RSDR (recibo de ação estrangeira)' : k === 'acao' ? 'Ação de uma empresa' : k === 'etf' ? 'ETF (fundo de índice)' : 'FII (fundo imobiliário)');
    const opts = [label(a.kind), ...kinds.filter((k) => k !== a.kind).map(label)];
    return { id: `gen-fundos-${a.id}`, concept: 'fundos', q: `🏷️ Na Bolsa do jogo, "${a.name}" (${a.ticker}) é um(a):`, options: opts, answer: 0, explanation: `${a.name}: ${KIND_LABEL[a.kind] ?? a.kind}. ${a.description}`, source: 'lume', generated: true };
  },
};

/**
 * Sorteia um teste: uma questão por assunto (sem repetir as já respondidas enquanto houver no banco),
 * em ordem aleatória e com as alternativas embaralhadas.
 */
export function drawTest(seen: string[], learned: LearnedFact[] = [], concepts: Concept[] = CORE): QuizItem[] {
  const seenSet = new Set(seen);
  return shuffle(concepts).map((c) => {
    const pool = BANK.filter((q) => q.concept === c && !seenSet.has(q.id));
    const q = pool.length ? pick(pool) : generate(c, learned);
    return shuffleOptions(q);
  });
}

/** Uma questão avulsa (chat do Lume), de qualquer assunto ou de um assunto pedido. */
export function drawOne(seen: string[], learned: LearnedFact[] = [], concept?: Concept | null): QuizItem {
  return drawTest(seen, learned, [concept ?? pick(ALL_CONCEPTS)])[0];
}

export const bankProgress = (seen: string[]) => {
  const s = new Set(seen);
  const done = BANK.filter((q) => s.has(q.id)).length;
  return { done, total: BANK.length };
};

registerLocalizable(BANK);
