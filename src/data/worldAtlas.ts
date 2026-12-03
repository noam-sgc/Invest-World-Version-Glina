/**
 * Atlas do Planeta Lume: um mundo com a geografia do nosso: as cidades e as bolsas têm nomes REAIS; os países, as moedas
 * e as empresas listadas têm nomes fictícios (parecidos para ajudar a lembrar). Tudo é só para aprender.
 */
import type { AssetDef, Currency, Market } from '../types';
import { BASE_FX } from './fx';
import type { CountryId } from './countries';

export interface AtlasExchange { code: string; name: string; kind: string; country: string; desc: string }
export interface AtlasCompany { name: string; ticker: string; sector: string }
export interface AtlasCity {
  id: string;
  name: string;
  country: string;
  lon: number;
  lat: number;
  exch: string;
  market: Market;
  /** empresas novas criadas para essa cidade (viram ativos negociáveis) */
  companies: AtlasCompany[];
  /** ativos que já existiam no jogo e pertencem à cidade */
  assets: string[];
  /** quando a cidade é jogável (um dos 12 países com cidade em 3D) */
  hub?: CountryId;
}

export const WORLD_EXCHANGES: Record<string, AtlasExchange> = {
  BCN: { code: 'NYSE', name: 'NYSE — Bolsa de Nova York', kind: 'Bolsa tradicional de grandes empresas', country: 'Estados Unidos', desc: 'Pregão com um especialista por ativo. Concentra grandes empresas consolidadas, em geral com dividendos e menos oscilação.' },
  BFOL: { code: 'TSX', name: 'TSX — Bolsa de Toronto', kind: 'Bolsa de recursos e bancos', country: 'Canadá', desc: 'Forte em mineração, petróleo e bancos. Muito ligada à economia dos Estados Unidos.' },
  BSMA: { code: 'BMV', name: 'BMV — Bolsa Mexicana de Valores', kind: 'Bolsa de empresas solmaianas', country: 'México', desc: 'Telecomunicações, cimento e consumo. Sensível ao comércio com Estados Unidos.' },
  BSOL: { code: 'B3', name: 'B3 — Bolsa do Brasil', kind: 'Bolsa nacional do Brasil', country: 'Brasil', desc: 'A bolsa principal do Brasil, em São Paulo. Negocia em Real (R$) e acompanha a Selic fictícia.' },
  BAND: { code: 'BCS', name: 'Bolsa de Santiago', kind: 'Bolsa de mineração e energia', country: 'Chile', desc: 'Cobre, minérios e petróleo da cordilheira. Os preços das commodities movem tudo.' },
  BPRA: { code: 'BYMA', name: 'BYMA — Bolsa de Buenos Aires', kind: 'Bolsa de agro e tecnologia', country: 'Argentina', desc: 'Grãos, carne e uma cena de tecnologia em crescimento. Câmbio muito volátil.' },
  BFDX: { code: 'LSE', name: 'LSE — Bolsa de Londres', kind: 'Bolsa de finanças e energia', country: 'Reino Unido', desc: 'Uma das bolsas mais antigas do planeta. Negocia em Libra esterlina.' },
  BFER: { code: 'FWB', name: 'Deutsche Börse — Bolsa de Frankfurt', kind: 'Bolsa industrial', country: 'Alemanha', desc: 'Indústria pesada, carros e bancos. Negocia em Euro.' },
  BVL: { code: 'EPA', name: 'Euronext Paris', kind: 'Bolsa de empresas da França', country: 'França', desc: 'Negocia em Euro. Forte em luxo, energia e bancos.' },
  BNZ: { code: 'JPX', name: 'JPX — Bolsa de Tóquio', kind: 'Bolsa de empresas do Japão', country: 'Japão', desc: 'Negocia em Iene. Forte em robótica e indústria; abre quando a dos Estados Unidos já fechou.' },
  BXAN: { code: 'SSE', name: 'SSE — Bolsa de Xangai', kind: 'Bolsa de comércio e bancos', country: 'China', desc: 'Comércio eletrônico, bancos e indústria. Negocia em Yuan.' },
  BMOM: { code: 'BSE', name: 'BSE — Bolsa de Mumbai', kind: 'Bolsa de indústria e tecnologia', country: 'Índia', desc: 'Grandes conglomerados, tecnologia e carros de um país gigante.' },
  BCAB: { code: 'JSE', name: 'JSE — Bolsa de Joanesburgo', kind: 'Bolsa de mineração e indústria', country: 'África do Sul', desc: 'Mineração, mídia e bancos, na ponta sul do continente africano.' },
  BSAV: { code: 'NGX', name: 'NGX — Bolsa da Nigéria (Lagos)', kind: 'Bolsa de cimento e telecom', country: 'Nigéria', desc: 'A maior bolsa da savana: cimento, bancos e telecomunicações.' },
  BNIL: { code: 'EGX', name: 'EGX — Bolsa do Egito (Cairo)', kind: 'Bolsa de bancos e construção', country: 'Egito', desc: 'Bancos e construção, às margens do grande rio.' },
  BCOR: { code: 'ASX', name: 'ASX — Bolsa da Austrália (Sydney)', kind: 'Bolsa de mineração e bancos', country: 'Austrália', desc: 'Mineração de ferro e bancos sólidos. Negocia em Dólar australiano.' },
  BVEN: { code: 'NZX', name: 'NZX — Bolsa da Nova Zelândia', kind: 'Bolsa de laticínios e energia', country: 'Nova Zelândia', desc: 'Leite, carne e energia limpa de um país de ventos fortes.' },
  BPAC: { code: 'SPSE', name: 'SPSE — Bolsa do Pacífico Sul (Suva)', kind: 'Bolsa de turismo e açúcar', country: 'Fiji', desc: 'A menor bolsa do planeta: turismo, açúcar e pesca. Pouca liquidez, muita oscilação.' },
};

