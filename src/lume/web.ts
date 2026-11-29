import type { LearnedFact } from '../store/game';

/**
 * Pesquisa do Lume na internet, só em fontes confiáveis e só sobre assuntos do jogo
 * (educação financeira, economia e investimentos). O que ele encontra é guardado no jogo:
 * entra na base de conhecimento do Lume e vira matéria para novas questões.
 *
 * Fontes:
 * - Wikipédia em português (resumos de verbetes, com link para conferir);
 * - Banco Central do Brasil (dados abertos: Selic, IPCA e dólar reais).
 * Também indicamos os portais oficiais de educação financeira (CVM, Banco Central, Tesouro).
 */

export const OFFICIAL_SOURCES = [
  { name: 'Portal do Investidor (CVM)', url: 'https://www.gov.br/investidor/pt-br' },
  { name: 'Cidadania Financeira (Banco Central)', url: 'https://www.bcb.gov.br/cidadaniafinanceira' },
  { name: 'Tesouro Direto (Tesouro Nacional)', url: 'https://www.tesourodireto.com.br' },
  { name: 'Educação financeira da B3', url: 'https://edu.b3.com.br' },
];

/** Palavras que indicam que o assunto é do jogo (evita pesquisas fora do tema). */
const TOPIC_WORDS = [
  'acao', 'acoes', 'cota', 'token', 'blockchain', 'bolsa', 'investiment', 'invest', 'juro', 'selic', 'cdi', 'inflac', 'ipca', 'cambio', 'dolar', 'moeda', 'euro', 'iene',
  'renda fixa', 'tesouro', 'cdb', 'lci', 'lca', 'debenture', 'poupanca', 'fundo', 'etf', 'fii', 'bdr', 'dividend', 'lucro', 'empresa', 'empreend', 'orcamento', 'dinheiro',
  'credito', 'cartao', 'divida', 'emprestimo', 'banco', 'financ', 'econom', 'mercado', 'imposto', 'tribut', 'golpe', 'piramide', 'risco', 'diversific', 'liquidez', 'cvm',
  'custodia', 'corretora', 'capital', 'ipo', 'pib', 'deflac', 'cripto', 'bitcoin', 'contrato inteligente', 'sociedade anonima', 'sociedade limitada', 'ltda', 'previdencia',
  'aposentadoria', 'seguro', 'offshore', 'paraiso fiscal', 'passaporte', 'visto', 'residencia fiscal', 'bitributa', 'remessa', 'consumo', 'preco', 'salario', 'renda', 'exporta', 'importa', 'comercio', 'patrimonio', 'ativo', 'passivo', 'indice', 'hash', 'commodit',
];

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
export const isGameTopic = (q: string) => TOPIC_WORDS.some((w) => norm(q).includes(w));

const withTimeout = async (url: string, ms = 8000) => {
  const ctl = new AbortController();
  const id = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await fetch(url, { signal: ctl.signal, headers: { Accept: 'application/json' } });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return await r.json();
  } finally {
    clearTimeout(id);
  }
};

export interface ResearchResult {
  ok: boolean;
  facts: LearnedFact[];
  message?: string;
}

/** Pesquisa um assunto na Wikipédia (pt) e devolve os resumos encontrados. */
export async function research(query: string, day = 0): Promise<ResearchResult> {
  const q = query.trim().slice(0, 80);
  if (!q) return { ok: false, facts: [], message: 'Diga o que você quer que eu pesquise.' };
  if (!isGameTopic(q)) return { ok: false, facts: [], message: 'Eu só pesquiso assuntos de educação financeira, economia e investimentos — os temas do jogo. Tente, por exemplo: "pesquise sobre juros compostos".' };
  try {
    const s = await withTimeout(`https://pt.wikipedia.org/w/api.php?action=query&list=search&format=json&origin=*&srlimit=3&srsearch=${encodeURIComponent(q + ' economia finanças')}`);
    const titles: string[] = (s?.query?.search ?? []).map((x: { title: string }) => x.title).slice(0, 2);
    const facts: LearnedFact[] = [];
    for (const t of titles) {
      try {
        const sum = await withTimeout(`https://pt.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(t.replace(/ /g, '_'))}`);
        const extract: string = (sum?.extract ?? '').trim();
        if (extract.length < 60 || !isGameTopic(t + ' ' + extract)) continue;
        facts.push({ title: sum.title ?? t, extract: extract.slice(0, 900), url: sum?.content_urls?.desktop?.page ?? `https://pt.wikipedia.org/wiki/${encodeURIComponent(t)}`, source: 'Wikipédia', query: q, day });
      } catch {
        /* ignora um verbete que falhou */
      }
    }
    if (!facts.length) return { ok: false, facts: [], message: `Não encontrei um verbete confiável sobre "${q}". Tente com outras palavras.` };
    return { ok: true, facts };
  } catch {
    return { ok: false, facts: [], message: 'Não consegui acessar a internet agora (sem conexão ou bloqueada). Continuo te ajudando com o que já sei!' };
  }
}

/** Indicadores reais do Banco Central (dados abertos SGS): Selic meta, IPCA 12 meses e dólar. */
export async function realIndicators(): Promise<{ selic?: number; ipca12?: number; dolar?: number; date?: string } | null> {
  const get = async (code: number) => {
    const d = await withTimeout(`https://api.bcb.gov.br/dados/serie/bcdata.sgs.${code}/dados/ultimos/1?formato=json`, 7000);
    return d?.[0] ? { v: parseFloat(String(d[0].valor).replace(',', '.')), date: d[0].data as string } : null;
  };
  try {
    const [selic, ipca, dolar] = await Promise.all([get(432), get(13522), get(1)]);
    if (!selic && !ipca && !dolar) return null;
    return { selic: selic?.v, ipca12: ipca?.v, dolar: dolar?.v, date: dolar?.date ?? selic?.date };
  } catch {
    return null;
  }
}
