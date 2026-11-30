import { ASSET_MAP } from '../data/assets';
import { CITIES, CITY_MAP, CITY_OF_ASSET, WORLD_EXCHANGES, type AtlasCity } from '../data/worldAtlas';
import type { GameState } from '../store/game';

type MarketState = GameState['market'];

/**
 * Radar de bolsa do Lume. Lê os preços fictícios de cada ação e responde:
 * "este é um bom momento para comprar?" e "qual cidade tem a melhor oportunidade hoje?".
 * É um exercício educativo: sinais simples (preço × média, preço × referência, dividendos e risco), nunca uma recomendação real.
 */
export interface Signal {
  id: string;
  level: 'bom' | 'neutro' | 'caro';
  score: number;
  reasons: string[];
}

const pct = (v: number) => `${Math.abs(v * 100).toFixed(1).replace('.', ',')}%`;

export function assetSignal(m: Pick<MarketState, 'prices' | 'history'>, id: string): Signal | null {
  const a = ASSET_MAP[id];
  const p = m.prices[id];
  const h = (m.history[id] ?? []).slice(-20);
  if (!a || !p || h.length < 5) return null;
  const ma = h.reduce((x, y) => x + y, 0) / h.length;
  const vol = Math.max(0.006, a.volatility);
  const dev = p / ma - 1; // preço contra a média dos últimos 20 dias
  const z = dev / (vol * 1.6);
  const ref = p / a.basePrice - 1; // preço contra o valor de referência
  const back = h[Math.max(0, h.length - 4)];
  const mom3 = back ? p / back - 1 : 0; // últimos 3 dias
  let score = -z * 0.9 - ref * 2.4 + a.dividendYield * 4;
  const reasons: string[] = [];
  if (dev < -0.012) reasons.push(`preço ${pct(dev)} abaixo da média dos últimos 20 dias`);
  else if (dev > 0.012) reasons.push(`preço ${pct(dev)} acima da média dos últimos 20 dias`);
  if (ref < -0.03) reasons.push(`${pct(ref)} abaixo do preço de referência`);
  else if (ref > 0.03) reasons.push(`${pct(ref)} acima do preço de referência`);
  if (a.dividendYield >= 0.04) reasons.push(`paga cerca de ${pct(a.dividendYield)} de dividendos ao ano`);
  if (mom3 < -0.025 * (vol / 0.02)) {
    score -= 0.5;
    reasons.push('ainda em queda forte nos últimos 3 dias: espere estabilizar');
  } else if (mom3 > 0.012 && dev < 0) {
    score += 0.25;
    reasons.push('começando a reagir nos últimos dias');
  }
  if (a.risk === 'alto') {
    score -= 0.25;
    reasons.push('risco alto: invista só uma parte pequena');
  }
  const level: Signal['level'] = score >= 0.9 ? 'bom' : score <= -0.3 ? 'caro' : 'neutro';
  return { id, level, score, reasons: reasons.slice(0, 3) };
}

export const SIGNAL_LABEL: Record<Signal['level'], { icon: string; text: string; color: string }> = {
  bom: { icon: '🟢', text: 'bom momento', color: '#16a34a' },
  neutro: { icon: '🟡', text: 'neutro', color: '#ca8a04' },
  caro: { icon: '🔴', text: 'espere', color: '#dc2626' },
};

export interface CityPick {
  city: AtlasCity;
  score: number;
  best: Signal;
  top: Signal[];
}

const idsOf = (c: AtlasCity) => [...c.companies.map((x) => x.ticker), ...c.assets].filter((id, i, arr) => arr.indexOf(id) === i && ASSET_MAP[id] && ASSET_MAP[id].kind !== 'indice');

/** Cidades ordenadas da melhor oportunidade para a pior (sem rodízio: a melhor é sempre a primeira). */
export function radarCities(m: Pick<MarketState, 'prices' | 'history'>): CityPick[] {
  const out: CityPick[] = [];
  for (const city of CITIES) {
    const sigs = idsOf(city).map((id) => assetSignal(m, id)).filter((x): x is Signal => !!x).sort((a, b) => b.score - a.score);
    if (!sigs.length) continue;
    const top = sigs.slice(0, 3);
    const score = 0.6 * top[0].score + 0.4 * (top.reduce((x, y) => x + y.score, 0) / top.length);
    out.push({ city, score, best: top[0], top });
  }
  return out.sort((a, b) => b.score - a.score);
}

