/**
 * Cérebro local do Lume — roda 100% no navegador, sem enviar nada para servidores.
 *
 * Combina:
 *  1. Detecção de intenções (saudação, ajuda/próximo passo, saldo, quiz, recomendações…)
 *  2. Calculadoras financeiras (juros simples/compostos, câmbio, porcentagem de cotas, inflação)
 *  3. Busca semântica BM25 sobre a base de conhecimento (FAQ + Biblioteca + Glossário),
 *     com radicalização (stemming) leve em português e mapa de sinônimos
 *  4. Memória de contexto (último tema) para "explica melhor", "dá um exemplo", "e o risco?"
 *  5. Consciência do estado do jogo (missões, saldo, empresa, ambiente atual)
 */
import { RADAR_EXPLAIN } from './radar';
import { FAQ } from './faq';
import { GLOSSARY, TOPICS, TOPIC_MAP } from '../data/library';
import { normalize } from '../utils';
import { setVocabulary, understand } from './language';
import { isGameTopic } from './web';
import { LESSONS } from '../data/lessons';
import type { LearnedFact } from '../store/game';
import { CONCEPT_LABEL, conceptOf, drawOne, firstSentence, type QuizItem } from './quiz';

export interface LumeAction {
  label: string;
  kind: 'library' | 'app' | 'screen' | 'goto' | 'station' | 'lesson' | 'module' | 'setting';
  target: string;
}

export interface LumeReply {
  text: string;
  chips: string[];
  action?: LumeAction;
  topicId?: string;
  /** pedir ao chat que pesquise isto na internet (fontes confiáveis) */
  research?: string;
}

export interface LumeContext {
  playerName: string;
  seenQuestions?: string[];
  cash: number;
  totalWealth: number;
  level: number;
  day: number;
  nextMissionTitle?: string;
  nextMissionHint?: string;
  hasCompany: boolean;
  building?: string | null;
  usdRate: number;
  selic: number;
  inflation: number;
  lastNews?: string;
  /** pontos de interação do prédio em que o jogador está */
  stations?: { id: string; label: string; verb: string }[];
  screen?: string;
  /** modalidade escolhida */
  track?: 'nacional' | 'internacional';
  /** passo atual da trilha do celular */
  /** resposta pronta do radar de bolsa (calculada com os preços de hoje) */
  radar?: { text: string; chips: string[] };
  /** o jogador desligou o Radar de Bolsa */
  radarOff?: boolean;
  guide?: { title: string; lume: string; todo: string; app: string; index: number; total: number; warn?: string } | null;
}

// ---------------- Processamento de linguagem ----------------

const STOP = new Set(
  'a o as os um uma uns umas de do da dos das no na nos nas em por para pra pro com sem que qual quais quem como onde quando e ou mas se eu voce vc tu ele ela me te lhe meu minha seu sua isso isto esse essa este esta aquele aquela ao aos ate sobre entre mais muito pouco ja tem ter ser sao foi era e eh esta estao sera seria fazer faz quero queria pode poderia saber sabe explica explique explicar fala falar diga dizer entender entendi coisa coisas tipo funciona funcionam significa significado lume oi ola por favor obrigado obrigada ne aqui ai la algum alguma'.split(' '),
);

const SYNONYMS: Record<string, string> = {
  grana: 'dinheiro', bufunfa: 'dinheiro', granas: 'dinheiro', reais: 'real', real: 'real',
  dolares: 'dolar', usd: 'dolar', euros: 'euro', libras: 'libra', ienes: 'iene', yen: 'iene',
  acoes: 'acao', papeis: 'acao', papel: 'acao', bolsa: 'bolsa', b3: 'bolsa',
  cripto: 'token', criptomoeda: 'token', criptomoedas: 'token', tokens: 'token', tokenizada: 'tokenizacao', tokenizado: 'tokenizacao', tokenizar: 'tokenizacao', tokenizadas: 'tokenizacao',
  cotas: 'cota', quota: 'cota', quotas: 'cota', participacoes: 'participacao',
  poupar: 'poupanca', economizar: 'poupanca', guardar: 'poupanca', poupando: 'poupanca',
  gastos: 'despesa', gasto: 'despesa', despesas: 'despesa', contas: 'despesa', ganhos: 'receita', salario: 'receita', mesada: 'receita', renda: 'receita',
  juro: 'juros', rendimento: 'rentabilidade', rendimentos: 'rentabilidade', rende: 'rentabilidade', render: 'rentabilidade', retorno: 'rentabilidade', lucrar: 'lucro', lucros: 'lucro', prejuizos: 'prejuizo',
  perder: 'risco', perda: 'risco', perdas: 'risco', arriscado: 'risco', riscos: 'risco', seguro: 'risco', seguranca: 'seguranca',
  golpes: 'golpe', fraude: 'golpe', piramide: 'golpe', esquema: 'golpe',
  cambio: 'cambio', conversao: 'cambio', converter: 'cambio', trocar: 'cambio', cotacao: 'cotacao', cotacoes: 'cotacao',
  exterior: 'internacional', fora: 'internacional', estrangeiro: 'internacional', estrangeira: 'internacional', mundo: 'internacional', global: 'internacional',
  diversificar: 'diversificacao', diversificado: 'diversificacao', diversifica: 'diversificacao',
  empresa: 'empresa', negocio: 'empresa', loja: 'empresa', startup: 'empresa', empreender: 'empreendedorismo',
  carteira: 'carteira', patrimonio: 'carteira', blockchains: 'blockchain', bloco: 'blockchain', blocos: 'blockchain', registro: 'registro', registros: 'registro',
  precos: 'preco', caro: 'preco', barato: 'preco', inflacionado: 'inflacao', ipca: 'inflacao',
  dividendo: 'dividendos', proventos: 'dividendos', fundo: 'fundos', etf: 'etf', etfs: 'etf', fiis: 'fii', imobiliario: 'fii',
  tesouro: 'tesouro', titulo: 'titulo', titulos: 'titulo', cdbs: 'cdb', lcis: 'lci', lcas: 'lca',
  custodiante: 'custodia', emissora: 'emissor', contratos: 'contrato', inteligentes: 'inteligente',
  liquido: 'liquidez', resgatar: 'liquidez', sacar: 'liquidez', resgate: 'liquidez',
};

function stem(w: string): string {
  if (w.length <= 4) return w;
  const suffixes = ['izacoes', 'izacao', 'acoes', 'acao', 'mente', 'idade', 'ismo', 'ista', 'eiro', 'eira', 'ados', 'adas', 'ando', 'endo', 'indo', 'ados', 'ado', 'ada', 'ivo', 'iva', 'oes', 'ais', 'eis', 'es', 'as', 'os', 's'];
  for (const s of suffixes) if (w.endsWith(s) && w.length - s.length >= 4) return w.slice(0, -s.length);
  return w;
}

export function tokenize(text: string): string[] {
  return normalize(text)
    .split(/\s+/)
    .filter((w) => w && !STOP.has(w))
    .map((w) => SYNONYMS[w] ?? w)
    .map(stem);
}

// ---------------- Base de conhecimento + índice BM25 ----------------

interface Doc {
  id: string;
  kind: 'faq' | 'topic' | 'gloss' | 'web';
  text: string;
  answer: string;
  chips: string[];
  topicId?: string;
  tokens: string[];
  tf: Map<string, number>;
}

