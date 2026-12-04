// Tipos centrais do Invest World. Todos os valores são fictícios.

export type Currency = 'USD' | 'EUR' | 'GBP' | 'JPY' | 'CAD' | 'MXN' | 'CLP' | 'ARS' | 'CNY' | 'INR' | 'ZAR' | 'NGN' | 'EGP' | 'AUD' | 'NZD' | 'FJD' | 'BRX';
/** BRX = o Real do Brasil comprado como moeda estrangeira (quando você está fora do Brasil). 'BRL' fica reservado para o saldo comum. */

export type HairStyle = 'curto' | 'cacheado' | 'longo' | 'trancas' | 'raspado' | 'coque';
export type Accessory = 'nenhum' | 'oculos' | 'bone' | 'fone' | 'coroa' | 'laco';

export interface AvatarConfig {
  skin: string;
  hairStyle: HairStyle;
  hairColor: string;
  shirt: string;
  pants: string;
  shoes: string;
  accessory: Accessory;
  /** Personagem ilustrado escolhido (arte 2D usada nas telas). */
  preset?: CharacterPreset;
  /** Cor dos óculos na ilustração ('' = original). */
  glassesColor?: string;
  /** Personagem montado peça por peça (tem prioridade sobre a ilustração). */
  look?: import('./art/look').Look;
  /** Foto enviada pela pessoa (tem prioridade sobre os personagens). */
  photo?: PhotoAvatar;
}

/** Avatar feito a partir da foto da própria pessoa: só a foto (retrato redondo, sem corpo desenhado) ou a foto de corpo inteiro (recortada do fundo). */
export interface PhotoAvatar {
  /** foto reduzida (JPEG em base64) */
  src: string;
  /** miniatura leve enviada aos amigos no multiplayer */
  thumb: string;
  zoom: number;
  ox: number;
  oy: number;
  filter: 'original' | 'desenho' | 'pop' | 'vintage' | 'pb' | 'quente' | 'frio';
  /** 'rosto' (padrão): só a foto, em retrato redondo; 'corpo': a foto de corpo inteiro vira o boneco */
  kind?: 'rosto' | 'corpo';
  /** giro fino em graus (rosto) */
  rot?: number;
  /** giro em passos de 90° (corpo: fotos deitadas) */
  turn?: number;
  /** brilho e contraste (-0,5 a 0,5) */
  light?: number;
  contrast?: number;
  /** corpo inteiro: tirar o fundo automaticamente e a força do recorte (10 a 90) */
  bgRemove?: boolean;
  bgTol?: number;
  frame: string;
  shirt: string;
  pants: string;
  shoes: string;
  accessory: 'nenhum' | 'oculos' | 'sol' | 'bone' | 'coroa' | 'fone' | 'festa' | 'laco';
}

export type CharacterPreset = 'cacheada' | 'trancas' | 'cacheado' | 'cruzado' | 'andando' | 'lina' | 'menino';

export interface Profile {
  name: string;
  avatar: AvatarConfig;
}

export type TxCategory =
  | 'compra'
  | 'receita'
  | 'investimento'
  | 'resgate'
  | 'cambio'
  | 'empresa'
  | 'cotas'
  | 'meta'
  | 'premio';

export interface Transaction {
  id: string;
  day: number;
  description: string;
  amount: number; // positivo = entrada, negativo = saída (em R$)
  category: TxCategory;
}

export type AssetKind = 'acao' | 'etf' | 'fii' | 'bdr' | 'indice';
export type Market = 'BR' | 'EUA' | 'EUROPA' | 'ASIA';

export interface AssetDef {
  id: string;
  ticker: string;
  name: string;
  kind: AssetKind;
  market: Market;
  sector: string;
  currency: 'BRL' | Currency;
  basePrice: number;
  volatility: number; // desvio diário aproximado (0.02 = 2%)
  drift: number; // tendência diária
  dividendYield: number; // ao ano
  description: string;
  risk: 'baixo' | 'médio' | 'alto';
}

export interface Position {
  qty: number;
  avgPrice: number; // em R$
}

export type FixedIncomeKind = 'selic' | 'prefixado' | 'ipca' | 'cdb' | 'lci' | 'lca' | 'poupanca' | 'tbond';

export interface FixedIncomeDef {
  id: string;
  name: string;
  kind: FixedIncomeKind;
  issuer: string;
  rateType: 'pós-fixado' | 'prefixado' | 'híbrido';
  /** taxa anual descritiva; para pós-fixados é multiplicador da Selic */
  rate: number;
  rateLabel: string;
  termDays: number;
  liquidity: string;
  graceDays: number; // carência para resgate
  taxFree: boolean;
  guarantee: string;
  minAmount: number;
  risk: 'baixo' | 'médio' | 'alto';
  currency?: Currency;
}

export interface FixedIncomeHolding {
  id: string;
  defId: string;
  principal: number;
  value: number;
  startDay: number;
}

export interface CotaHolding {
  companyId: string;
  companyName: string;
  ownerName: string;
  qty: number;
  avgPrice: number;
  remote: boolean; // empresa de outro jogador (P2P)
  ownerPeerId?: string;
  currency?: Currency;
}

export interface Shareholder {
  id: string; // peerId ou 'npc-x' ou 'owner'
  name: string;
  qty: number;
}

