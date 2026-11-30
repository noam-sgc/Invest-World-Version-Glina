import { realMarket, realDayIndex, type RealMarket } from './realMarket';

/**
 * Ações do jogo que espelham empresas que existem de verdade, com NOME diferente.
 * Só o código de negociação real fica aqui (para buscar a cotação); na tela aparece sempre o nome fictício.
 * A cotação real vem de uma fonte pública gratuita; se ela não responder, o jogo usa a cotação simulada do dia.
 */
export const REAL_MIRROR: Record<string, string> = {
  ENRG3: 'PETR4', // Petrosolar
  MINR3: 'VALE3', // Valeterra
  ITSO4: 'ITUB4', // Itaúsol Holding
  VARJ3: 'MGLU3', // Magazine Lucila
};

export interface RealQuote {
  /** variação do dia em % */
  pct: number;
  /** cotação real (R$) */
  price: number;
}
export type RealQuotes = Record<string, RealQuote>;

let current: RealQuotes | null = null;
export const currentQuotes = () => current;

const keyOf = () => `iw-realquotes-${realDayIndex()}`;

/** Busca a cotação real uma vez por dia (e guarda): assim o conselho do Lume não muda durante o dia. */
export async function loadRealQuotes(): Promise<RealQuotes | null> {
  try {
    const raw = localStorage.getItem(keyOf());
    if (raw) {
      current = JSON.parse(raw) as RealQuotes;
      return current;
    }
  } catch {
    /* sem armazenamento: segue sem cache */
  }
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 7000);
    const res = await fetch(`https://brapi.dev/api/quote/${Object.values(REAL_MIRROR).join(',')}`, { signal: ctrl.signal });
    clearTimeout(t);
    if (!res.ok) return null;
    const data = (await res.json()) as { results?: { symbol: string; regularMarketChangePercent?: number; regularMarketPrice?: number }[] };
    const out: RealQuotes = {};
    for (const [asset, real] of Object.entries(REAL_MIRROR)) {
      const r = data.results?.find((x) => x.symbol === real);
      if (r && typeof r.regularMarketChangePercent === 'number' && typeof r.regularMarketPrice === 'number') out[asset] = { pct: r.regularMarketChangePercent, price: r.regularMarketPrice };
    }
    if (!Object.keys(out).length) return null;
    current = out;
    try {
      localStorage.setItem(keyOf(), JSON.stringify(out));
    } catch {
      /* ignora */
    }
    return out;
  } catch {
    return null;
  }
}

/** Cotações do dia real: simuladas por data e, nas ações espelhadas, com a variação real do dia. */
export function applyRealQuotes(rm: RealMarket, q: RealQuotes | null): RealMarket {
  if (!q) return rm;
  const prices = { ...rm.prices };
  const history = { ...rm.history };
  for (const [id, r] of Object.entries(q)) {
    if (!(id in prices)) continue;
    prices[id] = Math.round(rm.open[id] * (1 + r.pct / 100) * 100) / 100;
    history[id] = [...rm.history[id].slice(0, -1), prices[id]];
  }
  return { ...rm, prices, history };
}

export const currentRealMarket = (): RealMarket => applyRealQuotes(realMarket(), current);
