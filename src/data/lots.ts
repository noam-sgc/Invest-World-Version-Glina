/**
 * Lotes vazios da Cidade do Dinheiro: terrenos que você pode comprar (patrimônio que pode valorizar)
 * e onde pode construir a sede da sua empresa, sem pagar aluguel.
 * Coordenadas locais do bairro: f = distância a partir do arco, l = lateral (ver world/district.ts).
 */
export interface Lot {
  id: string;
  street: string;
  f: number;
  l: number;
  /** para que lado a frente do lote aponta (sinal de f) */
  side: -1 | 1;
  /** se a frente aponta ao longo de l (travessas laterais) */
  alongL?: boolean;
  price: number;
}

export const RUA_NOVA_F = 96;
export const TRAVESSA_L = 37;

const lots: Lot[] = [];
// Rua Nova: lotes dos dois lados
[-29, -22, -15, -8, 8, 15, 22, 29].forEach((l, i) => lots.push({ id: `rn-a${i + 1}`, street: 'Rua Nova', f: RUA_NOVA_F + 4.8, l, side: 1, price: 6000 + (Math.abs(l) < 12 ? 1500 : 0) }));
[-29, -22, -15, 15, 22, 29].forEach((l, i) => lots.push({ id: `rn-b${i + 1}`, street: 'Rua Nova', f: RUA_NOVA_F - 4.8, l, side: -1, price: 6500 }));
// Travessas laterais (ligam a Rua do Bairro à Rua Nova)
[60, 68, 76, 84].forEach((f, i) => {
  lots.push({ id: `tv-e${i + 1}`, street: 'Travessa Leste', f, l: TRAVESSA_L + 4.8, side: 1, alongL: true, price: 4500 });
  lots.push({ id: `tv-o${i + 1}`, street: 'Travessa Oeste', f, l: -(TRAVESSA_L + 4.8), side: -1, alongL: true, price: 4500 });
});

export const LOTS = lots;
export const LOT_MAP = Object.fromEntries(lots.map((x) => [x.id, x])) as Record<string, Lot>;

/** Valor de mercado do terreno: valoriza devagar (cerca de 6% ao ano), sem garantia na vida real. */
export const lotValue = (price: number, boughtDay: number, day: number) => Math.round(price * (1 + 0.06 * Math.max(0, day - boughtDay) / 365) * 100) / 100;

/** Comissão do corretor de imóveis ao vender. */
export const LOT_SALE_FEE = 0.06;
/** Custo para construir a sede da empresa num terreno seu. */
export const BUILD_COST = 2500;