/** Melhores ações do mercado local (modalidade Nacional). */
export function radarLocal(m: Pick<MarketState, 'prices' | 'history'>, limit = 3): Signal[] {
  return Object.values(ASSET_MAP)
    .filter((a) => a.market === 'BR' && a.kind !== 'indice' && a.kind !== 'bdr')
    .map((a) => assetSignal(m, a.id))
    .filter((x): x is Signal => !!x)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

export const cityOfAsset = (id: string): AtlasCity | undefined => CITY_MAP[CITY_OF_ASSET[id] ?? ''];

export function pickLine(p: CityPick): string {
  const a = ASSET_MAP[p.best.id];
  const ex = WORLD_EXCHANGES[p.city.exch];
  return `${p.city.name} (${p.city.country}) — ${a.name} (${a.ticker})${ex ? ` na ${ex.name}` : ''}: ${p.best.reasons.join('; ') || 'condições equilibradas'}`;
}

/** Resposta do Lume no chat. */
export function radarChat(m: Pick<MarketState, 'prices' | 'history'>, track: string | undefined, cityId: string | undefined, realLabel?: string): { text: string; chips: string[] } {
  const when = realLabel ? ` (cotações reais de hoje, ${realLabel}: não mudam com o relógio do jogo; ao entrar na cidade vale a escala do jogo)` : '';
  if (track === 'nacional') {
    const l = radarLocal(m, 3);
    const lines = l.map((s, i) => `${i + 1}. ${SIGNAL_LABEL[s.level].icon} ${ASSET_MAP[s.id].name} (${ASSET_MAP[s.id].ticker}) — ${s.reasons.join('; ') || 'condições equilibradas'}`);
    const world = radarCities(m).slice(0, 2).map((p, i) => `${i + 1}. ${pickLine(p)}`);
    return {
      text: `📡 Radar do Lume hoje${when}.\n\n🏠 No seu mercado local (o foco da sua modalidade):\n${lines.join('\n')}\n\n🌍 E no mundo, para quem quiser ir além:\n${world.join('\n')}\n\nÉ um exercício com preços fictícios: o radar compara o preço com a média e a referência, e olha dividendos e risco. Nunca ponha todo o dinheiro numa só ação!`,
      chips: ['Como funciona o radar?', 'Abrir IW Investimentos', 'Abrir o Planeta Lume'],
    };
  }
  const picks = radarCities(m);
  const top = picks.slice(0, 3);
  const here = picks.find((p) => p.city.id === cityId);
  const lines = top.map((p, i) => `${i + 1}. ${pickLine(p)}`);
  const hereTxt = here ? `\n\nNa sua cidade (${here.city.name}), o melhor sinal hoje é ${ASSET_MAP[here.best.id].name} (${SIGNAL_LABEL[here.best.level].icon} ${SIGNAL_LABEL[here.best.level].text}).` : '';
  const best = top[0];
  return {
    text: `📡 Radar do Lume — melhores oportunidades hoje${when}:\n${lines.join('\n')}${hereTxt}\n\nA melhor de hoje é ${best.city.name}. Amanhã o ranking pode mudar: cada cidade esquenta e esfria no seu ritmo. Lembre: a moeda do ativo conta (câmbio!) e isto é só um exercício com dados fictícios.`,
    chips: ['Abrir o Planeta Lume', 'Como funciona o radar?'],
  };
}

export const RADAR_EXPLAIN =
  'O radar olha quatro coisas em cada ação: (1) o preço de hoje contra a média dos últimos 20 dias; (2) contra o preço de referência da empresa; (3) os dividendos; (4) o risco. Preço abaixo da média, perto do piso e voltando a subir costuma ser um bom momento; preço muito acima da média pede paciência. Nada disso garante lucro — é um treino com preços fictícios.';
