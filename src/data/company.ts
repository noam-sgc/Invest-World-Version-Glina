import type { Company, CotaListing, Currency, Product, Segment } from '../types';
import { CITIES, EXCH_CURRENCY } from './worldAtlas';
import { BASE_FX } from './fx';

export interface SegmentDef {
  id: Segment;
  label: string;
  icon: string;
  product: string;
  unitCost: number;
  refPrice: number;
  baseDemand: number;
  rent: number;
  audience: string;
}

export const SEGMENTS: SegmentDef[] = [
  { id: 'alimentacao', label: 'Alimentação', icon: '🍔', product: 'Lanche artesanal', unitCost: 6, refPrice: 15, baseDemand: 34, rent: 70, audience: 'Estudantes e trabalhadores na hora do almoço' },
  { id: 'tecnologia', label: 'Tecnologia', icon: '💻', product: 'Assinatura de app', unitCost: 3, refPrice: 22, baseDemand: 16, rent: 90, audience: 'Pessoas que usam celular para organizar a rotina' },
  { id: 'moda', label: 'Moda', icon: '👕', product: 'Camiseta estampada', unitCost: 18, refPrice: 45, baseDemand: 12, rent: 80, audience: 'Jovens que gostam de estilo próprio' },
  { id: 'servicos', label: 'Serviços', icon: '🧰', product: 'Aula de reforço', unitCost: 8, refPrice: 35, baseDemand: 11, rent: 45, audience: 'Famílias com estudantes' },
  { id: 'games', label: 'Games', icon: '🎮', product: 'Jogo indie', unitCost: 4, refPrice: 28, baseDemand: 18, rent: 85, audience: 'Gamers de todas as idades' },
  { id: 'outro', label: 'Outro (você inventa)', icon: '✨', product: 'Meu produto', unitCost: 8, refPrice: 25, baseDemand: 16, rent: 60, audience: 'Quem você quiser atender: defina o produto ou serviço' },
  { id: 'sustentavel', label: 'Sustentável', icon: '♻️', product: 'Garrafa reutilizável', unitCost: 9, refPrice: 28, baseDemand: 16, rent: 60, audience: 'Pessoas preocupadas com o meio ambiente' },
];

/** Produtos que cada segmento pode vender (custo de fornecedor e preço de referência). */
export const PRODUCTS: Record<string, { name: string; unitCost: number; refPrice: number; demand: number }[]> = {
  alimentacao: [
    { name: 'Lanche artesanal', unitCost: 6, refPrice: 15, demand: 1 },
    { name: 'Açaí na tigela', unitCost: 5, refPrice: 14, demand: 1.1 },
    { name: 'Marmita fitness', unitCost: 9, refPrice: 22, demand: 0.85 },
    { name: 'Bolo de pote', unitCost: 3, refPrice: 9, demand: 1.15 },
  ],
  tecnologia: [
    { name: 'Assinatura de app', unitCost: 3, refPrice: 22, demand: 1 },
    { name: 'Capinha de celular', unitCost: 7, refPrice: 25, demand: 1.1 },
    { name: 'Conserto de celular', unitCost: 20, refPrice: 70, demand: 0.6 },
    { name: 'Curso on-line', unitCost: 2, refPrice: 40, demand: 0.7 },
  ],
  moda: [
    { name: 'Camiseta estampada', unitCost: 18, refPrice: 45, demand: 1 },
    { name: 'Boné', unitCost: 12, refPrice: 35, demand: 1.05 },
    { name: 'Tênis customizado', unitCost: 60, refPrice: 150, demand: 0.55 },
    { name: 'Bolsa de tecido', unitCost: 10, refPrice: 30, demand: 0.95 },
  ],
  servicos: [
    { name: 'Aula de reforço', unitCost: 8, refPrice: 35, demand: 1 },
    { name: 'Passeio com cachorros', unitCost: 4, refPrice: 25, demand: 1.1 },
    { name: 'Lavagem de carro', unitCost: 10, refPrice: 40, demand: 0.9 },
    { name: 'Design de convites', unitCost: 5, refPrice: 45, demand: 0.7 },
  ],
  games: [
    { name: 'Jogo indie', unitCost: 4, refPrice: 28, demand: 1 },
    { name: 'Itens para jogos', unitCost: 1, refPrice: 8, demand: 1.4 },
    { name: 'Campeonato com inscrição', unitCost: 6, refPrice: 20, demand: 0.9 },
    { name: 'Console retrô', unitCost: 90, refPrice: 220, demand: 0.4 },
  ],
  outro: [],
  sustentavel: [
    { name: 'Garrafa reutilizável', unitCost: 9, refPrice: 28, demand: 1 },
    { name: 'Sabonete natural', unitCost: 3, refPrice: 12, demand: 1.15 },
    { name: 'Horta em vaso', unitCost: 8, refPrice: 30, demand: 0.85 },
    { name: 'Roupa de brechó', unitCost: 6, refPrice: 25, demand: 0.95 },
  ],
};