const co = (name: string, ticker: string, sector: string): AtlasCompany => ({ name, ticker, sector });

/** Cidades do Planeta Lume. Longitude/latitude seguem a geografia do nosso mundo. */
export const CITIES: AtlasCity[] = [
  // ---------- América do Norte ----------
  { id: 'nova-silicio', name: 'Nova York', country: 'Estados Unidos', lon: -74, lat: 40.7, exch: 'BCN', market: 'EUA', companies: [co('TechVidea', 'TCVD', 'Semicondutores'), co('SoftTware', 'SFTW', 'Software'), co('Appel Inc.', 'APPL', 'Eletrônicos'), co('Modernia Biotech', 'MDRN', 'Saúde'), co('Disneyal Entretenimento', 'DSNL', 'Mídia'), co('Exxonia Petróleo', 'EXXN', 'Energia')], assets: ['CLDM', 'BURG', 'SP5X', 'NQTX', 'IDSP', 'IDDJ', 'IDNQ'], hub: 'techvania' },
  { id: 'torontal', name: 'Toronto', country: 'Canadá', lon: -79.4, lat: 43.7, exch: 'BFOL', market: 'EUA', companies: [co('Banco Real do Canadá', 'RBFB', 'Financeiro'), co('Bombardia Aeronaves', 'BMBD', 'Aeroespacial')], assets: [] },
  { id: 'cidade-solmaya', name: 'Cidade do México', country: 'México', lon: -99.1, lat: 19.4, exch: 'BSMA', market: 'EUA', companies: [co('Aztecamóvil Telecom', 'AZTM', 'Telecomunicações'), co('Cemexa Cimentos', 'CMXA', 'Construção')], assets: [] },
  // ---------- América do Sul ----------
  { id: 'porto-solar', name: 'São Paulo', country: 'Brasil', lon: -46.6, lat: -23.6, exch: 'BSOL', market: 'BR', companies: [co('Itaúsol Holding', 'ITSO4', 'Financeiro'), co('Banco do Planalto', 'BDPL3', 'Financeiro'), co('Braskemsol Petroquímica', 'BRKS3', 'Indústria'), co('Vivosol Telecom', 'VIVS3', 'Telecomunicações'), co('Naturasol Cosméticos', 'NTRS3', 'Consumo'), co('Gerdaul Aço', 'GRDL3', 'Indústria'), co('Cemigsol Energia', 'CMGS3', 'Energia'), co('JBSol Frigoríficos', 'JBSL3', 'Agronegócio')], assets: ['ENRG3', 'BNCO4', 'MINR3', 'VARJ3', 'AGRO3', 'TECH3', 'IBOV11', 'IWIN3'], hub: 'solara' },
  { id: 'andelino', name: 'Santiago', country: 'Chile', lon: -70.7, lat: -33.4, exch: 'BAND', market: 'EUA', companies: [co('Codelca Cobre', 'CDLC', 'Mineração'), co('Buenaventurra Minas', 'BVNT', 'Mineração')], assets: [] },
  { id: 'porto-prata', name: 'Buenos Aires', country: 'Argentina', lon: -58.4, lat: -34.6, exch: 'BPRA', market: 'EUA', companies: [co('Mercado Livrio', 'MLVR', 'Comércio eletrônico')], assets: [] },
  // ---------- Europa ----------
  { id: 'fiordelux', name: 'Londres', country: 'Reino Unido', lon: -0.1, lat: 51.5, exch: 'BFDX', market: 'EUROPA', companies: [co('Shellby Petróleo', 'SHLB', 'Energia'), co('Royal Banc of Edimburgal', 'RBED', 'Financeiro'), co('Unilevar Consumo', 'UNLV', 'Consumo')], assets: ['UKBK', 'GRNE'], hub: 'aurora' },
  { id: 'ferroburgo', name: 'Frankfurt', country: 'Alemanha', lon: 8.7, lat: 50.1, exch: 'BFER', market: 'EUROPA', companies: [co('Deutschbanc', 'DTBC', 'Financeiro'), co('Siemons Indústria', 'SMNS', 'Indústria'), co('Volksvagen Automóveis', 'VKVG', 'Automotivo'), co('ASMelo Chips', 'ASMC', 'Semicondutores')], assets: [] },
  { id: 'capital-valor', name: 'Paris', country: 'França', lon: 2.35, lat: 48.9, exch: 'BVL', market: 'EUROPA', companies: [co('Sanofiel Farmacêutica', 'SNFL', 'Saúde'), co('Airbuz Aeronáutica', 'ARBZ', 'Aeroespacial'), co('Nestlin Alimentos', 'NSTL', 'Alimentos')], assets: ['LUXE', 'EU50'], hub: 'valorum' },
  // ---------- Ásia ----------
  { id: 'neo-zefiro', name: 'Tóquio', country: 'Japão', lon: 139.7, lat: 35.7, exch: 'BNZ', market: 'ASIA', companies: [co('Sonyo Eletrônicos', 'SNYO', 'Eletrônicos'), co('Nintendu Games', 'NTDU', 'Games'), co('Samsun Eletrônicos', 'SMSN', 'Eletrônicos')], assets: ['ROBO', 'KAZE', 'ASIA', 'IDJP'], hub: 'nippora' },
  { id: 'xangal', name: 'Xangai', country: 'China', lon: 121.5, lat: 31.2, exch: 'BXAN', market: 'ASIA', companies: [co('Alibabá Comércio', 'ALBB', 'Comércio eletrônico'), co('Tencentro Games', 'TCNT', 'Games'), co('Banco Industrial Celeste', 'BICE', 'Financeiro'), co('Trigo Dourado', 'TRIG', 'Agronegócio')], assets: [], hub: 'estepia' },
  { id: 'mombaia', name: 'Mumbai', country: 'Índia', lon: 72.9, lat: 19.1, exch: 'BMOM', market: 'ASIA', companies: [co('Reliançal Indústrias', 'RLNC', 'Conglomerado'), co('Infosisa Tecnologia', 'INFS', 'Software'), co('Tatá Motores', 'TATA', 'Automotivo')], assets: [] },
  // ---------- África ----------
  { id: 'ferrovale', name: 'Joanesburgo', country: 'África do Sul', lon: 28, lat: -26.2, exch: 'BCAB', market: 'EUROPA', companies: [co('Naspersa Mídia', 'NSPR', 'Mídia')], assets: ['MINR3', 'AUTO34'], hub: 'montesul' },
  { id: 'lagosul', name: 'Lagos', country: 'Nigéria', lon: 3.4, lat: 6.5, exch: 'BSAV', market: 'EUROPA', companies: [co('Danguta Cimentos', 'DNGT', 'Construção'), co('Safáricom Telecom', 'SFRC', 'Telecomunicações')], assets: [] },
  { id: 'nilopolis', name: 'Cairo', country: 'Egito', lon: 31.2, lat: 30, exch: 'BNIL', market: 'EUROPA', companies: [co('Banco Comercial do Nilo', 'BCNL', 'Financeiro')], assets: [] },
  // ---------- Oceania ----------
  { id: 'baia-azul', name: 'Sydney', country: 'Austrália', lon: 151.2, lat: -33.9, exch: 'BCOR', market: 'ASIA', companies: [co('Commonwealtz Banco', 'CMWZ', 'Financeiro'), co('BHPeak Mineração', 'BHPK', 'Mineração'), co('Fortescuê Ferro', 'FTSQ', 'Mineração')], assets: ['SHOP11', 'LOGI11'], hub: 'coral' },
  { id: 'ventoria', name: 'Wellington', country: 'Nova Zelândia', lon: 174.8, lat: -41.3, exch: 'BVEN', market: 'ASIA', companies: [co('Fontterra Laticínios', 'FTRA', 'Alimentos')], assets: [] },
  { id: 'suvana', name: 'Suva', country: 'Fiji', lon: 178.4, lat: -18.1, exch: 'BPAC', market: 'ASIA', companies: [co('Cana Pacífico Açúcar', 'CNPA', 'Alimentos')], assets: [] },
];

