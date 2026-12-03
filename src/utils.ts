export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

export const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

const nf2 = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const nf0 = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });

/**
 * Moeda local da cidade em que o jogador está.
 * Internamente todos os valores ficam em Real (R$); na tela eles aparecem convertidos
 * pela cotação do dia da moeda local (que sobe e desce como qualquer câmbio).
 */
let LOCAL_SYMBOL = 'R$';
let LOCAL_RATE = 1; // quantos R$ vale 1 unidade da moeda local
let LOCAL_TIE: string | null = null; // moeda internacional equivalente (ex.: EUR na França)
let LOCAL_NAME = 'Real (R$)'; // nome completo da moeda da casa
let HOME_FULL = 'Brasil'; // nação de casa
export const homeNationName = () => HOME_FULL;
export function setLocalNation(full: string, _short: string) {
  if (full === HOME_FULL) return;
  HOME_FULL = full;
  relocalizeAll();
}
export const localSymbol = () => LOCAL_SYMBOL;
export const localRate = () => LOCAL_RATE;
export const localTie = () => LOCAL_TIE;
export function setLocalCurrency(sym: string, rate = 1, tie: string | null = null, name?: string) {
  const changed = sym !== LOCAL_SYMBOL;
  LOCAL_SYMBOL = sym;
  LOCAL_RATE = rate > 0 ? rate : 1;
  LOCAL_TIE = tie;
  if (name) LOCAL_NAME = name;
  if (changed) relocalizeAll();
}

/**
 * Deixa TODO texto de exemplo na moeda local da cidade (perguntas, aulas, notícias, respostas do Lume):
 * os textos são escritos em Real (R$) e aqui trocamos símbolo e nome pela moeda da casa.
 */
export function localize(s: string): string {
  if (!s || LOCAL_SYMBOL === 'R$') return s;
  return s
    .replace(/\bsolarenses\b/g, 'nacionais')
    .replace(/\bsolarense\b/g, 'nacional')
    .replace(/Real \(SR\$\)/g, LOCAL_NAME)
    .replace(/(\d[\d.,]*)\s+reais/g, `${LOCAL_SYMBOL} $1`)
    .replace(/SR\$/g, LOCAL_SYMBOL)
    .replace(/\b([Oo]) [Rr]eal [Ss]olario\b/g, (_m, a) => (a === 'O' ? 'A' : 'a') + ' moeda local')
    .replace(/\bdo [Rr]eal [Ss]olario\b/g, 'da moeda local')
    .replace(/\bao [Rr]eal [Ss]olario\b/g, 'à moeda local')
    .replace(/\bno [Rr]eal [Ss]olario\b/g, 'na moeda local')
    .replace(/\b[Rr]eais [Ss]olarios\b/g, 'moeda local')
    .replace(/\b[Rr]eal [Ss]olario\b/g, 'moeda local');
}