export interface CustomProduct {
  name: string;
  unitCost: number;
  refPrice: number;
}

/** Produto/serviço inventado: a procura cai se a margem pedida for irreal. */
export function customProductDef(cp: CustomProduct) {
  const unitCost = Math.max(0.1, cp.unitCost);
  const refPrice = Math.max(unitCost * 1.05, cp.refPrice);
  const ratio = refPrice / unitCost;
  const demand = Math.max(0.35, Math.min(1.1, 1.25 - 0.08 * (ratio - 2)));
  return { name: cp.name.trim(), unitCost, refPrice, demand };
}

/** Como o produto é obtido. */
export const PRODUCTION = {
  fornecedor: { label: 'Comprar de um fornecedor', icon: '🚚', costMult: 1, setup: 0, dailyFixed: 0, desc: 'Sem investimento inicial: você paga o custo do fornecedor por unidade.' },
  propria: { label: 'Fabricação própria', icon: '🏭', costMult: 0.55, setup: 1500, dailyFixed: 25, desc: 'Investe em equipamentos e paga custos fixos todo dia, mas cada unidade sai bem mais barata.' },
} as const;
export type ProductionMode = keyof typeof PRODUCTION;

/** Fábrica própria: produz aos poucos (capacidade por dia) e pode ser ampliada. */
export const FACTORY = { capacity: 20, expandBy: 20, expandCost: 1200, maxProducts: 6 };

/** Lista de produtos da empresa (saves antigos tinham só um). */
export function productsOf(c: Company): Product[] {
  if (c.products?.length) return c.products;
  return [{ ...c.product, id: c.product.id ?? 'p1' }];
}

/** Atualiza a lista de produtos mantendo `product` como espelho do primeiro. */
export function withProducts(c: Company, products: Product[]): Company {
  return { ...c, products, product: products[0] };
}

export const SEGMENT_MAP = Object.fromEntries(SEGMENTS.map((s) => [s.id, s])) as Record<Segment, SegmentDef>;

export const LOCATIONS = [
  { id: 'bairro', name: 'Rua do Bairro', icon: '🏘️', rentMult: 0.7, demandMult: 0.85, cost: 500, buyPrice: 7000, desc: 'Aluguel barato, menos movimento.' },
  { id: 'centro', name: 'Avenida Central', icon: '🏙️', rentMult: 1.0, demandMult: 1.15, cost: 1000, buyPrice: 14000, desc: 'Equilíbrio entre custo e movimento.' },
  { id: 'shopping', name: 'Shopping Invest', icon: '🏬', rentMult: 1.7, demandMult: 1.6, cost: 2000, buyPrice: 26000, desc: 'Muito movimento, aluguel alto.' },
];

/** Ponto próprio não paga aluguel, mas tem IPTU e manutenção (fração do aluguel). */
export const OWN_POINT_UPKEEP = 0.15;
export type PointMode = 'aluguel' | 'proprio' | 'terreno';

export const UPGRADES = [
  { id: 'vitrine', name: 'Vitrine nova', icon: '🪟', cost: 600, demand: 0.15, costCut: 0, desc: '+15% clientes' },
  { id: 'marketing', name: 'Campanha nas redes', icon: '📣', cost: 1000, demand: 0.25, costCut: 0, desc: '+25% clientes' },
  { id: 'eficiencia', name: 'Fornecedor melhor', icon: '🤝', cost: 900, demand: 0, costCut: 0.15, desc: '−15% custo por unidade' },
  { id: 'delivery', name: 'Delivery', icon: '🛵', cost: 1500, demand: 0.3, costCut: 0, desc: '+30% clientes' },
  { id: 'app', name: 'App próprio', icon: '📱', cost: 2500, demand: 0.4, costCut: 0, desc: '+40% clientes' },
];