// ---------- mais empresas em todas as cidades (o radar do Lume compara as bolsas de cada lugar) ----------
const SECTOR_POOL = ['Financeiro', 'Energia', 'Consumo', 'Tecnologia', 'Saúde', 'Indústria', 'Telecomunicações', 'Logística', 'Agronegócio', 'Construção', 'Varejo', 'Mineração', 'Alimentos', 'Mídia'];
const NAME_TPL: Record<string, ((s: string, c: string) => string)[]> = {
  Financeiro: [(s) => `Banco ${s}`, (s) => `${s} Capital`, (_s, c) => `Caixa ${c}`],
  Energia: [(s) => `Petro${s}`, (s) => `${s} Energia`, (s) => `Volt ${s}`],
  Consumo: [(s) => `Super ${s}`, (s) => `${s} Marcas`, (s) => `Casa ${s}`],
  Tecnologia: [(s) => `${s}Tech`, (s) => `Nuvem ${s}`, (s) => `Digi${s}`],
  Saúde: [(s) => `${s} Saúde`, (s) => `Lab ${s}`, (s) => `Clínicas ${s}`],
  Indústria: [(s) => `${s} Industrial`, (s) => `Aço ${s}`, (s) => `Metal ${s}`],
  Telecomunicações: [(s) => `Tele${s}`, (s) => `${s} Conecta`, (s) => `Fibra ${s}`],
  Logística: [(s) => `${s} Log`, (s) => `Transportes ${s}`, (s) => `Porto ${s}`],
  Agronegócio: [(s) => `Agro${s}`, (s) => `${s} Grãos`, (s) => `Fazendas ${s}`],
  Construção: [(s) => `${s} Obras`, (s) => `Cimento ${s}`, (s) => `Lar ${s}`],
  Varejo: [(s) => `Magazine ${s}`, (s) => `Lojas ${s}`, (s) => `${s} Mall`],
  Mineração: [(s) => `Mina${s}`, (s) => `${s} Minérios`, (s) => `Ferro ${s}`],
  Alimentos: [(s) => `${s} Foods`, (s) => `Sabor ${s}`, (s) => `Padarias ${s}`],
  Mídia: [(s) => `${s} Studios`, (s) => `TV ${s}`, (s) => `${s} Play`],
};
const hashS = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
{
  const used = new Set(CITIES.flatMap((c) => c.companies.map((x) => x.ticker)));
  const letters = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z]/g, '').toUpperCase();
  for (const city of CITIES) {
    const h = hashS(city.id);
    const stem = city.name.split(' ').slice(-1)[0];
    const have = new Set(city.companies.map((x) => x.sector));
    const picks: string[] = [];
    for (let k = 0; picks.length < 5 && k < SECTOR_POOL.length; k++) {
      const sec = SECTOR_POOL[(h + k * 3) % SECTOR_POOL.length];
      if (!have.has(sec) && !picks.includes(sec)) picks.push(sec);
    }
    picks.forEach((sec, i) => {
      const tpl = NAME_TPL[sec][(h >>> (3 + i)) % 3];
      const name = tpl(stem, city.name);
      let base = letters(name).slice(0, 4).padEnd(4, 'X');
      let n = 5 + ((h + i) % 5);
      let ticker = `${base}${n}`;
      while (used.has(ticker)) {
        n = n >= 9 ? 5 : n + 1;
        if (used.has(`${base}${n}`)) base = base.slice(0, 3) + String.fromCharCode(65 + ((h + n) % 26));
        ticker = `${base}${n}`;
      }
      used.add(ticker);
      city.companies.push({ name, ticker, sector: sec });
    });
  }
}

