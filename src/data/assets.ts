import type { AssetDef, Currency, FixedIncomeDef } from '../types';
import { WORLD_ASSETS, WORLD_EXCHANGES, WORLD_EXCHANGE_OF } from './worldAtlas';

// Todas as empresas, fundos e índices são FICTÍCIOS, criados para fins educativos.
const BASE_ASSETS: AssetDef[] = [
  // ---------- Brasil: ações ----------
  { id: 'ENRG3', ticker: 'ENRG3', name: 'Petrosolar', kind: 'acao', market: 'BR', sector: 'Energia', currency: 'BRL', basePrice: 34.5, volatility: 0.018, drift: 0.0004, dividendYield: 0.06, risk: 'médio', description: 'Gera e distribui energia limpa em várias cidades. Paga dividendos regulares.' },
  { id: 'BNCO4', ticker: 'BNCO4', name: 'Bradescol', kind: 'acao', market: 'BR', sector: 'Financeiro', currency: 'BRL', basePrice: 27.8, volatility: 0.016, drift: 0.0003, dividendYield: 0.07, risk: 'médio', description: 'Banco de varejo com contas, cartões e empréstimos. Lucra mais quando os juros sobem.' },
  { id: 'VARJ3', ticker: 'VARJ3', name: 'Magazine Lucila', kind: 'acao', market: 'BR', sector: 'Varejo', currency: 'BRL', basePrice: 12.4, volatility: 0.028, drift: 0.0002, dividendYield: 0.02, risk: 'alto', description: 'Rede de lojas de eletrodomésticos. Sensível ao consumo das famílias e aos juros.' },
  { id: 'AGRO3', ticker: 'AGRO3', name: 'SLC Agrisol', kind: 'acao', market: 'BR', sector: 'Agronegócio', currency: 'BRL', basePrice: 45.2, volatility: 0.02, drift: 0.0004, dividendYield: 0.04, risk: 'médio', description: 'Produz e exporta grãos. Ganha com o dólar siliciano alto, pois vende para fora.' },
  { id: 'TECH3', ticker: 'TECH3', name: 'Totvsol', kind: 'acao', market: 'BR', sector: 'Tecnologia', currency: 'BRL', basePrice: 18.9, volatility: 0.032, drift: 0.0006, dividendYield: 0.0, risk: 'alto', description: 'Desenvolve aplicativos e software. Cresce rápido, mas o preço oscila bastante.' },
  { id: 'SAUD3', ticker: 'SAUD3', name: 'Fleurysol', kind: 'acao', market: 'BR', sector: 'Saúde', currency: 'BRL', basePrice: 22.1, volatility: 0.015, drift: 0.0003, dividendYield: 0.03, risk: 'baixo', description: 'Rede de clínicas e laboratórios. Demanda estável mesmo em crises.' },
  { id: 'MINR3', ticker: 'MINR3', name: 'Valeterra', kind: 'acao', market: 'BR', sector: 'Mineração', currency: 'BRL', basePrice: 61.3, volatility: 0.024, drift: 0.0002, dividendYield: 0.09, risk: 'alto', description: 'Extrai minério de ferro e exporta para a Japão. Depende da economia esteparia fictícia.' },
  { id: 'IWIN3', ticker: 'IWIN3', name: 'IW Investimentos', kind: 'acao', market: 'BR', sector: 'Financeiro', currency: 'BRL', basePrice: 31.2, volatility: 0.022, drift: 0.0004, dividendYield: 0.025, risk: 'médio', description: 'A corretora do app que você usa para investir. Ganha com taxas e com o número de clientes: sobe quando mais gente investe e a bolsa está animada.' },
  { id: 'REST3', ticker: 'REST3', name: 'Bob’s Sabor', kind: 'acao', market: 'BR', sector: 'Consumo', currency: 'BRL', basePrice: 22.4, volatility: 0.02, drift: 0.0003, dividendYield: 0.03, risk: 'médio', description: 'Dona do Restaurante da Cidade do Dinheiro. Vende mais quando as pessoas têm dinheiro sobrando para comer fora.' },
  { id: 'MERC3', ticker: 'MERC3', name: 'Carrefoura', kind: 'acao', market: 'BR', sector: 'Varejo', currency: 'BRL', basePrice: 16.8, volatility: 0.013, drift: 0.0003, dividendYield: 0.045, risk: 'baixo', description: 'Dona do Mercado. Vende itens essenciais: costuma oscilar menos, mesmo em crises.' },
  { id: 'MODA3', ticker: 'MODA3', name: 'Lojas Rennera', kind: 'acao', market: 'BR', sector: 'Varejo', currency: 'BRL', basePrice: 12.3, volatility: 0.026, drift: 0.0002, dividendYield: 0.02, risk: 'alto', description: 'Rede de roupas e tênis do Shopping. Depende de tendências e da renda das famílias.' },
  { id: 'BRIQ3', ticker: 'BRIQ3', name: 'Ri Happi', kind: 'acao', market: 'BR', sector: 'Consumo', currency: 'BRL', basePrice: 9.7, volatility: 0.028, drift: 0.0002, dividendYield: 0.015, risk: 'alto', description: 'Loja de brinquedos do Shopping. Vende muito no Dia das Crianças e no fim do ano (receita sazonal).' },
  { id: 'CONE3', ticker: 'CONE3', name: 'Appolo Celulares', kind: 'acao', market: 'BR', sector: 'Tecnologia', currency: 'BRL', basePrice: 27.5, volatility: 0.024, drift: 0.0004, dividendYield: 0.01, risk: 'alto', description: 'Loja de celulares do Shopping. Ganha com lançamentos, mas sofre com o dólar siliciano alto (aparelhos importados).' },
  // ---------- Brasil: ETFs, FIIs, índice ----------
  { id: 'IBOV11', ticker: 'ISOL11', name: 'ETF Índice Brasil', kind: 'etf', market: 'BR', sector: 'Índice', currency: 'BRL', basePrice: 118.0, volatility: 0.011, drift: 0.0003, dividendYield: 0.0, risk: 'médio', description: 'ETF fictício que replica um índice das maiores empresas da B3 — Bolsa do Brasil do jogo. Uma cota = um pedacinho de várias empresas.' },
  { id: 'DIVS11', ticker: 'DIVS11', name: 'ETF Dividendos do Brasil', kind: 'etf', market: 'BR', sector: 'Índice', currency: 'BRL', basePrice: 74.0, volatility: 0.009, drift: 0.0003, dividendYield: 0.05, risk: 'médio', description: 'Reúne empresas fictícias que costumam distribuir dividendos.' },
  { id: 'LOGI11', ticker: 'LOGI11', name: 'FII Galpões Logísticos', kind: 'fii', market: 'BR', sector: 'Imobiliário', currency: 'BRL', basePrice: 98.0, volatility: 0.007, drift: 0.0002, dividendYield: 0.1, risk: 'médio', description: 'Fundo imobiliário fictício dono de galpões alugados para empresas de entrega. Distribui aluguéis mensalmente.' },
  { id: 'SHOP11', ticker: 'SHOP11', name: 'FII Shoppings Centro', kind: 'fii', market: 'BR', sector: 'Imobiliário', currency: 'BRL', basePrice: 86.0, volatility: 0.009, drift: 0.0001, dividendYield: 0.09, risk: 'médio', description: 'Fundo imobiliário fictício com participação em shoppings. Sofre quando o consumo cai.' },
  { id: 'IWBR', ticker: 'IW-SOL', name: 'Índice Invest Brasil', kind: 'indice', market: 'BR', sector: 'Índice', currency: 'BRL', basePrice: 128450, volatility: 0.01, drift: 0.0003, dividendYield: 0, risk: 'médio', description: 'Índice fictício inspirado no Índice Brasil: mede a média das principais ações solarenses do jogo. Não se compra um índice diretamente — compra-se um ETF que o acompanha.' },
  // ---------- RSDRs (negociados no Brasil, em SR$) ----------
  { id: 'NUVM34', ticker: 'NUVM34', name: 'RSDR Selvanet Cloud', kind: 'bdr', market: 'BR', sector: 'Tecnologia', currency: 'BRL', basePrice: 52.0, volatility: 0.022, drift: 0.0005, dividendYield: 0.005, risk: 'alto', description: 'RSDR (recibo negociado no Brasil) que representa ações da Selvanet Cloud, empresa fictícia dos Estados Unidos. Varia com a ação lá fora E com o dólar siliciano.' },
  { id: 'AUTO34', ticker: 'AUTO34', name: 'RSDR Tesler Motors', kind: 'bdr', market: 'BR', sector: 'Automotivo', currency: 'BRL', basePrice: 39.0, volatility: 0.03, drift: 0.0003, dividendYield: 0, risk: 'alto', description: 'RSDR de uma montadora fictícia de carros elétricos dos Estados Unidos.' },
  // ---------- Estados Unidos ----------
  { id: 'CLDM', ticker: 'CLDM', name: 'Selvanet Cloud Inc.', kind: 'acao', market: 'EUA', sector: 'Tecnologia', currency: 'USD', basePrice: 182.0, volatility: 0.02, drift: 0.0005, dividendYield: 0.005, risk: 'alto', description: 'Empresa fictícia de computação em nuvem listada na bolsa de tecnologia dos Estados Unidos.' },
  { id: 'BURG', ticker: 'BURG', name: 'Big Lanche', kind: 'acao', market: 'EUA', sector: 'Consumo', currency: 'USD', basePrice: 96.0, volatility: 0.012, drift: 0.0003, dividendYield: 0.025, risk: 'médio', description: 'Rede multinacional fictícia de lanchonetes presente em 80 países.' },
  { id: 'SP5X', ticker: 'TC500', name: 'ETF 500 Gigantes dos Estados Unidos', kind: 'etf', market: 'EUA', sector: 'Índice', currency: 'USD', basePrice: 510.0, volatility: 0.009, drift: 0.0004, dividendYield: 0.013, risk: 'médio', description: 'ETF fictício inspirado no Índice 500 dos Estados Unidos: 500 grandes empresas techvanianas em uma só cota.' },
  { id: 'NQTX', ticker: 'TCTX', name: 'ETF Tecnologia dos Estados Unidos', kind: 'etf', market: 'EUA', sector: 'Índice', currency: 'USD', basePrice: 440.0, volatility: 0.013, drift: 0.0005, dividendYield: 0.006, risk: 'alto', description: 'ETF fictício inspirado no Índice de Tecnologia dos Estados Unidos, concentrado em tecnologia.' },
  { id: 'IDSP', ticker: 'IW-500', name: 'Índice 500 (Estados Unidos)', kind: 'indice', market: 'EUA', sector: 'Índice', currency: 'USD', basePrice: 5420, volatility: 0.009, drift: 0.0004, dividendYield: 0, risk: 'médio', description: 'Índice fictício inspirado no Índice 500 dos Estados Unidos.' },
  { id: 'IDDJ', ticker: 'IW-30', name: 'Índice 30 Industriais (Estados Unidos)', kind: 'indice', market: 'EUA', sector: 'Índice', currency: 'USD', basePrice: 39800, volatility: 0.008, drift: 0.0003, dividendYield: 0, risk: 'médio', description: 'Índice fictício inspirado no Índice 30 dos Estados Unidos: 30 empresas tradicionais.' },
  { id: 'IDNQ', ticker: 'IW-TEC', name: 'Índice Tecnologia (Estados Unidos)', kind: 'indice', market: 'EUA', sector: 'Índice', currency: 'USD', basePrice: 17100, volatility: 0.012, drift: 0.0005, dividendYield: 0, risk: 'alto', description: 'Índice fictício inspirado no Índice de Tecnologia dos Estados Unidos.' },
  // ---------- França ----------
  { id: 'LUXE', ticker: 'LUXE', name: 'Louis Vuitron', kind: 'acao', market: 'EUROPA', sector: 'Consumo', currency: 'EUR', basePrice: 720.0, volatility: 0.014, drift: 0.0003, dividendYield: 0.018, risk: 'médio', description: 'Grife fictícia valorense de moda e perfumes.' },
  { id: 'GRNE', ticker: 'GRNE', name: 'Orstead Energy', kind: 'acao', market: 'EUROPA', sector: 'Energia', currency: 'EUR', basePrice: 41.0, volatility: 0.017, drift: 0.0003, dividendYield: 0.03, risk: 'médio', description: 'Operadora fictícia de parques eólicos no Mar do Reino Unido.' },
  { id: 'UKBK', ticker: 'FRDB', name: 'Barclaris Bank', kind: 'acao', market: 'EUROPA', sector: 'Financeiro', currency: 'GBP', basePrice: 5.8, volatility: 0.015, drift: 0.0002, dividendYield: 0.05, risk: 'médio', description: 'Banco fictício listado na bolsa de Londres.' },
  { id: 'EU50', ticker: 'VL50', name: 'ETF França 50', kind: 'etf', market: 'EUROPA', sector: 'Índice', currency: 'EUR', basePrice: 49.0, volatility: 0.009, drift: 0.0003, dividendYield: 0.025, risk: 'médio', description: 'ETF fictício com 50 grandes empresas valorenses.' },
  // ---------- Japão ----------
  { id: 'ROBO', ticker: 'ROBO', name: 'Fanuk Robotics', kind: 'acao', market: 'ASIA', sector: 'Tecnologia', currency: 'JPY', basePrice: 4200, volatility: 0.019, drift: 0.0004, dividendYield: 0.01, risk: 'alto', description: 'Fabricante fictícia de robôs industriais listada na bolsa de Tóquio.' },
  { id: 'KAZE', ticker: 'KAZE', name: 'Toyotta Motors', kind: 'acao', market: 'ASIA', sector: 'Automotivo', currency: 'JPY', basePrice: 2800, volatility: 0.014, drift: 0.0002, dividendYield: 0.025, risk: 'médio', description: 'Montadora fictícia zefíria de carros híbridos.' },
  { id: 'ASIA', ticker: 'ZFRX', name: 'ETF Mar do Japão', kind: 'etf', market: 'ASIA', sector: 'Índice', currency: 'JPY', basePrice: 2150, volatility: 0.011, drift: 0.0003, dividendYield: 0.02, risk: 'médio', description: 'ETF fictício com empresas do Japão, Coreia do Sul e Austrália.' },
  { id: 'IDJP', ticker: 'IW-ZF', name: 'Índice Zéfiro 225', kind: 'indice', market: 'ASIA', sector: 'Índice', currency: 'JPY', basePrice: 38900, volatility: 0.011, drift: 0.0003, dividendYield: 0, risk: 'médio', description: 'Índice fictício inspirado no Índice 225 do Japão.' },
];