const REGISTRY: { target: unknown; orig: unknown }[] = [];
/** Registra dados de texto (perguntas, aulas…) para serem reescritos na moeda local quando a cidade muda. */
export function registerLocalizable<T>(target: T): T {
  try {
    REGISTRY.push({ target, orig: JSON.parse(JSON.stringify(target)) });
  } catch {
    /* ignora estruturas que não são só dados */
  }
  return target;
}
function walkLocalize(t: unknown, o: unknown) {
  if (Array.isArray(t)) {
    t.forEach((v, i) => {
      const ov = (o as unknown[])?.[i];
      if (typeof ov === 'string') t[i] = localize(ov);
      else if (v && typeof v === 'object') walkLocalize(v, ov);
    });
  } else if (t && typeof t === 'object') {
    const obj = t as Record<string, unknown>;
    for (const k of Object.keys(obj)) {
      const ov = (o as Record<string, unknown> | undefined)?.[k];
      if (typeof ov === 'string') obj[k] = localize(ov);
      else if (obj[k] && typeof obj[k] === 'object') walkLocalize(obj[k], ov);
    }
  }
}
function relocalizeAll() {
  for (const r of REGISTRY) walkLocalize(r.target, r.orig);
}
/** @deprecated use setLocalCurrency */
export const setLocalSymbol = (sym: string) => setLocalCurrency(sym, LOCAL_RATE, LOCAL_TIE);
/** R$ (valor interno) → moeda local. */
export const toLocal = (v: number) => v / LOCAL_RATE;
/** moeda local → R$ (valor interno). */
export const fromLocal = (v: number) => v * LOCAL_RATE;
/** Valor na moeda local da cidade atual (convertido pela cotação do dia). */
export const money = (v: number, decimals = true) => `${LOCAL_SYMBOL} ${(decimals ? nf2 : nf0).format(v / LOCAL_RATE)}`;
export const num = (v: number, d = 2) =>
  new Intl.NumberFormat('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d }).format(v);
export const pct = (v: number, d = 1) => `${v >= 0 ? '+' : ''}${num(v * 100, d)}%`;

/**
 * Moedas do Planeta Lume: cada bolsa negocia na moeda do seu país.
 */
export const CURRENCY_SYMBOL: Record<string, string> = {
  BRL: 'R$', USD: 'US$', EUR: '€', GBP: '£', JPY: '¥', CAD: 'C$', MXN: 'MX$', CLP: 'CLP$', ARS: 'AR$',
  CNY: 'CN¥', INR: '₹', ZAR: 'R', NGN: '₦', EGP: 'E£', AUD: 'A$', NZD: 'NZ$', FJD: 'FJ$', BRX: 'R$',
};
export const CURRENCY_CODE: Record<string, string> = CURRENCY_SYMBOL;
export const CURRENCY_NAME: Record<string, string> = {
  BRL: 'Real (R$) · Brasil',
  USD: 'Dólar americano (US$) · Estados Unidos',
  EUR: 'Euro (€) · França',
  GBP: 'Libra esterlina (£) · Reino Unido',
  JPY: 'Iene (¥) · Japão',
  CAD: 'Dólar canadense (C$) · Canadá',
  MXN: 'Peso mexicano (MX$) · México',
  CLP: 'Peso chileno (CLP$) · Chile',
  ARS: 'Peso argentino (AR$) · Argentina',
  CNY: 'Yuan (CN¥) · China',
  INR: 'Rupia indiana (₹) · Índia',
  ZAR: 'Rand (R) · África do Sul',
  NGN: 'Naira (₦) · Nigéria',
  EGP: 'Libra egípcia (E£) · Egito',
  AUD: 'Dólar australiano (A$) · Austrália',
  NZD: 'Dólar neozelandês (NZ$) · Nova Zelândia',
  FJD: 'Dólar fijiano (FJ$) · Fiji',
  BRX: 'Real (R$) · Brasil',
};
export const CURRENCY_FLAG: Record<string, string> = {
  BRL: '🇧🇷', USD: '🇺🇸', EUR: '🇪🇺', GBP: '🇬🇧', JPY: '🇯🇵', CAD: '🇨🇦', MXN: '🇲🇽', CLP: '🇨🇱', ARS: '🇦🇷',
  CNY: '🇨🇳', INR: '🇮🇳', ZAR: '🇿🇦', NGN: '🇳🇬', EGP: '🇪🇬', AUD: '🇦🇺', NZD: '🇳🇿', FJD: '🇫🇯', BRX: '🇧🇷',
};
const NO_CENTS = new Set(['JPY', 'CLP', 'NGN', 'ARS']);

/** Preço de uma ação listada: na moeda da listagem (se estrangeira) ou na moeda da casa. */
export const priceMoney = (ipo: { currency?: string } | undefined, v: number) => (ipo?.currency ? fxMoney(v, ipo.currency) : money(v));

export const fxMoney = (v: number, c: string) =>
  `${CURRENCY_SYMBOL[c] ?? c} ${NO_CENTS.has(c) ? nf0.format(v) : nf2.format(v)}`;

/** Gaussiana simples (Box–Muller). */
export function randn(rng: () => number = Math.random) {
  let u = 0;
  let v = 0;
  while (u === 0) u = rng();
  while (v === 0) v = rng();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

export function pushHistory(arr: number[], v: number, max = 60) {
  const next = [...arr, v];
  return next.length > max ? next.slice(next.length - max) : next;
}

/** Remove acentos e baixa a caixa para buscas. */
export const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9$%\s]/g, ' ');

export function shuffle<T>(arr: T[], seed = Math.random()): T[] {
  const a = [...arr];
  let s = Math.floor(seed * 2147483647) || 1;
  const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const levelFromXp = (xp: number) => Math.floor(xp / 100) + 1;
export const xpInLevel = (xp: number) => xp % 100;

/** Calendário do jogo: 30 dias por mês, 12 meses por ano. Cada dia dura ~1 segundo. */
export const monthOf = (day: number) => Math.floor((day - 1) / 30) + 1;
export const dayOfMonth = (day: number) => ((day - 1) % 30) + 1;
export const monthLabel = (day: number) => {
  const m = monthOf(day);
  const y = Math.floor((m - 1) / 12) + 1;
  return y > 1 ? `Mês ${((m - 1) % 12) + 1} · Ano ${y}` : `Mês ${m}`;
};
export const dateLabel = (day: number) => `${monthLabel(day)}, dia ${dayOfMonth(day)}`;
