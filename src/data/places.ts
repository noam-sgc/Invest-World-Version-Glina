/**
 * Lugares do jogo: cada cidade do atlas é jogável. A cidade usa o visual 3D de um dos 12 países-base ("tema"),
 * mas tem nome, nação, moeda e bolsa próprios. A nação de casa pode ser qualquer uma.
 */
import { COUNTRIES, COUNTRY_MAP, type CityTheme, type Country, type CountryId } from './countries';
import { CITIES, CITY_MAP, WORLD_EXCHANGES, type AtlasCity } from './worldAtlas';

export type FxTie = 'USD' | 'EUR' | 'GBP' | 'JPY';
export interface Nation {
  /** nome completo, igual ao usado nas cidades do atlas */
  name: string;
  /** nome curto, para frases ("a economia de Pampária") */
  short: string;
  theme: CountryId;
  hub?: CountryId;
  sym: string;
  curName: string;
  /** quantos SR$ vale 1 unidade da moeda (base) */
  base: number;
  tie?: FxTie;
  cityIds: string[];
  sectors: string[];
  flag: [string, string, string];
}

/** tema visual e moeda das nações que não são um dos 12 países-base: [tema, nome da moeda, símbolo, valor em SR$, moeda internacional que acompanha] */
const EXTRA: Record<string, [CountryId, string, string, number, FxTie?]> = {
  'Domínio de Folhabordo': ['aurora', 'Dólar de Folhabordo', 'FB$', 3.9],
  Solmaya: ['solara', 'Peso Solmaiano', 'SM$', 0.28],
  Altiplana: ['verdejo', 'Sol Altiplano', 'AL$', 1.4],
  Andelina: ['verdejo', 'Peso Andelino', 'AN$', 0.05],
  Pampária: ['solara', 'Peso Pamparense', 'PP$', 0.08],
  Ferromark: ['valorum', '', '', 0, 'EUR'],
  Adriática: ['valorum', '', '', 0, 'EUR'],
  Castelasol: ['valorum', '', '', 0, 'EUR'],
  Lusomar: ['valorum', '', '', 0, 'EUR'],
  'Baixa-Terra': ['valorum', '', '', 0, 'EUR'],
  Esmeraldina: ['valorum', '', '', 0, 'EUR'],
  Alpina: ['valorum', 'Franco Alpino', 'FA$', 6.0],
  'Nórdia Azul': ['aurora', 'Coroa Nórdica', 'NK$', 0.5],
  Fiordária: ['aurora', 'Coroa Fiórdica', 'FK$', 0.5],
  Jutlândia: ['aurora', 'Coroa Jutlandesa', 'JK$', 0.75],
  'Federação de Tundrália': ['aurora', 'Rublo Tundral', 'TU$', 0.06],
  Anatólica: ['dunaria', 'Lira Anatólica', 'AT$', 0.15],
  Nilária: ['dunaria', 'Libra Nilota', 'NL$', 0.11],
  'Savana Dourada': ['montesul', 'Naira Dourada', 'SV$', 0.01],
  Safária: ['montesul', 'Xelim Safário', 'SF$', 0.04],
  'Sete Dunas': ['dunaria', 'Dirham das Dunas', 'DH$', 1.4],
  'Federação de Índaro': ['portomar', 'Rupia Indara', 'IN$', 0.06],
  'Ilha Chip': ['nippora', 'Dólar Chip', 'IC$', 0.17],
  'Ilhas Pérola': ['portomar', 'Peso Pérola', 'PE$', 0.09],
  Insulíndia: ['portomar', 'Rupia Insular', 'IS$', 0.005],
  Lótuslândia: ['portomar', 'Baht Lótus', 'LO$', 0.15],
  Malaquita: ['portomar', 'Ringgit Malaquita', 'ML$', 1.1],
  Mekongária: ['portomar', 'Dongue Mekong', 'MK$', 0.004],
  Estepolândia: ['estepia', 'Tengue da Estepe', 'ET$', 0.01],
  'Ilhas Kiwi': ['coral', 'Dólar Kiwi', 'KW$', 3.1],
  'Ilhas Lagoa': ['coral', 'Dólar Lagoa', 'LG$', 2.2],
};

const PALETTE = ['#16a34a', '#facc15', '#2563eb', '#dc2626', '#7c3aed', '#0891b2', '#f97316', '#e5e7eb', '#0f172a', '#db2777'];
const hashStr = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 11);
const shortName = (n: string) => n.replace(/^(República|Federação|Reino|Principado|Emirado|Domínio|União|Cidade-Estado|Ilha|Ilhas) (de |do |da )?/, '').replace(/^Ilhas? /, '') || n;

const hubByName = new Map<string, Country>(COUNTRIES.map((c) => [c.name, c]));

export const NATIONS: Record<string, Nation> = {};
for (const city of CITIES) {
  const hub = hubByName.get(city.country);
  let n = NATIONS[city.country];
  if (!n) {
    if (hub) {
      n = { name: hub.name, short: shortName(hub.name), theme: hub.id, hub: hub.id, sym: hub.symbol, curName: hub.currency, base: hub.fx.base, tie: hub.fx.tie, cityIds: [], sectors: hub.sectors, flag: hub.flag };
    } else {
      const [theme, curName, sym, base, tie] = EXTRA[city.country] ?? ['solara', 'Moeda local', 'XX$', 1];
      const t = COUNTRY_MAP[theme];
      const h = hashStr(city.country);
      n = {
        name: city.country,
        short: shortName(city.country),
        theme,
        sym: sym || (tie ? t.symbol : 'XX$'),
        curName: curName ? `${curName} (${sym})` : t.currency,
        base: base || t.fx.base,
        tie,
        cityIds: [],
        sectors: [],
        flag: [PALETTE[h % 10], PALETTE[(h >>> 3) % 10], PALETTE[(h >>> 6) % 10]],
      };
    }
    NATIONS[city.country] = n;
  }
  n.cityIds.push(city.id);
  for (const c of city.companies) if (!n.sectors.includes(c.sector) && n.sectors.length < 4) n.sectors.push(c.sector);
}