export const ASSETS: AssetDef[] = [...BASE_ASSETS, ...WORLD_ASSETS.filter((w) => !BASE_ASSETS.some((b) => b.id === w.id))];

export const ASSET_MAP: Record<string, AssetDef> = Object.fromEntries(ASSETS.map((a) => [a.id, a]));

export const KIND_LABEL: Record<string, string> = {
  acao: 'Ação',
  etf: 'ETF',
  fii: 'FII',
  bdr: 'RSDR',
  indice: 'Índice',
};

export const MARKET_LABEL: Record<string, string> = {
  BR: '☀️ Brasil',
  EUA: '💠 Estados Unidos e Américas',
  EUROPA: '🏛️ França, Reino Unido e África',
  ASIA: '🌬️ Japão e Oriente',
};

export const BASE_FX: Record<Currency, number> = { USD: 5.1, EUR: 5.55, GBP: 6.45, JPY: 0.034 };
/** Spread cobrado pela casa de câmbio do jogo (diferença entre compra e venda). */
export const FX_SPREAD = 0.02;

export const FIXED_INCOME: FixedIncomeDef[] = [
  { id: 'poup', name: 'Poupança Bradescol', kind: 'poupanca', issuer: 'Bradescol', rateType: 'pós-fixado', rate: 0.7, rateLabel: '70% da Selic', termDays: 0, liquidity: 'Diária (rende por ciclo)', graceDays: 0, taxFree: true, guarantee: 'Garantia fictícia do jogo (como o FGC)', minAmount: 1, risk: 'baixo' },
  { id: 'tselic', name: 'Tesouro Selic (fictício)', kind: 'selic', issuer: 'Tesouro do Jogo', rateType: 'pós-fixado', rate: 1.0, rateLabel: '100% da Selic', termDays: 365, liquidity: 'Diária (D+1)', graceDays: 0, taxFree: false, guarantee: 'Governo fictício do jogo', minAmount: 100, risk: 'baixo' },
  { id: 'tpre', name: 'Tesouro Prefixado (fictício)', kind: 'prefixado', issuer: 'Tesouro do Jogo', rateType: 'prefixado', rate: 0.118, rateLabel: '11,8% a.a. fixos', termDays: 730, liquidity: 'Diária, a preço de mercado', graceDays: 0, taxFree: false, guarantee: 'Governo fictício do jogo', minAmount: 100, risk: 'médio' },
  { id: 'tipca', name: 'Tesouro IPCA+ (fictício)', kind: 'ipca', issuer: 'Tesouro do Jogo', rateType: 'híbrido', rate: 0.062, rateLabel: 'Inflação + 6,2% a.a.', termDays: 1460, liquidity: 'Diária, a preço de mercado', graceDays: 0, taxFree: false, guarantee: 'Governo fictício do jogo', minAmount: 100, risk: 'médio' },
  { id: 'cdb', name: 'CDB Bradescol', kind: 'cdb', issuer: 'Bradescol', rateType: 'pós-fixado', rate: 1.1, rateLabel: '110% do CDI', termDays: 365, liquidity: 'No vencimento', graceDays: 30, taxFree: false, guarantee: 'Garantia fictícia do jogo (como o FGC)', minAmount: 500, risk: 'baixo' },
  { id: 'lci', name: 'LCI Casa Própria', kind: 'lci', issuer: 'Banco Moradia', rateType: 'pós-fixado', rate: 0.92, rateLabel: '92% do CDI (isento de IR)', termDays: 365, liquidity: 'Após carência de 90 dias', graceDays: 90, taxFree: true, guarantee: 'Garantia fictícia do jogo (como o FGC)', minAmount: 1000, risk: 'baixo' },
  { id: 'lca', name: 'LCA Campo Forte', kind: 'lca', issuer: 'Banco Rural', rateType: 'pós-fixado', rate: 0.9, rateLabel: '90% do CDI (isento de IR)', termDays: 365, liquidity: 'Após carência de 90 dias', graceDays: 90, taxFree: true, guarantee: 'Garantia fictícia do jogo (como o FGC)', minAmount: 1000, risk: 'baixo' },
  { id: 'tbond', name: 'Título do Tesouro dos Estados Unidos (fictício)', kind: 'tbond', issuer: 'Tesouro Estados Unidos (fictício)', rateType: 'prefixado', rate: 0.045, rateLabel: '4,5% a.a. em dólar siliciano', termDays: 730, liquidity: 'Diária', graceDays: 0, taxFree: false, guarantee: 'Governo fictício dos Estados Unidos', minAmount: 100, risk: 'baixo', currency: 'USD' },
];