function buildDocs(): Doc[] {
  const docs: Omit<Doc, 'tokens' | 'tf'>[] = [];
  for (const f of FAQ) {
    // as variações de pergunta pesam mais (repetidas 3x)
    const qText = f.q.join(' . ');
    docs.push({ id: `faq:${f.id}`, kind: 'faq', text: `${qText} . ${qText} . ${qText} . ${f.a}`, answer: f.a, chips: f.follow ?? [], topicId: f.topic });
  }
  for (const t of TOPICS) {
    docs.push({
      id: `topic:${t.id}`,
      kind: 'topic',
      text: `${t.title} . ${t.title} . ${t.title} . ${t.explanation} . ${t.analogy}`,
      answer: `${t.explanation}\n\n💡 ${t.analogy}`,
      chips: ['Dá um exemplo', 'Me faz uma pergunta sobre isso'],
      topicId: t.id,
    });
  }
  for (const g of GLOSSARY) {
    docs.push({ id: `gloss:${g.term}`, kind: 'gloss', text: `${g.term} . ${g.term} . o que e ${g.term} . ${g.def}`, answer: `**${g.term}**: ${g.def}`, chips: [] });
  }
  for (const f of LEARNED) {
    docs.push({ id: `web:${f.title}`, kind: 'web', text: `${f.title} . ${f.title} . o que e ${f.title} . ${f.extract}`, answer: `**${f.title}** (pesquisei na ${f.source}): ${firstSentence(f.extract)}\n\n🔗 Fonte: ${f.url}`, chips: ['Me faz uma pergunta sobre isso'] });
  }
  return docs.map((d) => {
    const tokens = tokenize(d.text);
    const tf = new Map<string, number>();
    tokens.forEach((t) => tf.set(t, (tf.get(t) ?? 0) + 1));
    return { ...d, tokens, tf };
  });
}

let INDEX: { docs: Doc[]; df: Map<string, number>; avgLen: number } | null = null;
let LEARNED: LearnedFact[] = [];
/** Atualiza o que o Lume aprendeu pesquisando (refaz o índice de busca). */
export function setLearned(facts: LearnedFact[]) {
  LEARNED = facts ?? [];
  INDEX = null;
}

function index() {
  if (INDEX) return INDEX;
  const docs = buildDocs();
  const df = new Map<string, number>();
  for (const d of docs) for (const t of new Set(d.tokens)) df.set(t, (df.get(t) ?? 0) + 1);
  const avgLen = docs.reduce((a, d) => a + d.tokens.length, 0) / docs.length;
  INDEX = { docs, df, avgLen };
  const words = new Set<string>();
  for (const d of docs) normalize(d.text).split(/[^a-z0-9]+/).forEach((w) => words.add(w));
  NAV.forEach((n) => n.words.forEach((w) => w.split(' ').forEach((x) => words.add(x))));
  ['quero', 'onde', 'como', 'leva', 'levar', 'ir', 'aula', 'videoaula', 'aprender', 'pesquise', 'pesquisar', 'jogar', 'andar', 'entrar', 'salvar', 'sair', 'celular', 'mapa', 'empresa', 'missao'].forEach((w) => words.add(w));
  setVocabulary(words);
  return INDEX;
}

export function search(query: string, k = 3): { doc: Doc; score: number; coverage: number }[] {
  const { docs, df, avgLen } = index();
  const q = tokenize(query);
  if (!q.length) return [];
  const N = docs.length;
  const k1 = 1.4;
  const b = 0.7;
  const scored = docs.map((d) => {
    let score = 0;
    for (const term of q) {
      const f = d.tf.get(term);
      if (!f) continue;
      const n = df.get(term) ?? 0;
      const idf = Math.log(1 + (N - n + 0.5) / (n + 0.5));
      score += idf * ((f * (k1 + 1)) / (f + k1 * (1 - b + (b * d.tokens.length) / avgLen)));
    }
    // bônus para FAQs (respostas mais conversacionais) e cobertura dos termos
    const coverage = q.filter((t) => d.tf.has(t)).length / q.length;
    score *= 0.6 + coverage;
    if (d.kind === 'faq') score *= 1.15;
    return { doc: d, score, coverage };
  });
  return scored.filter((s) => s.score > 0).sort((a, b) => b.score - a.score).slice(0, k);
}

// ---------------- Calculadoras ----------------