/** Mercado de Cotas Internacional: empresas fictícias de outros países, com cotas em moeda estrangeira. */
export const INTL_COTA_COMPANIES: CotaListing[] = [
  { id: 'i-nimbus', name: 'Nimbus Cloud Labs', segment: 'Tecnologia (Estados Unidos)', ownerName: 'Maya Chen (NPC)', totalCotas: 200, ownerCotas: 120, available: 80, price: 24, currency: 'USD', history: [24], shareholders: [{ id: 'owner', name: 'Maya Chen (NPC)', qty: 120 }], description: 'Startup de nuvem de Nova York. Cotas em Dólar americano: o resultado depende da empresa E do câmbio.', valuation: 4800, lastProfit: 20, npc: true },
  { id: 'i-vinhedo', name: 'Vinhedos do Vale Real', segment: 'Alimentos (França)', ownerName: 'Luc Armand (NPC)', totalCotas: 150, ownerCotas: 90, available: 60, price: 18, currency: 'EUR', history: [18], shareholders: [{ id: 'owner', name: 'Luc Armand (NPC)', qty: 90 }], description: 'Vinícola familiar da França, cotas em Euro. Receita estável, mas sofre com clima e câmbio.', valuation: 2700, lastProfit: 14, npc: true },
  { id: 'i-fiorde', name: 'Fiorde Energia Verde', segment: 'Energia (Reino Unido)', ownerName: 'Ingrid Sol (NPC)', totalCotas: 300, ownerCotas: 180, available: 120, price: 9, currency: 'GBP', history: [9], shareholders: [{ id: 'owner', name: 'Ingrid Sol (NPC)', qty: 180 }], description: 'Parques de energia limpa do Reino Unido, cotas em Libra esterlina. Crescimento lento e constante.', valuation: 2700, lastProfit: 9, npc: true },
  { id: 'i-lotus', name: 'Lótus Robótica', segment: 'Tecnologia (Japão)', ownerName: 'Haru Ito (NPC)', totalCotas: 100, ownerCotas: 60, available: 40, price: 1800, currency: 'JPY', history: [1800], shareholders: [{ id: 'owner', name: 'Haru Ito (NPC)', qty: 60 }], description: 'Robôs do Japão, cotas em Iene (números grandes: a moeda vale pouco por unidade).', valuation: 180000, lastProfit: 11, npc: true },
];