export const FI_MAP: Record<string, FixedIncomeDef> = Object.fromEntries(FIXED_INCOME.map((f) => [f.id, f]));

/** Produtos da Cidade do Dinheiro (mercado, loja, restaurante). */
export interface ShopItem {
  id: string;
  name: string;
  icon: string;
  store: 'mercado' | 'shopping' | 'restaurante';
  prices: { store: string; price: number }[];
  essential: boolean;
}

export const SHOP_ITEMS: ShopItem[] = [
  { id: 'arroz', name: 'Arroz 5kg', icon: '🍚', store: 'mercado', essential: true, prices: [{ store: 'Mercado Bom Preço', price: 27.9 }, { store: 'SuperCidade', price: 31.5 }, { store: 'Atacadão do Bairro', price: 24.9 }] },
  { id: 'feijao', name: 'Feijão 1kg', icon: '🫘', store: 'mercado', essential: true, prices: [{ store: 'Mercado Bom Preço', price: 8.49 }, { store: 'SuperCidade', price: 9.9 }, { store: 'Atacadão do Bairro', price: 7.99 }] },
  { id: 'frutas', name: 'Cesta de frutas', icon: '🍎', store: 'mercado', essential: true, prices: [{ store: 'Feira Livre', price: 18.0 }, { store: 'SuperCidade', price: 25.0 }, { store: 'Mercado Bom Preço', price: 21.5 }] },
  { id: 'leite', name: 'Leite 1L (x6)', icon: '🥛', store: 'mercado', essential: true, prices: [{ store: 'Mercado Bom Preço', price: 29.4 }, { store: 'SuperCidade', price: 32.0 }, { store: 'Atacadão do Bairro', price: 26.7 }] },
  { id: 'refri', name: 'Refrigerante 2L', icon: '🥤', store: 'mercado', essential: false, prices: [{ store: 'Mercado Bom Preço', price: 9.5 }, { store: 'SuperCidade', price: 11.0 }, { store: 'Lojinha 24h', price: 14.0 }] },
  { id: 'tenis', name: 'Tênis de marca', icon: '👟', store: 'shopping', essential: false, prices: [{ store: 'Loja Esporte+', price: 499.0 }, { store: 'Outlet Centro', price: 379.0 }] },
  { id: 'material', name: 'Material escolar', icon: '📚', store: 'shopping', essential: true, prices: [{ store: 'Papelaria Letra', price: 120.0 }, { store: 'Shopping Megastore', price: 165.0 }] },
  { id: 'fone', name: 'Fone sem fio', icon: '🎧', store: 'shopping', essential: false, prices: [{ store: 'Shopping Megastore', price: 289.0 }, { store: 'Loja Online IW', price: 239.0 }] },
  { id: 'remedio', name: 'Remédio da farmácia', icon: '💊', store: 'shopping', essential: true, prices: [{ store: 'Farmácia Saúde', price: 34.0 }, { store: 'Drogaria Central', price: 28.5 }] },
  { id: 'jogo', name: 'Jogo de videogame', icon: '🎮', store: 'shopping', essential: false, prices: [{ store: 'Game Store', price: 249.0 }, { store: 'Loja Online IW', price: 199.0 }] },
  { id: 'almoco', name: 'Prato feito', icon: '🍛', store: 'restaurante', essential: true, prices: [{ store: 'Restaurante da Vila', price: 22.0 }, { store: 'Bistrô Shopping', price: 48.0 }] },
  { id: 'lanche', name: 'Lanche + milk-shake', icon: '🍔', store: 'restaurante', essential: false, prices: [{ store: 'Big Lanche', price: 42.0 }, { store: 'Lanchonete Esquina', price: 29.0 }] },
];