export const CITY_MAP = Object.fromEntries(CITIES.map((c) => [c.id, c])) as Record<string, AtlasCity>;

// ---------- ativos gerados das empresas das cidades ----------
const SECTOR: Record<string, { vol: number; div: number; risk: 'baixo' | 'médio' | 'alto'; blurb: string }> = {
  Financeiro: { vol: 0.015, div: 0.055, risk: 'médio', blurb: 'Lucra com juros e serviços financeiros; costuma pagar dividendos.' },
  Energia: { vol: 0.019, div: 0.06, risk: 'médio', blurb: 'Vive do preço da energia e do petróleo no mundo.' },
  Mineração: { vol: 0.024, div: 0.05, risk: 'alto', blurb: 'Depende do preço dos minérios, que oscila bastante.' },
  Indústria: { vol: 0.018, div: 0.035, risk: 'médio', blurb: 'Fabrica insumos e máquinas; acompanha o ciclo da economia.' },
  Telecomunicações: { vol: 0.012, div: 0.05, risk: 'baixo', blurb: 'Receita recorrente de assinaturas: oscila menos.' },
  Consumo: { vol: 0.016, div: 0.03, risk: 'médio', blurb: 'Vende ao consumidor: depende da renda das famílias.' },
  Varejo: { vol: 0.022, div: 0.02, risk: 'alto', blurb: 'Lojas e vendas online: sensível a juros e tendências.' },
  Agronegócio: { vol: 0.02, div: 0.04, risk: 'médio', blurb: 'Produz e exporta alimentos; ganha com moeda local fraca.' },
  Semicondutores: { vol: 0.03, div: 0.005, risk: 'alto', blurb: 'Chips movem celulares, carros e IA: alto crescimento e alto risco.' },
  Software: { vol: 0.022, div: 0.008, risk: 'médio', blurb: 'Vende programas e serviços na nuvem para empresas do mundo todo.' },
  Eletrônicos: { vol: 0.021, div: 0.012, risk: 'médio', blurb: 'Aparelhos e componentes vendidos globalmente.' },
  Computadores: { vol: 0.02, div: 0.015, risk: 'médio', blurb: 'Computadores e servidores para casas e empresas.' },
  Aeroespacial: { vol: 0.02, div: 0.01, risk: 'médio', blurb: 'Aviões e defesa: contratos longos e poucos concorrentes.' },
  Turismo: { vol: 0.027, div: 0.0, risk: 'alto', blurb: 'Sobe com viagens e desaba em crises.' },
  Aviação: { vol: 0.026, div: 0.0, risk: 'alto', blurb: 'Muito sensível ao petróleo e ao turismo.' },
  Mídia: { vol: 0.022, div: 0.01, risk: 'médio', blurb: 'Filmes, música e streaming: depende de sucessos e assinantes.' },
  Saúde: { vol: 0.014, div: 0.025, risk: 'baixo', blurb: 'Remédios e tratamentos: demanda estável mesmo em crises.' },
  Logística: { vol: 0.016, div: 0.03, risk: 'médio', blurb: 'Leva mercadorias e encomendas pelo mundo.' },
  Construção: { vol: 0.019, div: 0.035, risk: 'médio', blurb: 'Cimento e obras: depende de crédito e crescimento.' },
  Automotivo: { vol: 0.024, div: 0.02, risk: 'alto', blurb: 'Carros e baterias: ciclos de venda e concorrência forte.' },
  Alimentos: { vol: 0.011, div: 0.035, risk: 'baixo', blurb: 'Comida todo mundo compra: oscila pouco.' },
  Games: { vol: 0.03, div: 0.005, risk: 'alto', blurb: 'Vive de lançamentos: um sucesso muda tudo.' },
  'Comércio eletrônico': { vol: 0.028, div: 0.0, risk: 'alto', blurb: 'Vende pela internet: cresce rápido, com margens apertadas.' },
  Petróleo: { vol: 0.022, div: 0.07, risk: 'alto', blurb: 'Preço do barril comanda o resultado.' },
  Bioeconomia: { vol: 0.02, div: 0.01, risk: 'médio', blurb: 'Negócios sustentáveis da floresta.' },
  Conglomerado: { vol: 0.02, div: 0.025, risk: 'médio', blurb: 'Atua em muitos setores ao mesmo tempo.' },
  Espaço: { vol: 0.035, div: 0.0, risk: 'alto', blurb: 'Satélites e foguetes: potencial enorme e risco enorme.' },
};
const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
/** moeda de cada bolsa: a do país onde ela fica */
export const EXCH_CURRENCY: Record<string, Currency | 'BRL'> = {
  BCN: 'USD', BFOL: 'CAD', BSMA: 'MXN', BSOL: 'BRL', BAND: 'CLP', BPRA: 'ARS', BFDX: 'GBP', BFER: 'EUR', BVL: 'EUR',
  BNZ: 'JPY', BXAN: 'CNY', BMOM: 'INR', BCAB: 'ZAR', BSAV: 'NGN', BNIL: 'EGP', BCOR: 'AUD', BVEN: 'NZD', BPAC: 'FJD',
};
const PRICE: Record<Market, [number, number]> = { BR: [9, 80], EUA: [30, 400], EUROPA: [15, 320], ASIA: [1300, 9000] };