const parseNum = (s: string) => parseFloat(s.replace(/\./g, '').replace(',', '.'));
const fmt = (v: number) => v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function tryCalc(raw: string, ctx: LumeContext): LumeReply | null {
  const t = normalize(raw).replace(/\s+/g, ' ');
  const nums = (raw.match(/\d+(?:[.,]\d+)*/g) ?? []).map(parseNum);

  // Juros compostos/simples: "quanto rende 1000 a 10% ao ano por 5 anos"
  if (/(juro|rend|aplic|invist)/.test(t) && nums.length >= 3 && /%/.test(raw)) {
    const [P, r, n] = nums;
    const months = /mes/.test(t) && !/ano/.test(t.split(/por|durante|em/).pop() ?? '');
    const rate = r / 100;
    const simple = P * (1 + rate * n);
    const compound = P * Math.pow(1 + rate, n);
    const unit = months ? 'meses' : 'anos';
    return {
      text: `Vamos calcular! 🧮 Aplicando SR$ ${fmt(P)} a ${r}% por período durante ${n} ${unit}:\n\n• Juros simples: SR$ ${fmt(simple)} (ganho de ${fmt(simple - P)})\n• Juros compostos: SR$ ${fmt(compound)} (ganho de ${fmt(compound - P)})\n\nA diferença de SR$ ${fmt(compound - simple)} é o efeito "juros sobre juros" — a bola de neve! Lembre que na vida real há impostos, inflação e a taxa pode mudar.`,
      chips: ['O que é inflação?', 'O que são juros compostos?'],
      action: { label: 'Abrir simulador de juros', kind: 'library', target: 'sim:juros' },
      topicId: 'inflacao-juros',
    };
  }

  // Conversão: "100 dólares em reais solarios", "quanto é 500 reais solarios em dólar"
  const curMatch = t.match(/(dolar|dolares|euro|euros|libra|libras|iene|ienes)/);
  if (curMatch && nums.length >= 1 && /(real|reais|iw|quanto|convert|vale|custa|em )/.test(t)) {
    const v = nums[0];
    const rate = /euro/.test(curMatch[1]) ? ctx.usdRate * 1.088 : /libra/.test(curMatch[1]) ? ctx.usdRate * 1.265 : /iene/.test(curMatch[1]) ? ctx.usdRate / 150 : ctx.usdRate;
    const key = curMatch[1].startsWith('dolar') ? 'dolar' : curMatch[1].startsWith('euro') ? 'euro' : curMatch[1].startsWith('libra') ? 'libra' : 'iene';
    const NAMES: Record<string, [string, string]> = { dolar: ['dólar siliciano', 'dólares silicianos'], euro: ['euro valoriano', 'euros valorianos'], libra: ['libra boreal', 'libras boreais'], iene: ['iene zefírio', 'ienes zefírios'] };
    const nm = (q: number) => NAMES[key][q === 1 ? 0 : 1];
    const name = NAMES[key][0];
    const toForeign = /reais|real|iw/.test(t.slice(0, t.indexOf(curMatch[1]))) && t.indexOf('em ' + curMatch[1].slice(0, 4)) > -1;
    if (toForeign) {
      return { text: `Com a cotação fictícia aproximada de hoje (1 ${name} ≈ SR$ ${fmt(rate)}), SR$ ${fmt(v)} viram cerca de ${fmt(v / rate)} ${nm(v / rate)} fictícios — antes do spread da casa de câmbio, que deixa um pouco menos para você.`, chips: ['O que é spread?', 'Por que o dólar sobe?'], action: { label: 'Abrir app Câmbio', kind: 'app', target: 'cambio' }, topicId: 'cambio-conversao' };
    }
    return { text: `Com a cotação fictícia aproximada de hoje (1 ${name} ≈ SR$ ${fmt(rate)}), ${fmt(v)} ${nm(v)} fictícios equivalem a cerca de SR$ ${fmt(v * rate)}. Na casa de câmbio, o spread faz o preço de compra ser um pouco maior.`, chips: ['O que é spread?', 'O que é câmbio?'], action: { label: 'Abrir app Câmbio', kind: 'app', target: 'cambio' }, topicId: 'cambio-conversao' };
  }

  // Porcentagem de cotas: "10 cotas de 100", "tenho 25 de 200 cotas"
  if (/cota/.test(t) && nums.length >= 2) {
    const [a, b] = nums[0] < nums[1] ? [nums[0], nums[1]] : [nums[1], nums[0]];
    const p = (a / b) * 100;
    return { text: `${a} cotas de um total de ${b} representam ${fmt(p)}% da empresa (e dos lucros e perdas) (${a} ÷ ${b} = ${fmt(a / b)}). Se a empresa distribuir resultados, essa fatia recebe ${fmt(p)}% do valor distribuído.`, chips: ['O que é uma cota?', 'Cota tokenizada é ação?'], topicId: 'o-que-e-cota' };
  }

  // Inflação: "com inflação de 5% quanto vale 100 daqui a 3 anos"
  if (/inflac/.test(t) && nums.length >= 3) {
    const [r, v, n] = /%/.test(raw.split(/\d/)[1] ?? '') ? nums : [nums[0], nums[1], nums[2]];
    const future = v * Math.pow(1 + r / 100, n);
    return { text: `Com inflação de ${r}% ao ano, algo que custa SR$ ${fmt(v)} hoje custaria cerca de SR$ ${fmt(future)} em ${n} anos. Ou seja: o dinheiro parado perde poder de compra.`, chips: ['O que é poder de compra?', 'O que é IPCA?'], topicId: 'inflacao-juros' };
  }

  // Porcentagem genérica: "quanto é 10% de 500"
  const pm = t.match(/(\d+(?:[.,]\d+)?)\s*%?\s*(?:por cento)?\s*de\s*(\d+(?:[.,]\d+)?)/);
  if (pm && /%|por cento/.test(raw)) {
    const p = parseNum(pm[1]);
    const v = parseNum(pm[2]);
    return { text: `${fmt(p)}% de ${fmt(v)} = ${fmt((p / 100) * v)}. Dica: para calcular porcentagem, multiplique o valor pela porcentagem e divida por 100.`, chips: [] };
  }
  return null;
}

// ---------------- Intenções ----------------

const has = (t: string, ...words: string[]) => words.some((w) => t.includes(w));


import { smallTalk, stripGreeting, type TalkMem } from './smalltalk';

export interface LumeMemory {
  talk?: TalkMem;
  lastTopic?: string;
  pendingQuiz?: string; // topicId
  pendingItem?: QuizItem; // questão do banco aguardando resposta
  seen?: string[];
  /** pedido de explicação aguardando: explicar no chat ou ir para a Biblioteca */
  pendingExplain?: { query: string; target: string; label: string };
}

const EXPLAIN_CHIPS = ['Me explique sobre investimentos internacionais', 'Me explique sobre investimentos nacionais', 'Me explique como funciona uma ação'];
const plain = (x: string) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
let skipExplainAsk = false;

/** Respostas prontas para os pedidos de explicação mais comuns. */
const EXPLAIN_TEXT: { test: RegExp; text: string; chips: string[] }[] = [
  {
    test: /internaciona|exterior|fora do pais|outro pais/,
    text: '🌍 **Investimentos internacionais** são aplicações em ativos de outros países: ações e fundos de fora, títulos estrangeiros, ou RSDRs (recibos negociados aqui que representam ações de fora). Pontos-chave:\n• **Câmbio**: o resultado depende do preço do ativo E da moeda — o dólar pode ajudar ou atrapalhar.\n• **Diversificação**: você não fica dependente de um só país.\n• **Custos e regras**: spread, taxas, impostos e a corretora precisa ser regulada.\n• **Offshore** é uma estrutura (empresa no exterior) para organizar patrimônio — legal quando declarada, não é sinônimo de esconder dinheiro.\n• **Tokenização** registra a posse em blockchain, mas não elimina o risco da empresa nem do câmbio.',
    chips: ['O que é RSDR?', 'O que é risco cambial?', 'O que é offshore?'],
  },
  {
    test: /naciona|no brasil|em solara|aqui no pais|do pais/,
    text: '🏠 **Investimentos nacionais** são feitos no seu próprio país e na sua moeda:\n• **Renda fixa**: poupança, CDB, Tesouro — você empresta dinheiro e recebe juros (mais previsível).\n• **Renda variável**: ações, fundos imobiliários e ETFs — o preço sobe e desce com os resultados e as notícias.\n• **Cotas**: frações de uma empresa ou fundo; cotas tokenizadas têm a posse registrada em blockchain.\n• **Registro**: quem guarda a informação de que o ativo é seu (bolsa, corretora, blockchain).\n• Comece pela **reserva de emergência**, depois diversifique conforme seus objetivos e prazo.',
    chips: ['O que é CDB?', 'O que é reserva de emergência?', 'O que é diversificação?'],
  },
  {
    test: /\bacao\b|\bacoes\b/,
    text: '📈 **Uma ação** é um pedacinho de uma empresa de capital aberto, negociado na Bolsa:\n• Quem compra vira **sócio(a)**: participa dos lucros (dividendos) e também dos prejuízos.\n• O **preço muda** todo dia conforme oferta e procura, resultados e notícias.\n• Você compra e vende pela **corretora** (no jogo, o app IW Investimentos), pagando taxas.\n• A posse fica **registrada** na Bolsa/depositária, no seu nome.\n• Não há garantia de ganho: dá para perder dinheiro. Diversificar ajuda a reduzir o risco.\n• Diferente de uma **cota de empresa fechada**: a ação tem mercado aberto e regras de informação mais rígidas.',
    chips: ['O que são dividendos?', 'Ação é igual a cota?', 'Como compro uma ação no jogo?'],
  },
];


// ---------------- Navegação (o Lume muda o guia conforme o que o jogador quer fazer) ----------------