export interface CotaListing {
  id: string;
  name: string;
  segment: string;
  ownerName: string;
  ownerPeerId?: string;
  totalCotas: number;
  ownerCotas: number;
  available: number;
  price: number;
  history: number[];
  shareholders: Shareholder[];
  description: string;
  valuation: number;
  lastProfit: number;
  npc: boolean;
  troubled?: boolean;
  /** mercado de cotas internacional: preço em moeda estrangeira (fictícia) */
  currency?: Currency;
  /** cidade do atlas onde a empresa nasceu (Mercado de Cotas da cidade) */
  cityId?: string;
}

export type Segment = 'alimentacao' | 'tecnologia' | 'moda' | 'servicos' | 'games' | 'sustentavel' | 'outro';

export interface Product {
  /** identificador do produto dentro da empresa */
  id?: string;
  name: string;
  unitCost: number;
  price: number;
  stock: number;
  /** preço de referência do mercado (produtos criados pelo jogador) */
  refPrice?: number;
  /** produto/serviço inventado pelo jogador */
  custom?: boolean;
  /** como o produto é obtido: fornecedor ou fabricação própria */
  production?: 'fornecedor' | 'propria';
  /** multiplicador de procura do produto escolhido */
  demand?: number;
  /** fabricação própria: unidades em produção (matéria-prima já paga) */
  queue?: number;
  /** fabricação própria: unidades que a fábrica produz por dia */
  capacity?: number;
  /** vendas do último dia (para mostrar no app) */
  lastSales?: number;
}

export interface CompanyDay {
  day: number;
  sales: number;
  revenue: number;
  costs: number;
  profit: number;
}

export interface Company {
  id: string;
  name: string;
  segment: Segment;
  location: string;
  color: string;
  /** produto principal (espelho de products[0], mantido por compatibilidade) */
  product: Product;
  /** todos os produtos que a empresa vende, cada um gerenciado separadamente */
  products?: Product[];
  cash: number;
  upgrades: string[];
  history: CompanyDay[];
  createdDay: number;
  decisions: { day: number; text: string }[];
  // cotas tokenizadas
  cotasEnabled: boolean;
  totalCotas: number;
  ownerCotas: number;
  offered: number; // disponibilizadas no mercado (ainda não vendidas)
  cotaPrice: number;
  cotaHistory: number[];
  shareholders: Shareholder[];
  /** capital aberto na Bolsa (empresa dividida em ações) */
  ipo?: CompanyIpo;
  /** país onde a empresa foi aberta */
  bornIn?: string;
  /** ponto comercial: alugado (padrão) ou próprio (comprado ou construído num terreno seu) */
  point?: { mode: 'aluguel' | 'proprio'; value: number; lotId?: string };
}

export interface CompanyIpo {
  ticker: string;
  totalShares: number;
  ownerShares: number;
  price: number;
  history: number[];
  listedDay: number;
  /** moeda em que as ações são cotadas (padrão: moeda interna R$); preço, histórico e valores ficam nessa moeda */
  currency?: Currency;
  raised: number; // valor arrecadado na oferta
  feesPaid: number; // taxas pagas à Bolsa e ao coordenador
}

export interface Goal {
  id: string;
  name: string;
  target: number;
  saved: number;
  createdDay: number;
  icon: string;
}

export interface NewsEffect {
  sectors?: Record<string, number>; // impulso no preço (ex.: 0.05 = +5%)
  markets?: Partial<Record<Market, number>>;
  fx?: Partial<Record<Currency, number>>;
  selic?: number; // variação em p.p.
  inflation?: number; // variação em p.p.
  demand?: number; // multiplicador de demanda das empresas (ex.: -0.15)
  cotaCompanies?: Record<string, number>;
}

export interface NewsItem {
  id: string;
  day: number;
  title: string;
  body: string;
  sectors: string[];
  effect: NewsEffect;
  tone: 'positivo' | 'negativo' | 'neutro';
  lesson?: string;
}

export interface Block {
  index: number;
  timestamp: number;
  day: number;
  data: string;
  prevHash: string;
  hash: string;
}

export interface QuizResult {
  correct: number;
  total: number;
}

export interface TestResult {
  answers: number[];
  correct: number;
  total: number;
  day: number;
  /** questões respondidas (id, assunto e se acertou) — testes sorteados do banco */
  items?: { id: string; concept: string; ok: boolean }[];
}

export interface ChatMessage {
  id: string;
  from: 'user' | 'lume';
  text: string;
  ts: number;
}

export type JourneyMode = 'compacta' | 'completa';
/** Modalidade: investir só no país (moeda local) ou também no exterior (várias moedas). */
export type Track = 'nacional' | 'internacional';

export type EnvId =
  | 'cidade'
  | 'banco'
  | 'financeiro'
  | 'empresarial'
  | 'digital'
  | 'cambio'
  | 'global'
  | 'conectada'
  | 'biblioteca';

/** Lugares onde dá para entrar: os ambientes + os prédios do bairro Cidade do Dinheiro. */
export type PlaceId = Exclude<EnvId, 'cidade'> | 'mercado' | 'shopping' | 'restaurante' | 'casa' | 'escape1' | 'escape2' | 'escape3' | 'escape4' | 'portal1' | 'portal2' | 'cotasmkt';

export type AppId =
  | 'carteira'
  | 'banco'
  | 'bolsa'
  | 'tesouro'
  | 'cambio'
  | 'empresa'
  | 'cotas'
  | 'bolsaint'
  | 'cotasint'
  | 'passaporte'
  | 'lugares'
  | 'noticias'
  | 'metas'
  | 'jornada'
  | 'biblioteca'
  | 'conta';
