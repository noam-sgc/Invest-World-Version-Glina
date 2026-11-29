/**
 * "Treinamento de linguagem" do Lume: entende gírias, abreviações de internet,
 * letras repetidas e erros de digitação antes de procurar a resposta.
 */

/** Abreviações e gírias comuns → forma por extenso (já sem acentos e em minúsculas). */
const SLANG: Record<string, string> = {
  vc: 'voce', vcs: 'voces', voce: 'voce', ce: 'voce', q: 'que', oq: 'o que', oque: 'o que', pq: 'porque', pqp: '', porq: 'porque', tb: 'tambem', tbm: 'tambem',
  mt: 'muito', mto: 'muito', mts: 'muitos', ñ: 'nao', n: 'nao', nn: 'nao', naum: 'nao', num: 'nao', ss: 'sim', sss: 'sim', blz: 'beleza', vlw: 'valeu', obg: 'obrigado',
  obgd: 'obrigado', msm: 'mesmo', qnd: 'quando', qdo: 'quando', qto: 'quanto', qnt: 'quanto', cmg: 'comigo', ctg: 'contigo', p: 'para', pra: 'para', pro: 'para o',
  to: 'estou', tô: 'estou', ta: 'esta', tá: 'esta', tava: 'estava', ngm: 'ninguem', hj: 'hoje', amn: 'amanha', agr: 'agora', dps: 'depois', fds: 'fim de semana',
  sla: 'sei la', tlg: 'ta ligado', mano: '', cara: '', tipo: '', ai: '', bjs: '', kkk: '', kkkk: '', rs: '', haha: '', ok: 'ok', plz: 'por favor', pfv: 'por favor',
  pf: 'por favor', grana: 'dinheiro', bufunfa: 'dinheiro', din: 'dinheiro', dindin: 'dinheiro', granas: 'dinheiro', conto: 'reais', pila: 'reais', mangos: 'reais',
  zap: 'whatsapp', insta: 'instagram', app: 'aplicativo', cel: 'celular', bolsas: 'bolsa', acoes: 'acoes', invest: 'investir', investi: 'investi', tesouraria: 'tesouro',
  cripto: 'criptomoeda', btc: 'bitcoin', ipo: 'abrir capital', etf: 'etf', fii: 'fii', fiis: 'fii', cdb: 'cdb', lci: 'lci', lca: 'lca', bdr: 'rsdr', bdrs: 'rsdr',
  dolares: 'dolar', doletas: 'dolar', obrigada: 'obrigado', valeu: 'valeu', eae: 'oi', eai: 'oi', salve: 'oi', iae: 'oi', opa: 'oi', ola: 'oi', hey: 'oi',
};

/** Palavras conhecidas pelo Lume (usadas para corrigir erros de digitação). */
let VOCAB: string[] = [];
export function setVocabulary(words: Iterable<string>) {
  VOCAB = [...new Set([...words].filter((w) => w.length >= 3))];
}

const strip = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Distância de edição (com troca de letras vizinhas) limitada. */
function dist(a: string, b: string, max: number) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    let rowMin = Infinity;
    for (let j = 1; j <= b.length; j++) {
      const c = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      rowMin = Math.min(rowMin, d[i][j]);
    }
    if (rowMin > max) return max + 1;
  }
  return d[a.length][b.length];
}

const cache = new Map<string, string>();
/** Corrige uma palavra desconhecida para a palavra conhecida mais parecida. */
export function correctWord(w: string): string {
  if (w.length < 4 || /\d/.test(w) || VOCAB.includes(w)) return w;
  if (cache.has(w)) return cache.get(w)!;
  const max = w.length >= 8 ? 2 : 1;
  let best = w;
  let bd = max + 1;
  for (const v of VOCAB) {
    if (Math.abs(v.length - w.length) > max || v[0] !== w[0]) continue;
    const dd = dist(w, v, max);
    if (dd < bd) {
      bd = dd;
      best = v;
      if (dd === 1 && max === 1) break;
    }
  }
  cache.set(w, best);
  return best;
}

/** Limpa o texto do jogador: minúsculas, sem acentos, gírias por extenso, letras repetidas e erros de digitação corrigidos. */
export function understand(raw: string): string {
  const base = strip(raw)
    .replace(/([a-z])\1{2,}/g, '$1') // "oiiii" → "oi", "muuuito" → "muito"
    .replace(/[!?.,;:]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const words = base
    .split(' ')
    .map((w) => (w in SLANG ? SLANG[w] : correctWord(w)))
    .filter(Boolean)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
  // tira rodeios do começo: "voce pode me explicar o que e…" → "o que e…"
  return words
    .replace(/^(por favor |lume |oi lume |ei lume )+/, '')
    .replace(/^(voce )?(pode|poderia|consegue|sabe|saberia)( me)? (explicar|dizer|falar|contar|ensinar)( para mim| pra mim)?( sobre)? /, '')
    .replace(/^(me )?(explica|explique|diz|diga|fala|fale|conta|conte|ensina|ensine)( para mim| pra mim)?( sobre)? /, '')
    .replace(/^(eu )?(quero|queria|gostaria de) (saber|entender)( sobre)? /, '')
    .replace(/ (por favor|no jogo|nesse jogo|neste jogo|aqui no jogo)$/, '')
    .trim();
}