/** Lugares da cidade e o que o jogador costuma querer fazer em cada um. */
export const NAV: { place: string; name: string; does: string; words: string[] }[] = [
  { place: 'banco', name: 'Banco e Tesouro', does: 'planejar o orçamento e as metas, assistir às aulas de planejamento e renda fixa, guardar dinheiro, abrir conta, Tesouro e juros compostos', words: ['banco', 'orcamento', 'planejamento', 'metas', 'inflacao', 'aula', 'tesouro', 'poupar', 'guardar dinheiro', 'renda fixa', 'cdb', 'reserva', 'juros', 'deposit', 'sacar', 'poupanca', 'lci', 'lca'] },
  { place: 'financeiro', name: 'Centro Financeiro', does: 'comprar e vender ações, ver cotações e notícias da Bolsa', words: ['acoes', 'acao', 'bolsa', 'cotac', 'investir', 'comprar acoes', 'vender acoes', 'etf', 'fii', 'carteira', 'pregao'] },
  { place: 'empresarial', name: 'Distrito Empresarial', does: 'criar e gerenciar sua empresa, tokenizar e negociar cotas', words: ['empresa', 'negocio', 'empreend', 'startup', 'cotas', 'cota', 'tokenizar', 'socio', 'abrir capital', 'minha empresa'] },
  { place: 'digital', name: 'Mundo Digital', does: 'ver o registro em blockchain, criar um token e treinar segurança', words: ['blockchain', 'token', 'bloco', 'hash', 'cripto', 'seguranca', 'golpe', 'registro'] },
  { place: 'cambio', name: 'Centro de Câmbio', does: 'trocar moedas, ver o spread e o efeito do dólar siliciano nos importados', words: ['cambio', 'dolar', 'euro', 'moeda', 'trocar dinheiro', 'viajar', 'viagem', 'spread', 'importad'] },
  { place: 'global', name: 'Centro Global', does: 'investir no exterior, ver bolsas internacionais e offshore', words: ['exterior', 'internacional', 'offshore', 'outro pais', 'mundo', 'global', 'rsdr', 'fora do pais'] },
  { place: 'conectada', name: 'Economia Global Conectada', does: 'acompanhar notícias e cenários econômicos', words: ['noticia', 'economia', 'cenario', 'crise', 'telao'] },
  { place: 'biblioteca', name: 'Biblioteca Financeira', does: 'estudar os módulos, assistir às aulas e fazer quizzes', words: ['biblioteca', 'estudar', 'ler', 'modulo', 'livro', 'glossario'] },
  { place: 'escape1', name: 'Escape Room · Toca do Monstro do Câmbio', does: 'jogar a Fase 1 do Escape Room de Wall Street: dólar comercial, IOF e spread', words: ['escape room', 'escape', 'wall street', 'monstro', 'dolar comercial', 'iof'] },
  { place: 'escape2', name: 'Escape Room · Labirinto dos Impostos', does: 'jogar a Fase 2: declaração anual e imposto sobre dividendos do exterior', words: ['labirinto', 'impostos', 'declaracao', 'imposto de renda', 'dividendos exterior'] },
  { place: 'escape3', name: 'Escape Room · Crash', does: 'jogar a Fase 3: sobreviver a uma crise sem vender no pânico (Mãos de Diamante)', words: ['crash', 'panico', 'maos de diamante', 'crise'] },
  { place: 'escape4', name: 'Wall Street Scape · Pac-Man dos Impostos', does: 'jogar a Fase 4: coletar gemas de investimento, responder perguntas sobre impostos e fugir dos fantasmas-imposto', words: ['pac man', 'pacman', 'impostos', 'fliperama', 'gemas'] },
  { place: 'mercado', name: 'Mercado', does: 'fazer compras comparando preços e pagar no caixa (as aulas e o planejamento ficam no Banco)', words: ['mercado', 'supermercado', 'compras', 'comida', 'feira', 'comparar preco'] },
  { place: 'shopping', name: 'Shopping', does: 'comprar roupas, brinquedos e celulares e ver lojas de marcas', words: ['shopping', 'roupa', 'tenis', 'brinquedo', 'celular novo', 'loja', 'parcel'] },
  { place: 'restaurante', name: 'Restaurante', does: 'servir-se no buffet, comer e pagar a conta', words: ['restaurante', 'comer', 'almocar', 'jantar', 'fome', 'buffet', 'lanche'] },
  { place: 'casa', name: 'Minha Casa', does: 'descansar, organizar o orçamento, cofrinho e trocar de visual', words: ['casa', 'quarto', 'dormir', 'descansar', 'cama', 'cofrinho', 'guarda roupa'] },
];

const WANT = /\b(quero|queria|gostaria|vou|vamos|preciso|desejo|bora|me leva|me leve|leva me|levar|ir (ao|a|para|pro|na|no)|onde (fica|e|eu)|como (chego|vou|faco para ir)|me mostra|me mostre|como (faco|faz) para|quero ir)\b/;

function navIntent(t: string): (typeof NAV)[number] | null {
  if (!WANT.test(t)) return null;
  let best: (typeof NAV)[number] | null = null;
  let score = 0;
  for (const n of NAV) {
    const sc = n.words.filter((w) => t.includes(w)).length + (t.includes(normalize(n.name)) ? 3 : 0);
    if (sc > score) {
      score = sc;
      best = n;
    }
  }
  return best;
}

/** Ponto de interação dentro do prédio que combina com o que o jogador escreveu. */
function stationIntent(t: string, stations: { id: string; label: string; verb: string }[]) {
  let best: { id: string; label: string; verb: string } | null = null;
  let score = 0;
  for (const s of stations) {
    const words = normalize(`${s.label} ${s.verb}`).split(/[^a-z0-9]+/).filter((w) => w.length > 3);
    const sc = words.filter((w) => t.includes(w)).length;
    if (sc > score) {
      score = sc;
      best = s;
    }
  }
  return score > 0 ? best : null;
}

/** Aula (mini-aula) sobre um assunto. */
function lessonIntent(t: string) {
  if (!/\b(aula|videoaula|video aula|mini aula|miniaula|video|aprender|estudar|ensina|me ensina)\b/.test(t)) return null;
  const q = t.replace(/\b(quero|ver|assistir|uma|a|o|aula|videoaula|video|mini|sobre|de|aprender|estudar|me|ensina)\b/g, ' ');
  let best: (typeof LESSONS)[number] | null = null;
  let score = 0;
  const qt = tokenize(q);
  for (const l of LESSONS) {
    const lt = new Set(tokenize(l.title + ' ' + l.topics.map((x) => TOPIC_MAP[x]?.title ?? '').join(' ')));
    const sc = qt.filter((x) => lt.has(x)).length;
    if (sc > score) {
      score = sc;
      best = l;
    }
  }
  return score > 0 ? best : null;
}