/** Bolsas fictícias do Planeta Lume (funcionam como as grandes bolsas do mundo real, sem relação com elas). */
const CORE_EXCHANGES: Record<string, { code: string; name: string; kind: string; country: string; desc: string }> = {
  BTT: { code: 'BTT', name: 'Bolsa de Tecnologia dos Estados Unidos', kind: 'Bolsa eletrônica de empresas de tecnologia e crescimento', country: 'Estados Unidos', desc: 'Negociação 100% eletrônica, com vários formadores de mercado. Concentra empresas jovens e de tecnologia: sobe e desce com mais força.' },
  BCN: { code: 'BCN', name: 'NYSE — Bolsa de Nova York', kind: 'Bolsa tradicional de grandes empresas', country: 'Estados Unidos', desc: 'Pregão com um especialista por ativo. Concentra grandes empresas consolidadas, em geral com dividendos e menos oscilação.' },
  BVL: { code: 'BVL', name: 'Euronext Paris', kind: 'Bolsa de empresas da França e Reino Unido', country: 'França', desc: 'Negocia em Euro Valoriano e Libra Boreal. Forte em luxo, energia e bancos.' },
  BNZ: { code: 'BNZ', name: 'JPX — Bolsa de Tóquio', kind: 'Bolsa de empresas do Japão', country: 'Japão', desc: 'Negocia em Iene Zefírio. Forte em robótica e indústria; abre quando a dos Estados Unidos já fechou.' },
};
const CORE_EXCHANGE_OF: Record<string, string> = {
  CLDM: 'BTT', NQTX: 'BTT', IDNQ: 'BTT', BURG: 'BCN', SP5X: 'BCN', IDSP: 'BCN', IDDJ: 'BCN',
  LUXE: 'BVL', UKBK: 'BFDX', EU50: 'BVL', ROBO: 'BNZ', KAZE: 'BNZ', ASIA: 'BNZ', IDJP: 'BNZ',
};

export const EXCHANGES: Record<string, { code: string; name: string; kind: string; country: string; desc: string }> = { ...CORE_EXCHANGES, ...WORLD_EXCHANGES };
export const EXCHANGE_OF: Record<string, string> = { ...WORLD_EXCHANGE_OF, ...CORE_EXCHANGE_OF };
