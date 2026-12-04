/**
 * Lugares do jogo: cada cidade do atlas é jogável. A cidade usa o visual 3D de um dos 12 países-base ("tema"),
 * mas tem nome, nação, moeda e bolsa próprios. A nação de casa pode ser qualquer uma.
 */
import { COUNTRIES, COUNTRY_MAP, type CityTheme, type Country, type CountryId } from './countries';
import { CITIES, CITY_MAP, WORLD_EXCHANGES, type AtlasCity } from './worldAtlas';
import type { Currency } from '../types';

export type FxTie = Currency;
export interface Nation {
  /** nome completo, igual ao usado nas cidades do atlas */
  name: string;
  /** nome curto, para frases ("a economia da Argentina") */
  short: string;
  theme: CountryId;
  hub?: CountryId;
  sym: string;
  curName: string;
  /** quantos R$ vale 1 unidade da moeda (base) */
  base: number;
  tie?: FxTie;
  cityIds: string[];
  sectors: string[];
  flag: [string, string, string];
}

/** tema visual e moeda das nações que não são um dos 12 países-base: [tema, nome da moeda, símbolo, valor em R$, moeda internacional que acompanha] */
const EXTRA: Record<string, [CountryId, string, string, number, FxTie?]> = {
  'Canadá': ['aurora', 'Dólar canadense', 'C$', 3.9, 'CAD'],
  México: ['solara', 'Peso mexicano', 'MX$', 0.28, 'MXN'],
  Peru: ['verdejo', 'Sol Altiplano', 'AL$', 1.4],
  Chile: ['verdejo', 'Peso chileno', 'CLP$', 0.0055, 'CLP'],
  Argentina: ['solara', 'Peso argentino', 'AR$', 0.0055, 'ARS'],
  Alemanha: ['valorum', '', '', 0, 'EUR'],
  Itália: ['valorum', '', '', 0, 'EUR'],
  Espanha: ['valorum', '', '', 0, 'EUR'],
  Portugal: ['valorum', '', '', 0, 'EUR'],
  'Países Baixos': ['valorum', '', '', 0, 'EUR'],
  Irlanda: ['valorum', '', '', 0, 'EUR'],
  Suíça: ['valorum', 'Franco Alpino', 'FA$', 6.0],
  'Suécia': ['aurora', 'Coroa Nórdica', 'NK$', 0.5],
  Noruega: ['aurora', 'Coroa Fiórdica', 'FK$', 0.5],
  Dinamarca: ['aurora', 'Coroa Jutlandesa', 'JK$', 0.75],
  'Rússia': ['aurora', 'Rublo Tundral', 'TU$', 0.06],
  Turquia: ['dunaria', 'Lira Turquia', 'AT$', 0.15],
  Egito: ['dunaria', 'Libra egípcia', 'E£', 0.11, 'EGP'],
  'Nigéria': ['montesul', 'Naira', '₦', 0.0035, 'NGN'],
  Quênia: ['montesul', 'Xelim Safário', 'SF$', 0.04],
  'Emirados Árabes Unidos': ['dunaria', 'Dirham das Dunas', 'DH$', 1.4],
  'Índia': ['portomar', 'Rupia indiana', '₹', 0.06, 'INR'],
  'Taiwan': ['nippora', 'Dólar Chip', 'IC$', 0.17],
  'Filipinas': ['portomar', 'Peso Pérola', 'PE$', 0.09],
  Indonésia: ['portomar', 'Rupia Insular', 'IS$', 0.005],
  Laos: ['portomar', 'Baht Lótus', 'LO$', 0.15],
  Malásia: ['portomar', 'Ringgit Malásia', 'ML$', 1.1],
  Vietnã: ['portomar', 'Dongue Mekong', 'MK$', 0.004],
  Cazaquistão: ['estepia', 'Tengue da Estepe', 'ET$', 0.01],
  'Nova Zelândia': ['coral', 'Dólar neozelandês', 'NZ$', 3.1, 'NZD'],
  'Fiji': ['coral', 'Dólar fijiano', 'FJ$', 2.2, 'FJD'],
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

/** Cores das bandeiras reais (listras horizontais, só como aproximação). */
const REAL_FLAGS: Record<string, [string, string, string]> = {
  Brasil: ['#009c3b', '#ffdf00', '#002776'], 'Estados Unidos': ['#b22234', '#ffffff', '#3c3b6e'], Canadá: ['#d52b1e', '#ffffff', '#d52b1e'],
  México: ['#006847', '#ffffff', '#ce1126'], Chile: ['#ffffff', '#d52b1e', '#0039a6'], Argentina: ['#74acdf', '#ffffff', '#74acdf'],
  'Reino Unido': ['#012169', '#ffffff', '#c8102e'], Alemanha: ['#000000', '#dd0000', '#ffce00'], França: ['#0055a4', '#ffffff', '#ef4135'],
  Japão: ['#ffffff', '#bc002d', '#ffffff'], China: ['#de2910', '#ffde00', '#de2910'], Índia: ['#ff9933', '#ffffff', '#138808'],
  'África do Sul': ['#007a4d', '#ffb612', '#de3831'], Nigéria: ['#008751', '#ffffff', '#008751'], Egito: ['#ce1126', '#ffffff', '#000000'],
  Austrália: ['#00008b', '#ffffff', '#e4002b'], 'Nova Zelândia': ['#00247d', '#ffffff', '#cc142b'], Fiji: ['#68bfe5', '#ffffff', '#012169'],
};
for (const n of Object.values(NATIONS)) if (REAL_FLAGS[n.name]) n.flag = REAL_FLAGS[n.name];


/**
 * Economia de cada nação: [renda, custo de vida], tendo Brasil como 1. A renda é o quanto se ganha; o custo é o quanto se gasta.
 * Países ricos têm moeda mais forte e custo de vida mais alto, mas a renda cresce MAIS que o custo: por isso tanta gente vai para lá.
 */
const ECON: Record<string, [number, number]> = {
  'Brasil': [1, 1], 'Estados Unidos': [3.4, 2.4], 'França': [2.6, 2.0], 'África do Sul': [1.1, 0.95],
  'Austrália': [3.0, 2.3], 'Japão': [2.8, 2.3], 'Reino Unido': [3.0, 2.5], 'Arábia Saudita': [3.2, 1.9],
  'Colômbia': [0.9, 0.85], 'Singapura': [3.6, 2.8], 'China': [1.6, 1.1], 'Coreia do Sul': [2.4, 1.9],
  'Canadá': [2.8, 2.1], México: [0.9, 0.8], Peru: [0.7, 0.65], Chile: [1.2, 1.05], Argentina: [0.8, 0.85],
  Alemanha: [2.7, 2.0], Itália: [2.2, 1.8], Espanha: [2.0, 1.6], Portugal: [1.6, 1.3], 'Países Baixos': [2.9, 2.2], Irlanda: [3.1, 2.5],
  Suíça: [4.2, 3.6], 'Suécia': [3.2, 2.6], Noruega: [3.8, 2.9], Dinamarca: [3.3, 2.6], 'Rússia': [1.2, 0.9],
  Turquia: [1.0, 0.95], Egito: [0.6, 0.5], 'Nigéria': [0.6, 0.55], Quênia: [0.55, 0.5], 'Emirados Árabes Unidos': [3.4, 2.6],
  'Índia': [0.7, 0.55], 'Taiwan': [2.6, 1.8], 'Filipinas': [0.7, 0.6], Indonésia: [0.7, 0.6], Laos: [1.0, 0.8],
  Malásia: [1.3, 0.95], Vietnã: [0.7, 0.55], Cazaquistão: [1.1, 0.9], 'Nova Zelândia': [2.7, 2.2], 'Fiji': [0.8, 0.75],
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
  NATIONS[s.homeNation ?? ''] ?? (s.homeCountry ? nationOfCity(hubCity(s.homeCountry)) : NATIONS['Brasil']);

/** Cidade do México: cidade colonial colorida, céu azul, ruas de pedra, palmeiras e montanhas. */
const MEXICO_THEME = (base: CityTheme): CityTheme => ({
  ...base,
  skyTop: '#1d6fe0',
  skyBottom: '#cfe6ff',
  fog: '#d9e9f7',
  ground: '#c9b48c',
  sun: '#fff4dc',
  sunIntensity: 2.4,
  exposure: 1.05,
  night: false,
  trees: 'palm',
  plaza: '#d9c3a0',
  style: 'colonial',
  towerCount: 0,
  towerHeight: 0.4,
});

/** Nova York: dia claro, arranha-céus coloridos bem juntinhos e táxis amarelos. */
const NY_THEME = (base: CityTheme): CityTheme => ({
  ...base,
  skyTop: '#1e5bd8',
  skyBottom: '#cfe3ff',
  fog: '#d4e4f7',
  ground: '#8b95a3',
  sun: '#fff7ed',
  sunIntensity: 2.4,
  hemi: 0.8,
  exposure: 1.0,
  night: false,
  trees: 'round',
  plaza: '#e5e7eb',
  style: 'manhattan',
  towerCount: 0,
});

/** visual 3D da cidade: o do país-base, com pequenas variações para cada cidade parecer diferente */
/** Praça central de cada cidade, inspirada na cidade real (Nova York e Cidade do México têm bairro próprio). */
const CITY_SQUARE: Record<string, string> = {
  'capital-valor': 'paris', fiordelux: 'london', 'neo-zefiro': 'tokyo', xangal: 'shanghai', 'porto-prata': 'buenosaires',
  nilopolis: 'cairo', 'porto-solar': 'saopaulo', andelino: 'santiago', ferroburgo: 'frankfurt', torontal: 'toronto',
  'baia-azul': 'sydney', mombaia: 'mumbai', ferrovale: 'joburg', lagosul: 'lagos', suvana: 'suva', ventoria: 'wellington',
};

/** Cidades em rua (sem praça redonda): Xangai à beira-rio, Joanesburgo num cruzamento e Londres numa rua em curva. */
const CITY_STREET: Record<string, CityTheme['street']> = { xangal: 'bund', ferrovale: 'cross', fiordelux: 'crescent', 'porto-solar': 'ell' };
/** Moradores com aparência da população local. */
const CITY_PEOPLE: Record<string, CityTheme['people']> = { 'neo-zefiro': 'eastasian', xangal: 'eastasian', ferroburgo: 'german' };

export function cityTheme(city: AtlasCity): CityTheme {
  const street = CITY_STREET[city.id];
  const base = cityThemeBase(city);
  // São Paulo: horizonte de arranha-céus bem mais alto e denso
  const sp = street === 'ell' ? { towerHeight: base.towerHeight * 1.7, towerCount: base.towerCount + 22 } : {};
  return { ...base, ...sp, square: street ? undefined : CITY_SQUARE[city.id], street, people: CITY_PEOPLE[city.id] };
}

function cityThemeBase(city: AtlasCity): CityTheme {
  const base = COUNTRY_MAP[NATIONS[city.country].theme].theme;
  if (city.id === 'nova-silicio') return { ...NY_THEME(base), exchange: WORLD_EXCHANGES[city.exch]?.name ?? base.exchange };
  if (city.id === 'cidade-solmaya') return { ...MEXICO_THEME(base), exchange: WORLD_EXCHANGES[city.exch]?.name ?? base.exchange };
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