function makeAsset(c: AtlasCompany, city: AtlasCity): AssetDef {
  const sp = SECTOR[c.sector] ?? SECTOR.Indústria;
  const h = hash(c.ticker);
  const currency = EXCH_CURRENCY[city.exch] ?? 'USD';
  // preço pensado em R$ (de ~R$ 15 a ~R$ 900) e convertido para a moeda da bolsa
  const [lo, hi] = currency === 'BRL' ? PRICE.BR : [15, 900];
  const brl = lo + ((h % 1000) / 1000) * (hi - lo);
  const base = currency === 'BRL' ? brl : brl / BASE_FX[currency];
  const ex = WORLD_EXCHANGES[city.exch];
  return {
    id: c.ticker,
    ticker: c.ticker,
    name: c.name,
    kind: 'acao',
    market: city.market,
    sector: c.sector,
    currency,
    basePrice: Math.round(base * 100) / 100,
    volatility: sp.vol,
    drift: 0.0003,
    dividendYield: sp.div,
    risk: sp.risk,
    description: `Empresa fictícia de ${c.sector.toLowerCase()} de ${city.name} (${city.country}), listada na ${ex?.name ?? 'bolsa local'}. ${sp.blurb}`,
  };
}

export const WORLD_ASSETS: AssetDef[] = CITIES.flatMap((city) => city.companies.map((c) => makeAsset(c, city)));
/** bolsa onde cada empresa nova é negociada */
export const WORLD_EXCHANGE_OF: Record<string, string> = Object.fromEntries(CITIES.flatMap((city) => city.companies.map((c) => [c.ticker, city.exch])));
/** cidade-sede de cada empresa */
export const CITY_OF_ASSET: Record<string, string> = Object.fromEntries(CITIES.flatMap((city) => [...city.companies.map((c) => c.ticker), ...city.assets].map((a) => [a, city.id])));

/** Ciclo econômico de cada cidade: ora aquece, ora esfria (por isso a melhor oportunidade muda de lugar ao longo dos dias). */
export const cityPulse = (cityId: string | undefined, day: number): number => {
  if (!cityId) return 0;
  const h = hashS(cityId);
  const p1 = (h % 628) / 100;
  const p2 = ((h >>> 5) % 628) / 100;
  return 0.0032 * (0.6 * Math.sin(day / 8 + p1) + 0.4 * Math.sin(day / 21 + p2));
};
