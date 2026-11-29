export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

export const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

const nf2 = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const nf0 = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });

/**
 * Moeda local da cidade em que o jogador está.
 * Internamente todos os valores ficam em Real Solario (SR$); na tela eles aparecem convertidos
 * pela cotação do dia da moeda local (que sobe e desce como qualquer câmbio).
 */
let LOCAL_SYMBOL = 'SR$';
let LOCAL_RATE = 1; // quantos SR$ vale 1 unidade da moeda local
let LOCAL_TIE: string | null = null; // moeda internacional equivalente (ex.: EUR em Valorum)
export const localSymbol = () => LOCAL_SYMBOL;
export const localRate = () => LOCAL_RATE;
export const localTie = () => LOCAL_TIE;
export function setLocalCurrency(sym: string, rate = 1, tie: string | null = null) {
  LOCAL_SYMBOL = sym;
  LOCAL_RATE = rate > 0 ? rate : 1;
  LOCAL_TIE = tie;
}
/** @deprecated use setLocalCurrency */
export const setLocalSymbol = (sym: string) => setLocalCurrency(sym, LOCAL_RATE, LOCAL_TIE);
/** SR$ (valor interno) → moeda local. */
export const toLocal = (v: number) => v / LOCAL_RATE;
/** moeda local → SR$ (valor interno). */
export const fromLocal = (v: number) => v * LOCAL_RATE;
/** Valor na moeda local da cidade atual (convertido pela cotação do dia). */
export const money = (v: number, decimals = true) => `${LOCAL_SYMBOL} ${(decimals ? nf2 : nf0).format(v / LOCAL_RATE)}`;
export const num = (v: number, d = 2) =>
  new Intl.NumberFormat('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d }).format(v);
export const pct = (v: number, d = 1) => `${v >= 0 ? '+' : ''}${num(v * 100, d)}%`;

/**
 * Moedas internacionais do Planeta Lume (todas fictícias, sem relação com países reais).
 * As chaves internas (USD, EUR, GBP, JPY) são só identificadores do código.
 */
export const CURRENCY_SYMBOL: Record<string, string> = { BRL: 'SR$', USD: 'SD$', EUR: 'EV€', GBP: 'LB£', JPY: 'Z¥' };
export const CURRENCY_CODE: Record<string, string> = { BRL: 'SR$', USD: 'SD$', EUR: 'EV€', GBP: 'LB£', JPY: 'Z¥' };
export const CURRENCY_NAME: Record<string, string> = {
  BRL: 'Real Solario (SR$) · Solara',
  USD: 'Dólar Siliciano (SD$) · Techvânia',
  EUR: 'Euro Valoriano (EV€) · Valorum',
  GBP: 'Libra Boreal (LB£) · Aurora',
  JPY: 'Iene Zefírio (Z¥) · Zefíria',
};
export const CURRENCY_FLAG: Record<string, string> = { BRL: '☀️', USD: '💠', EUR: '🏛️', GBP: '❄️', JPY: '🌬️' };

/** Preço de uma ação listada: na moeda da listagem (se estrangeira) ou na moeda da casa. */
export const priceMoney = (ipo: { currency?: string } | undefined, v: number) => (ipo?.currency ? fxMoney(v, ipo.currency) : money(v));

export const fxMoney = (v: number, c: string) =>
  `${CURRENCY_SYMBOL[c] ?? c} ${c === 'JPY' ? nf0.format(v) : nf2.format(v)}`;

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