export function think(input: string, ctx: LumeContext, mem: LumeMemory): LumeReply {
  const raw = input.trim();
  index();
  // Conversa natural: cumprimentos, humor, agradecimentos, curiosidades, bate-papo
  if (!mem.pendingExplain && !mem.pendingItem && !mem.pendingQuiz) {
    const tm = (mem.talk ??= { n: 0 });
    const st = smallTalk(raw, ctx.playerName, tm);
    if (st) return { text: st.text, chips: st.chips ?? defaultChips(ctx) };
    // "Oi, o que é inflação?" → cumprimenta e responde a pergunta
    const sg = stripGreeting(raw);
    if (sg.greeted) {
      const r = think(sg.rest, ctx, mem);
      return { ...r, text: `${(raw.match(/^(boa tarde|boa noite|bom dia|good \w+|buen\w+ \w+|hola|hello|hi|hey)/i)?.[0] ?? 'Oi').replace(/^./, (c) => c.toUpperCase())}, ${tm.name ?? ctx.playerName}! 😄 ${r.text}` };
    }
  }
  const t = understand(raw);
  if (!t) return { text: 'Pode perguntar! Estou aqui para ajudar com educação financeira e com o jogo. 🌍', chips: defaultChips(ctx) };

  // Pedido de explicação: o Lume pergunta se explica no chat ou leva para a Biblioteca
  const pr = plain(raw);
  if (/como funciona o radar|o que e o radar/.test(pr)) return { text: `📡 ${RADAR_EXPLAIN}`, chips: ['📡 Radar de bolsa', 'O que é diversificação?'] };
  if (mem.pendingExplain) {
    const pe = mem.pendingExplain;
    if (/biblioteca|leva|abr(e|ir)|modul|aula/.test(pr)) {
      mem.pendingExplain = undefined;
      return { text: `Ótimo! 📚 Abrindo a Biblioteca Financeira em **${pe.label}**: lá tem módulos completos, aulas narradas, atividades e quizzes.`, chips: [], action: { label: `Abrir ${pe.label}`, kind: 'library', target: pe.target } };
    }
    if (/aqui|chat|explica|pode|sim|resum/.test(pr)) {
      mem.pendingExplain = undefined;
      skipExplainAsk = true;
      try {
        return think(pe.query, ctx, mem);
      } finally {
        skipExplainAsk = false;
      }
    }
    mem.pendingExplain = undefined;
  }
  const explainAsk = /^(me )?(explique|explica|explicar|ensina|ensine|me ensina|me fala sobre|fala sobre)\b|^como funciona/.test(pr);
  if (explainAsk && !skipExplainAsk) {
    const target = /internaciona|exterior|fora do pais/.test(pr) ? { target: 'tab:internacional', label: 'Curso de Investimento Internacional' } : /naciona/.test(pr) ? { target: 'tab:nacional', label: 'Curso de Investimento Nacional' } : /\bacao\b|\bacoes\b/.test(pr) ? { target: 'acoes-dividendos', label: TOPIC_MAP['acoes-dividendos']?.title ?? 'Ações' } : (() => {
      const hit = search(t, 1)[0];
      const topicId = hit?.doc.topicId;
      return topicId && TOPIC_MAP[topicId] ? { target: topicId, label: TOPIC_MAP[topicId].title } : { target: 'tab:modulos', label: 'Módulos' };
    })();
    mem.pendingExplain = { query: raw, ...target };
    return {
      text: `Boa pergunta! 😊 Como você prefere?\n• 💬 **Explico aqui no chat**, de forma rápida e resumida;\n• 📚 **Vamos à Biblioteca Financeira** (${target.label}), onde há conteúdos mais amplos, módulos, atividades e mini-aulas sobre o assunto.`,
      chips: ['💬 Explica aqui no chat', '📚 Me leva para a Biblioteca'],
    };
  }
  if (skipExplainAsk) {
    const ex = EXPLAIN_TEXT.find((e) => e.test.test(pr));
    if (ex) return { text: `${ex.text}\n\nQuer se aprofundar? Posso abrir a Biblioteca Financeira.`, chips: [...ex.chips.slice(0, 2), 'Abrir na Biblioteca'], action: { label: 'Abrir a Biblioteca', kind: 'library', target: /internaciona|exterior/.test(pr) ? 'tab:internacional' : /naciona/.test(pr) ? 'tab:nacional' : 'tab:modulos' } };
  }

  // Resposta a uma questão do banco
  if (mem.pendingItem && /^[a-d]\)?$/i.test(raw.trim())) {
    const it = mem.pendingItem;
    const idx = raw.trim().toUpperCase().charCodeAt(0) - 65;
    mem.pendingItem = undefined;
    mem.seen = [...(mem.seen ?? []), it.id];
    const right = idx === it.answer;
    return {
      text: `${right ? '✅ Isso mesmo!' : `❌ Quase! A resposta certa é ${String.fromCharCode(65 + it.answer)}) ${it.options[it.answer]}.`} ${it.explanation}${it.sourceUrl ? `\n\n🔗 Fonte: ${it.sourceUrl}` : ''}`,
      chips: ['Outra pergunta', `Pergunta sobre ${CONCEPT_LABEL[it.concept].toLowerCase()}`],
    };
  }

  // Pesquisa na internet (fontes confiáveis)
  const rs = t.match(/^(?:🔎\s*)?(?:pesquis\w*|procur\w*|busc\w*|consult\w*)(?:\s+(?:na|pela)\s+(?:internet|web|net|wikipedia|rede))?\s*:?\s*(?:sobre|por|o que e|a respeito de)?\s*(.+)$/);
  if (rs && rs[1] && rs[1].length > 2) {
    return { text: `🔎 Vou pesquisar "${rs[1]}" em fontes confiáveis…`, chips: [], research: rs[1] };
  }
  if (has(t, 'dados reais', 'selic real', 'selic de verdade', 'dolar de verdade', 'dolar real hoje', 'inflacao real', 'indicadores reais', 'banco central hoje')) {
    return { text: '🔎 Vou buscar os indicadores reais no Banco Central…', chips: [], research: '__indicadores__' };
  }

  // Resposta a um quiz pendente
  if (mem.pendingQuiz && /^[a-d]\)?$/i.test(raw.trim())) {
    const topic = TOPIC_MAP[mem.pendingQuiz];
    const idx = raw.trim().toUpperCase().charCodeAt(0) - 65;
    mem.pendingQuiz = undefined;
    const right = idx === topic.question.answer;
    return {
      text: `${right ? '✅ Isso mesmo!' : `❌ Quase! A resposta certa é ${String.fromCharCode(65 + topic.question.answer)}) ${topic.question.options[topic.question.answer]}.`} ${topic.question.explanation}`,
      chips: ['Outra pergunta', 'Dá um exemplo'],
      topicId: topic.id,
    };
  }

  if (has(t, 'quem e voce', 'quem e vc', 'seu nome', 'o que voce faz', 'voce e uma ia', 'voce e um robo')) {
    return { text: 'Eu sou o Lume, um globinho curioso e o guia do Invest World! 🌍 Sou uma inteligência local: funciono aqui no seu aparelho, sem enviar suas perguntas para servidores. Conheço os conteúdos da Biblioteca Financeira, faço cálculos e acompanho seu progresso no jogo. Não recomendo investimentos — te ajudo a entender e decidir melhor.', chips: defaultChips(ctx) };
  }

  // Guia do celular: "me guia no celular", "qual o próximo passo no celular", "tutorial"
  if (/\b(tutorial|guia|passo a passo|me ensina a usar|como uso o celular|me ajuda no celular|proximo passo)\b/.test(t) && /\b(celular|app|apps|aplicativo|tutorial|guia)\b/.test(t)) {
    const g = ctx.guide;
    if (!g) return { text: '🎉 Você já concluiu toda a trilha do celular! Se quiser rever algum assunto, pergunte (ex.: "como funciona o câmbio?") ou abra o Guia do celular na Biblioteca.', chips: defaultChips(ctx), action: { label: 'Abrir o Guia na Biblioteca', kind: 'library', target: 'tab:celular' } };
    return {
      text: `🧭 Guia do celular (${ctx.track === 'internacional' ? 'Investimento Internacional' : 'Investimento Nacional'}) — passo ${g.index + 1} de ${g.total}: **${g.title}**\n${g.lume}\n\n👉 ${g.todo}${g.warn ? `\n\n⚠️ ${g.warn}` : ''}`,
      chips: ['Explique de outro jeito', 'Como funciona o mercado?', 'Como comprar uma ação?'],
      action: { label: 'Abrir no celular', kind: 'app', target: g.app },
    };
  }

  // Videoaulas: "quero ver a aula de offshore"
  const les = lessonIntent(t);
  if (les) {
    return { text: `🎬 A **Aula ${les.number} do Curso ${les.course}: ${les.title}** fala disso! Eu narro a aula e, no fim, te faço um quiz. Quer assistir agora?`, chips: ['Me faz uma pergunta sobre isso'], action: { label: `Assistir à Aula ${les.number} (${les.course})`, kind: 'lesson', target: les.id } };
  }

  // Dentro de um prédio: "quero me servir", "onde pago?" → leva até o ponto
  if (ctx.stations?.length && /\b(quero|onde|como|vou|leva|ir|ver|fazer|usar|comprar|pagar|me)\b/.test(t)) {
    const st = stationIntent(t, ctx.stations);
    if (st) return { text: `Bora! 🧭 Vou te levar até **${st.label}** — lá você pode ${st.verb.toLowerCase()}. Chegando, aperte Espaço (ou o botão).`, chips: ['O que mais tem aqui?'], action: { label: `Ir até ${st.label}`, kind: 'station', target: st.id } };
  }
  if (ctx.stations?.length && has(t, 'o que tem aqui', 'o que mais tem aqui', 'o que fazer aqui', 'o que da para fazer', 'o que eu faco aqui')) {
    return { text: `Aqui você pode:\n${ctx.stations.map((s) => `• **${s.label}**: ${s.verb}`).join('\n')}\n\nToque em um botão abaixo que eu te levo até lá!`, chips: ctx.stations.slice(0, 4).map((s) => `Quero ir: ${s.label}`) };
  }
  // Na cidade: "quero comprar ações", "me leva ao banco" → muda o guia (farol) e leva até lá
  const nav = navIntent(t);
  if (nav) {
    return {
      text: `Combinado! 🧭 Mudei o seu guia: o farol amarelo agora aponta para o **${nav.name}**, onde você pode ${nav.does}. ${ctx.screen === 'world' ? 'Já estou te levando — é só acompanhar!' : 'Quando estiver na cidade, siga o farol.'}`,
      chips: ['Voltar para a missão', 'O que mais posso fazer?'],
      action: { label: `Ir ao ${nav.name}`, kind: 'goto', target: nav.place },
    };
  }
  if (has(t, 'voltar para a missao', 'cancelar guia', 'voltar a missao', 'esquece o guia')) {
    return { text: 'Pronto! Voltei o farol para a sua missão. 🎯', chips: ['Qual minha próxima missão?'], action: { label: 'Voltar para a missão', kind: 'goto', target: '' } };
  }
  // Próximo passo / perdido
  if (has(t, 'proximo passo', 'o que eu faco', 'o que faco', 'to perdido', 'estou perdido', 'perdida', 'proxima missao', 'minha missao', 'o que fazer', 'me ajuda', 'ajuda', 'help', 'por onde comeco', 'nao sei o que fazer')) {
    const mission = ctx.nextMissionTitle
      ? `Sua próxima missão é: **${ctx.nextMissionTitle}**.\n👉 ${ctx.nextMissionHint}`
      : 'Você concluiu todas as missões disponíveis! Explore a Biblioteca, jogue com amigos ou crie novos negócios.';
    return { text: `${mission}\n\nDica: abra o Mapa (botão 🗺️) para ver os prédios e tocar em um deles para ir até lá.`, chips: ['Como eu ando pela cidade?', 'Para que serve o celular?'] };
  }

  // Radar de bolsa: bom momento para comprar e melhores cidades
  if (has(t, 'como funciona o radar', 'o que e o radar')) {
    return { text: `📡 ${RADAR_EXPLAIN}`, chips: ['Radar de bolsa', 'O que é diversificação?'] };
  }
  if (ctx.radarOff && has(t, 'radar', 'bom momento', 'melhor momento', 'momento de comprar', 'qual acao comprar', 'onde investir', 'melhor cidade', 'para onde ir', 'melhor oportunidade', 'melhor bolsa', 'qual cidade', 'ligar o radar', 'ativar o radar')) {
    return { text: '📡 O Radar de Bolsa está desligado. Quer ligar? Eu volto a mostrar os sinais de bom momento e as melhores cidades. Você pode desligar de novo quando quiser (também em ⚙️ Configurações).', chips: ['Ligar o radar'], action: { label: 'Ligar o radar', kind: 'setting', target: 'radarOn' } };
  }
  if (ctx.radar && has(t, 'radar', 'bom momento', 'melhor momento', 'momento de comprar', 'qual acao comprar', 'qual acao devo', 'onde investir', 'melhor cidade', 'para onde ir', 'melhor oportunidade', 'melhor bolsa', 'qual cidade', 'vale comprar', 'hora de comprar')) {
    return {
      text: ctx.radar.text,
      chips: ctx.radar.chips,
      action: ctx.track === 'nacional' ? { label: 'Abrir IW Investimentos', kind: 'app', target: 'bolsa' } : { label: 'Abrir o Planeta Lume', kind: 'screen', target: 'worldmap' },
    };
  }

  // Estado do jogador
  if (has(t, 'meu saldo', 'quanto tenho', 'quanto eu tenho', 'meu dinheiro', 'meu patrimonio', 'minha carteira')) {
    return {
      text: `Hoje (dia ${ctx.day}) você tem SR$ ${fmt(ctx.cash)} disponíveis e um patrimônio fictício total de SR$ ${fmt(ctx.totalWealth)}. Veja os detalhes e a distribuição por tipo de ativo no app Minha Carteira.`,
      chips: ['O que é diversificação?', 'Qual minha próxima missão?'],
      action: { label: 'Abrir Minha Carteira', kind: 'app', target: 'carteira' },
    };
  }
  if (has(t, 'selic hoje', 'taxa selic atual', 'qual a selic', 'quanto esta a selic', 'inflacao hoje', 'qual a inflacao', 'cotacao do dolar', 'quanto esta o dolar', 'dolar hoje')) {
    return { text: `Nos indicadores FICTÍCIOS do jogo hoje: Selic ${fmt(ctx.selic)}% a.a., inflação ${fmt(ctx.inflation)}% a.a. e dólar siliciano a SR$ ${fmt(ctx.usdRate)}. Eles mudam todos os dias com as notícias!`, chips: ['O que é Selic?', 'Por que o dólar sobe?'], action: { label: 'Ver notícias', kind: 'app', target: 'noticias' } };
  }
  if (has(t, 'ultima noticia', 'noticia de hoje', 'o que aconteceu hoje', 'novidades')) {
    return { text: ctx.lastNews ? `📰 A notícia de hoje: "${ctx.lastNews}". Abra o app Notícias para ver os setores afetados.` : 'Ainda não há notícias hoje.', chips: ['Como as notícias afetam os preços?'], action: { label: 'Abrir Notícias', kind: 'app', target: 'noticias' } };
  }

  // Quiz
  if (has(t, 'me faz uma pergunta', 'me testa', 'quiz', 'pergunta pra mim', 'outra pergunta', 'me pergunta', 'desafio', 'pergunta sobre')) {
    const ask = t.replace(/.*pergunta sobre/, '');
    const concept = conceptOf(ask) ?? (mem.lastTopic && !has(t, 'outra') ? conceptOf(TOPIC_MAP[mem.lastTopic]?.title ?? '') : null);
    const it = drawOne([...(ctx.seenQuestions ?? []), ...(mem.seen ?? [])], LEARNED, concept);
    mem.pendingItem = it;
    mem.pendingQuiz = undefined;
    return {
      text: `${it.generated ? '✨ Criei uma pergunta nova' : '❓ Pergunta'} sobre **${CONCEPT_LABEL[it.concept]}**: ${it.q}\n\n${it.options.map((o, i) => `${String.fromCharCode(65 + i)}) ${o}`).join('\n')}\n\nResponda com a letra!`,
      chips: ['A', 'B', 'C', 'D'],
    };
  }

  // Seguimento de contexto
  if (mem.lastTopic && has(t, 'exemplo', 'situacao', 'na pratica', 'como assim')) {
    const topic = TOPIC_MAP[mem.lastTopic];
    if (topic) return { text: `Exemplo prático de **${topic.title}**: ${topic.situation}\n\n${topic.illustration.join('  →  ')}`, chips: ['Me faz uma pergunta sobre isso', 'Abrir na Biblioteca'], topicId: topic.id, action: { label: 'Ver na Biblioteca', kind: 'library', target: topic.id } };
  }
  if (mem.lastTopic && has(t, 'mais simples', 'nao entendi', 'explica melhor', 'de novo', 'complicado', 'analogia')) {
    const topic = TOPIC_MAP[mem.lastTopic];
    if (topic) return { text: `Vou tentar de outro jeito! 💡 ${topic.analogy}\n\nResumindo: ${topic.explanation.split('. ').slice(0, 2).join('. ')}.`, chips: ['Dá um exemplo', 'Me faz uma pergunta sobre isso'], topicId: topic.id };
  }
  if (has(t, 'abrir na biblioteca', 'ver na biblioteca') && mem.lastTopic) {
    return { text: 'Abrindo o conteúdo na Biblioteca! 📚', chips: [], action: { label: 'Abrir Biblioteca', kind: 'library', target: mem.lastTopic } };
  }

  // Calculadoras
  const calc = tryCalc(raw, ctx);
  if (calc) {
    if (calc.topicId) mem.lastTopic = calc.topicId;
    return calc;
  }

  // Pergunta de definição: "o que é X", "o que significa X", "defina X"
  const def = t.match(/^(?:o que (?:e|sao|seria|significa)|oque e|que e|define|defina|significado de|conceito de|me explica o que e|explica o que e)\s+(?:um |uma |o |a |os |as )?(.+?)\??$/);
  // Pergunta idêntica a uma variação do FAQ tem prioridade
  const clean = t.replace(/\?/g, '').trim();
  const exact = FAQ.find((f) => f.q.some((q) => normalize(q).replace(/\s+/g, ' ').trim() === clean || (def && normalize(q).trim() === def[1].trim())));
  if (exact) {
    if (exact.topic) mem.lastTopic = exact.topic;
    return { text: exact.a, chips: exact.follow ?? [], topicId: exact.topic, action: exact.topic ? { label: 'Ver na Biblioteca', kind: 'library', target: exact.topic } : undefined };
  }
  if (def) {
    const reply = defineTerm(def[1], mem);
    if (reply) return reply;
  }

  // Busca na base de conhecimento
  const hits = search(t, 3);
  const qLen = tokenize(t).length;
  if (hits.length && hits[0].score > 1.2 && (qLen < 2 || hits[0].coverage >= 0.6 || (hits[0].score > 2.5 && hits[0].coverage >= 0.4))) {
    const best = hits[0].doc;
    if (best.topicId) mem.lastTopic = best.topicId;
    const related = hits
      .slice(1)
      .filter((h) => h.score > hits[0].score * 0.55 && h.doc.kind !== 'gloss')
      .map((h) => (h.doc.kind === 'topic' ? `Explique: ${TOPIC_MAP[h.doc.topicId!].title}` : FAQ.find((f) => `faq:${f.id}` === h.doc.id)?.q[0]))
      .filter(Boolean) as string[];
    const chips = [...new Set([...best.chips, ...related])].slice(0, 3);
    const action = best.topicId ? { label: 'Ver na Biblioteca', kind: 'library' as const, target: best.topicId } : undefined;
    const disclaimer = /invest|acao|cota|token|dolar|cambio/.test(t) && Math.random() < 0.25 ? '\n\n_Lembrete: tudo no jogo é fictício e educativo — não é recomendação de investimento._' : '';
    return { text: capitalize(best.answer) + disclaimer, chips, action, topicId: best.topicId };
  }

  // Sem resposta confiante: se for um assunto do jogo, pesquisa em fontes confiáveis
  if (isGameTopic(t) && tokenize(t).length >= 1 && !hits.some((h) => h.score > 0.9)) {
    return { text: `Hmm, isso eu ainda não sei de cor. 🔎 Vou pesquisar "${raw.slice(0, 60)}" em fontes confiáveis…`, chips: [], research: raw.slice(0, 80) };
  }
  // Sem resposta confiante
  const suggestions = hits.length ? hits.map((h) => (h.doc.kind === 'topic' ? TOPIC_MAP[h.doc.topicId!].title : h.doc.kind === 'gloss' ? h.doc.id.slice(6) : FAQ.find((f) => `faq:${f.id}` === h.doc.id)?.q[0] ?? '')).filter(Boolean) : [];
  return {
    text: suggestions.length
      ? `Hmm, não tenho certeza se entendi. 🤔 Você quis dizer algo sobre: ${suggestions.join(', ')}? Tente perguntar de outro jeito, por exemplo "o que é ${suggestions[0].toLowerCase()}?"`
      : 'Hmm, essa eu não sei responder, mas adoro conversar! 🤔 Sou especialista em educação financeira e no Invest World. Tente perguntar sobre orçamento, juros, renda fixa, ações, cotas tokenizadas, blockchain, câmbio ou investimentos internacionais!',
    chips: [...(suggestions.length ? suggestions.slice(0, 2).map((s) => `O que é ${s.toLowerCase()}?`) : defaultChips(ctx).slice(0, 2)), `🔎 Pesquisar: ${raw.slice(0, 50)}`],
  };
}

