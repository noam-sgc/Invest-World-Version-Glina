import { ASSETS } from '../data/assets';
import { CITY_OF_ASSET } from '../data/worldAtlas';

/**
 * Cotações do "dia real": enquanto você escolhe para onde ir (tela do Planeta Lume), as ações seguem o calendário
 * de verdade, não a escala do jogo. O preço de cada empresa é uma função fixa da data real, então é o mesmo o dia
 * inteiro (e o conselho do Lume não fica mudando). Quando você entra na cidade, vale o mercado do jogo.
 */
export interface RealMarket {
  /** dia real (UTC) como número de dias desde 1970 */
  day: number;
  label: string;
  prices: Record<string, number>;
  open: Record<string, number>;
  history: Record<string, number[]>;
}

const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 17);
const PERIODS = [5, 11, 23, 47];
const WEIGHTS = [1.1, 1.6, 2.2, 2.8];

const cache = new Map<number, RealMarket>();

export const realDayIndex = (now = Date.now()) => Math.floor(now / 86400000);

export function realMarket(day = realDayIndex()): RealMarket {
  const hit = cache.get(day);
  if (hit) return hit;
  const prices: Record<string, number> = {};
  const open: Record<string, number> = {};
  const history: Record<string, number[]> = {};
  for (const a of ASSETS) {
    const h = hash(a.id);
    const city = hash(CITY_OF_ASSET[a.id] ?? 'global');
    const x = (d: number) => {
      let v = 0;
      for (let j = 0; j < PERIODS.length; j++) {
        const ph = (((h >>> (j * 4)) % 628) / 100) as number;
        v += a.volatility * WEIGHTS[j] * Math.sin((2 * Math.PI * d) / PERIODS[j] + ph);
      }
      v += 0.05 * Math.sin(d / 9 + ((city % 628) / 100)); // ritmo da cidade
      return v;
    };
    const px = (d: number) => Math.round(a.basePrice * Math.exp(x(d)) * 100) / 100;
    prices[a.id] = px(day);
    open[a.id] = px(day - 1);
    history[a.id] = Array.from({ length: 20 }, (_, i) => px(day - 19 + i));
  }
  const dt = new Date(day * 86400000);
  const label = `${String(dt.getUTCDate()).padStart(2, '0')}/${String(dt.getUTCMonth() + 1).padStart(2, '0')}/${dt.getUTCFullYear()}`;
  const out = { day, label, prices, open, history };
  if (cache.size > 3) cache.clear();
  cache.set(day, out);
  return out;
}