// ---------- Mercado de Cotas de cada cidade: startups e pequenos negócios locais, com cotas na moeda da bolsa ----------
const CITY_SEG: { seg: string; label: string; name: (s: string) => string; desc: string }[] = [
  { seg: 'Tecnologia', label: 'Tecnologia', name: (s) => `${s} Labs`, desc: 'Startup de software local.' },
  { seg: 'Alimentos', label: 'Alimentos', name: (s) => `Padaria ${s}`, desc: 'Padaria e cafeteria da cidade, com várias filiais pequenas.' },
  { seg: 'Moda', label: 'Moda', name: (s) => `Atelier ${s}`, desc: 'Marca local de roupas feitas por costureiros da região.' },
  { seg: 'Sustentável', label: 'Sustentável', name: (s) => `Eco ${s}`, desc: 'Negócio de reciclagem e energia limpa em pequena escala.' },
  { seg: 'Games', label: 'Games', name: (s) => `${s} Games`, desc: 'Estúdio independente de jogos.' },
  { seg: 'Serviços', label: 'Serviços', name: (s) => `${s} Serviços`, desc: 'Prestadora de serviços para famílias e empresas.' },
];
const NPC_OWNERS = ['Ana', 'Bruno', 'Carla', 'Davi', 'Elis', 'Fabio', 'Gina', 'Hugo', 'Iris', 'Joel', 'Lia', 'Mateus', 'Nina', 'Otto', 'Pia', 'Rui', 'Sara', 'Tito'];
const CITY_PRICE: Record<string, [number, number]> = { BR: [4, 30] };
const hs = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 5);
/** Duas empresas do Mercado de Cotas em cada cidade (quatro nas cidades-base). */
export const CITY_COTA_COMPANIES: CotaListing[] = CITIES.flatMap((city) => {
  const stem = city.name.split(' ').slice(-1)[0];
  const h = hs(city.id);
  const n = city.hub ? 3 : 2;
  return Array.from({ length: n }, (_, i) => {
    const seg = CITY_SEG[(h + i * 2) % CITY_SEG.length];
    const ec = EXCH_CURRENCY[city.exch];
    const cur: Currency | undefined = ec && ec !== 'BRL' ? ec : undefined;
    const [lo, hi] = CITY_PRICE.BR; // pensado em R$ e convertido para a moeda da bolsa da cidade
    const brl = (lo + (((h >>> (i * 3)) % 100) / 100) * (hi - lo)) * 1.5;
    const raw = cur ? brl / BASE_FX[cur] : brl;
    const price = raw >= 100 ? Math.round(raw) : Math.round(raw * 100) / 100;
    const total = 100 + ((h >>> (i + 2)) % 4) * 50;
    const owner = Math.round(total * 0.6);
    const owner_name = `${NPC_OWNERS[(h + i * 5) % NPC_OWNERS.length]} (NPC)`;
    return {
      id: `c-${city.id}-${i + 1}`,
      name: seg.name(stem),
      segment: `${seg.label} (${city.name})`,
      ownerName: owner_name,
      totalCotas: total,
      ownerCotas: owner,
      available: total - owner,
      price,
      ...(cur ? { currency: cur } : {}),
      history: [price],
      shareholders: [{ id: 'owner', name: owner_name, qty: owner }],
      description: `${seg.desc} Nasceu em ${city.name} (${city.country}) e negocia cotas no Mercado de Cotas da cidade.`,
      valuation: Math.round(total * price),
      lastProfit: Math.round(total * price * 0.01),
      npc: true,
      cityId: city.id,
    } as CotaListing;
  });
});

/** Empresas fictícias do Mercado de Cotas controladas pelo jogo. */
export const NPC_COTA_COMPANIES: CotaListing[] = [
  { id: 'mundotech', name: 'Mundo Tech', segment: 'Tecnologia', ownerName: 'Ana Souza (NPC)', totalCotas: 100, ownerCotas: 60, available: 40, price: 10, history: [10], shareholders: [{ id: 'owner', name: 'Ana Souza (NPC)', qty: 60 }], description: 'Startup fictícia que cria aplicativos para pequenos comércios. Exemplo clássico: 100 cotas, dona mantém 60 e oferece 40.', valuation: 1000, lastProfit: 12, npc: true },
  { id: 'paodemel', name: 'Padaria Pão de Mel', segment: 'Alimentação', ownerName: 'Seu Jorge (NPC)', totalCotas: 200, ownerCotas: 140, available: 60, price: 15, history: [15], shareholders: [{ id: 'owner', name: 'Seu Jorge (NPC)', qty: 140 }], description: 'Padaria de bairro com clientela fiel. Cresce devagar e é menos volátil.', valuation: 3000, lastProfit: 25, npc: true },
  { id: 'ecobike', name: 'EcoBike Entregas', segment: 'Sustentável', ownerName: 'Bia Lima (NPC)', totalCotas: 500, ownerCotas: 300, available: 200, price: 4, history: [4], shareholders: [{ id: 'owner', name: 'Bia Lima (NPC)', qty: 300 }], description: 'Entregas de bicicleta. Cresce rápido, mas ainda dá prejuízo em alguns meses.', valuation: 2000, lastProfit: -5, npc: true },
  { id: 'pixelgames', name: 'Pixel Games Studio', segment: 'Games', ownerName: 'Leo Tanaka (NPC)', totalCotas: 100, ownerCotas: 50, available: 50, price: 25, history: [25], shareholders: [{ id: 'owner', name: 'Leo Tanaka (NPC)', qty: 50 }], description: 'Estúdio de jogos independentes. Resultado depende de lançamentos: muito arriscado.', valuation: 2500, lastProfit: 0, npc: true },
];