/**
 * Economia de cada nação: [renda, custo de vida], tendo Solara como 1. A renda é o quanto se ganha; o custo é o quanto se gasta.
 * Países ricos têm moeda mais forte e custo de vida mais alto, mas a renda cresce MAIS que o custo: por isso tanta gente vai para lá.
 */
const ECON: Record<string, [number, number]> = {
  'República de Solara': [1, 1], 'Federação de Techvânia': [3.4, 2.4], 'Principado de Valorum': [2.6, 2.0], 'União de Montesul': [1.1, 0.95],
  'Ilhas Coral': [3.0, 2.3], 'Reino de Zefíria': [2.8, 2.3], 'Reino de Aurora': [3.0, 2.5], 'Emirado de Dunária': [3.2, 1.9],
  'Federação de Verdejo': [0.9, 0.85], 'Cidade-Estado de Portomar': [3.6, 2.8], 'República de Estepária': [1.6, 1.1], 'Ilha de Lunária': [2.4, 1.9],
  'Domínio de Folhabordo': [2.8, 2.1], Solmaya: [0.9, 0.8], Altiplana: [0.7, 0.65], Andelina: [1.2, 1.05], Pampária: [0.8, 0.85],
  Ferromark: [2.7, 2.0], Adriática: [2.2, 1.8], Castelasol: [2.0, 1.6], Lusomar: [1.6, 1.3], 'Baixa-Terra': [2.9, 2.2], Esmeraldina: [3.1, 2.5],
  Alpina: [4.2, 3.6], 'Nórdia Azul': [3.2, 2.6], Fiordária: [3.8, 2.9], Jutlândia: [3.3, 2.6], 'Federação de Tundrália': [1.2, 0.9],
  Anatólica: [1.0, 0.95], Nilária: [0.6, 0.5], 'Savana Dourada': [0.6, 0.55], Safária: [0.55, 0.5], 'Sete Dunas': [3.4, 2.6],
  'Federação de Índaro': [0.7, 0.55], 'Ilha Chip': [2.6, 1.8], 'Ilhas Pérola': [0.7, 0.6], Insulíndia: [0.7, 0.6], Lótuslândia: [1.0, 0.8],
  Malaquita: [1.3, 0.95], Mekongária: [0.7, 0.55], Estepolândia: [1.1, 0.9], 'Ilhas Kiwi': [2.7, 2.2], 'Ilhas Lagoa': [0.8, 0.75],
};
export const econOf = (nationName: string): { inc: number; cost: number } => {
  const [inc, cost] = ECON[nationName] ?? [1, 1];
  return { inc, cost };
};
/** economia da nação onde a empresa nasceu (aceita o nome da nação ou o id antigo do país-base); sem informação = 1 × 1 */
export const econOfBorn = (bornIn?: string): { inc: number; cost: number } => {
  if (!bornIn) return { inc: 1, cost: 1 };
  const n = NATIONS[bornIn] ?? Object.values(NATIONS).find((x) => x.hub === bornIn);
  return n ? econOf(n.name) : { inc: 1, cost: 1 };
};

export const nationOfCity = (c: AtlasCity): Nation => NATIONS[c.country];
export const hubCity = (country: CountryId): AtlasCity => CITIES.find((c) => c.hub === country) ?? CITIES.find((c) => NATIONS[c.country]?.theme === country) ?? CITIES[0];
export const cityOf = (id?: string | null): AtlasCity | undefined => (id ? CITY_MAP[id] : undefined);

/** cidade em que a pessoa está (cai na cidade-base do país se o save for antigo) */
export const currentCity = (s: { country: CountryId; city?: string }): AtlasCity => cityOf(s.city) ?? hubCity(s.country);
export const currentNation = (s: { country: CountryId; city?: string }): Nation => nationOfCity(currentCity(s));
export const homeNationOf = (s: { country: CountryId; homeNation?: string; homeCountry?: CountryId }): Nation =>
  NATIONS[s.homeNation ?? ''] ?? (s.homeCountry ? nationOfCity(hubCity(s.homeCountry)) : NATIONS['República de Solara']);

/** visual 3D da cidade: o do país-base, com pequenas variações para cada cidade parecer diferente */
export function cityTheme(city: AtlasCity): CityTheme {
  const base = COUNTRY_MAP[NATIONS[city.country].theme].theme;
  if (city.hub) return base;
  const h = hashStr(city.id);
  const rot = h % base.towerTints.length;
  return {
    ...base,
    towerTints: [...base.towerTints.slice(rot), ...base.towerTints.slice(0, rot)],
    towerCount: Math.max(28, base.towerCount + ((h >>> 4) % 17) - 8),
    towerHeight: base.towerHeight * (0.85 + ((h >>> 8) % 40) / 100),
    exchange: WORLD_EXCHANGES[city.exch]?.name ?? base.exchange,
  };
}