function defineTerm(term: string, mem: LumeMemory): LumeReply | null {
  const tt = tokenize(term);
  if (!tt.length) return null;
  const nt = normalize(term).trim();
  // 1) termo do glossário (correspondência exata ou todos os radicais presentes)
  let best: { term: string; def: string; score: number } | null = null;
  for (const g of GLOSSARY) {
    const gn = normalize(g.term).trim();
    const gt = tokenize(g.term);
    let score = 0;
    if (gn === nt || gn.split(' / ').includes(nt)) score = 10;
    else if (gt.length && gt.every((x) => tt.includes(x))) score = 5 + gt.length - Math.abs(gt.length - tt.length);
    else if (gt.length && tt.every((x) => gt.includes(x))) score = 4;
    if (score && (!best || score > best.score)) best = { term: g.term, def: g.def, score };
  }
  // 2) conteúdo da Biblioteca mais próximo
  const topicHit = search(term, 6).find((h) => h.doc.kind === 'topic' && h.coverage >= 0.5);
  const topic = topicHit ? TOPIC_MAP[topicHit.doc.topicId!] : null;
  if (!best && !topic) return null;
  if (topic) mem.lastTopic = topic.id;
  const parts: string[] = [];
  if (best) parts.push(`**${best.term}**: ${best.def}`);
  if (topic) {
    const firstSentences = topic.explanation.split(/(?<=\.)\s/).slice(0, best ? 2 : 3).join(' ');
    parts.push(best ? `Mais um pouco sobre **${topic.title}**: ${firstSentences}` : firstSentences);
    parts.push(`💡 ${topic.analogy}`);
  }
  return {
    text: parts.join('\n\n'),
    chips: topic ? ['Dá um exemplo', 'Explica mais simples', 'Me faz uma pergunta sobre isso'] : ['Me faz uma pergunta'],
    action: topic ? { label: 'Ver na Biblioteca', kind: 'library', target: topic.id } : undefined,
    topicId: topic?.id,
  };
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function contextChips(ctx: LumeContext): string[] {
  const base = [...EXPLAIN_CHIPS, '📡 Radar de bolsa', 'Qual minha próxima missão?', 'Me faz uma pergunta'];
  if (ctx.building === 'cambio') return ['O que é spread?', 'Quanto é 100 dólares silicianos em reais solarios?', 'Por que o dólar siliciano sobe?'];
  if (ctx.building === 'banco') return ['O que é liquidez?', 'Quanto rende 1000 a 10% por 3 anos?', 'O que é CDB?'];
  if (ctx.building === 'financeiro') return ['📡 Radar de bolsa', 'O que é ETF?', 'O que são dividendos?', 'O que é diversificação?'];
  if (ctx.building === 'empresarial') return ['Como vendo cotas da minha empresa?', 'Como definir o preço?', 'O que é capital de giro?'];
  if (ctx.building === 'digital') return ['O que a blockchain garante?', 'O que é hash?', 'Como identificar um golpe?'];
  if (ctx.building === 'global') return ['Como investir no exterior?', 'O que é RSDR?', 'O que é risco cambial?'];
  if (ctx.building === 'cidade') return ['Como montar um orçamento?', 'O que é reserva de emergência?', 'O que é inflação?'];
  return base;
}

export function defaultChips(ctx: LumeContext): string[] {
  const c = contextChips(ctx);
  return c.includes(EXPLAIN_CHIPS[0]) ? c : [...c, ...EXPLAIN_CHIPS];
}

/** Dicas proativas ao entrar em prédios, abrir apps ou ficar parado. */
/** Como funciona cada tela (o Lume explica a dinâmica; a missão aparece só na rua). */
export const SCREEN_TIPS: Record<string, string> = {
  title: 'Esta é a tela inicial. “Continuar” retoma uma jornada salva; “Novo Mundo de Investidor” começa outra; toque em mim para conversar ou no personagem para mudar o visual.',
  avatar: 'Aqui você monta seu personagem: escolha um dos desenhos e troque pele, cabelo, roupa e tênis. Toque em “Salvar” quando gostar do resultado.',
  newworld: 'Escolha a jornada: a curta (cerca de 15 minutos, com passo a passo guiado) ou a completa (cidade livre com cursos, missões e empresas).',
  worldmap: 'Este planeta sou eu! 🌍 Arraste para girar, toque em uma cidade para ver a economia e as empresas dela e depois em “Viajar”. O botão “Ver como mapa” desdobra o planeta.',
  library: 'A Biblioteca tem dois cursos (Nacional e Internacional) com módulos e aulas em ordem. Cada módulo traz os 6 conteúdos: cotas, registro, blockchain, tokenização, carteira e offshore. No módulo Básico para Investimento Internacional estão a prática guiada, os cenários e as fichas de teste.',
  friends: 'Aqui você joga com amigos: crie uma sala e compartilhe o código, ou entre na sala de alguém. Vocês se veem na cidade, conversam e negociam cotas.',
  report: 'Este é o seu relatório: compara o teste do começo com o do final, por conceito, e mostra o que vale revisar.',
  pretest: 'Responda ao teste inicial para medirmos o que você já sabe. Não tem problema errar!',
  journey: 'Aqui ficam as etapas da missão internacional. Siga as instruções de cada etapa.',
};

export const ENTRY_TIPS: Record<string, string> = {
  cidade: 'Dica do Lume: compare o preço do mesmo produto em lojas diferentes antes de comprar. E experimente montar seu orçamento! 🛒',
  banco: 'Dica do Lume: em renda fixa, compare taxa, prazo, liquidez, impostos e garantia — não só a maior taxa. 🏦',
  financeiro: 'Dica do Lume: ETFs reúnem várias empresas numa só cota. Compare uma carteira concentrada com uma diversificada! 📈',
  empresarial: 'Dica do Lume: empresa sem estoque não vende! Depois de criar seu negócio, divida-o em cotas e ofereça aos amigos. 🏢',
  digital: 'Dica do Lume: tente alterar um bloco antigo do registro e veja o que acontece com a cadeia. ⛓️',
  cambio: 'Dica do Lume: repare na diferença entre o preço de compra e de venda — é o spread! 💱',
  global: 'Dica do Lume: a missão "Meu Primeiro Investimento Internacional" está aqui. Bora? 🌍',
  conectada: 'Dica do Lume: leia a notícia, identifique os setores afetados e só então decida. 📡',
  biblioteca: 'Dica do Lume: cada conteúdo tem explicação, analogia, exemplo e uma pergunta. Teste-se nos quizzes! 📚',
  carteira: 'Na Carteira você vê tudo: saldo, ativos, cotas, moedas e histórico. Observe a distribuição do patrimônio!',
  bolsa: 'Ativos estrangeiros pedem moeda estrangeira — converta no Câmbio. RSDRs são negociados em SR$.',
  tesouro: 'Atenção à carência: LCI e LCA não podem ser resgatadas antes de 90 dias no jogo.',
  cambio_app: 'Converter ida e volta custa o spread duas vezes!',
  empresa: 'Defina um preço que cubra o custo e o aluguel diário. Acompanhe o lucro no gráfico.',
  cotas: 'Compare empresas: preço, participação disponível, histórico e se são de outros jogadores (P2P).',
  lugares: 'Este é o app Lugares: aqui você faz pelo celular as mesmas atividades dos prédios (orçamento, metas, aulas, renda fixa, bolsa…). Elas contam para as missões, como se você estivesse lá! 📍',
  passaporte: 'Este é o Passaporte: as atividades do SEU país ficam na aba 🏠 Meu país; cada país do exterior tem as suas próprias na aba ✈️ Exterior. Viaje até o país para fazê-las!',
  bolsaint: 'Esta é a Bolsa Mundial: ações e ETFs de bolsas de outros países. Para comprar, você precisa da moeda da bolsa: compre antes no Câmbio. A aba 🎓 Como funciona explica tudo, passo a passo.',
  cotasint: 'Aqui ficam as cotas de empresas de outros países, em moeda estrangeira. Compre a moeda no Câmbio primeiro e lembre: o risco é duplo (empresa e moeda).',
};
