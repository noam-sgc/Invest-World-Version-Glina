/**
 * Países fictícios do Invest World. Cada um tem uma cidade com visual próprio,
 * perfil de investidores, capital (economia) e oportunidades de investimento — tudo fictício.
 */
import type { ArchStyle } from '../world/styles';
import type { Currency } from '../types';

export type CountryId = 'solara' | 'techvania' | 'valorum' | 'montesul' | 'coral' | 'nippora' | 'aurora' | 'dunaria' | 'verdejo' | 'portomar' | 'estepia' | 'lunaria';

export interface CityTheme {
  skyTop: string;
  skyBottom: string;
  fog: string;
  ground: string;
  sun: string;
  sunIntensity: number;
  hemi: number;
  exposure: number;
  night: boolean;
  towerTints: string[];
  neon: string[];
  towerHeight: number; // multiplicador da altura dos arranha-céus
  towerCount: number;
  trees: 'round' | 'palm' | 'sakura' | 'pine';
  plaza: string;
  style: ArchStyle; // arquitetura dos prédios
  exchange: string; // nome da bolsa local
  ticker: string; // letreiro de cotações da bolsa
  square?: string; // praça central inspirada na cidade real (ver world/plazas.ts)
  street?: 'bund' | 'cross' | 'crescent' | 'ell'; // cidade em rua, sem praça redonda (ver world/street.ts)
  people?: 'eastasian' | 'german'; // aparência dos moradores parecida com a população local
}

export interface Country {
  id: CountryId;
  name: string;
  city: string;
  flag: [string, string, string]; // cores da bandeira fictícia
  map: { x: number; y: number }; // posição no mapa-múndi (0–100)
  continent: string;
  motto: string;
  profile: 'conservador' | 'moderado' | 'arrojado';
  capital: string; // descrição da economia
  gdp: string;
  currency: string;
  /** símbolo da moeda local mostrado nos preços e no saldo */
  symbol: string;
  /** câmbio: quantos R$ vale 1 unidade local (base) ou moeda internacional que ela acompanha */
  fx: { base: number; tie?: Currency };
  risk: 'baixo' | 'médio' | 'alto';
  sectors: string[];
  companies: { name: string; ticker?: string; sector: string }[];
  invest: string[]; // o que há para investir lá
  description: string;
  theme: CityTheme;
}

export const COUNTRIES: Country[] = [
  {
    id: 'solara',
    name: 'Brasil',
    city: 'São Paulo',
    flag: ['#16a34a', '#facc15', '#2563eb'],
    map: { x: 38.0, y: 62.7 },
    continent: 'Américas do Sol',
    motto: 'Energia que vem do sol e do campo',
    profile: 'moderado',
    capital: 'Economia diversificada: agronegócio, energia limpa e bancos. Moeda volátil frente ao dólar fictício.',
    gdp: 'PIB fictício médio · crescimento de 2,5% ao ano',
    currency: 'Real (R$)',
    symbol: 'R$',
    fx: { base: 1 },
    risk: 'médio',
    sectors: ['Agronegócio', 'Energia limpa', 'Bancos', 'Varejo'],
    companies: [
      { name: 'Petrosolar', ticker: 'ENRG3', sector: 'Energia' },
      { name: 'SLC Agrisol', ticker: 'AGRO3', sector: 'Agronegócio' },
      { name: 'Bradescol', ticker: 'BNCO4', sector: 'Financeiro' },
      { name: 'Mundo Tech', sector: 'Startup (cotas tokenizadas)' },
    ],
    invest: ['Títulos públicos com juros altos', 'Ações de exportadoras', 'Fundos imobiliários de galpões', 'Cotas de startups locais'],
    description: 'Um país tropical, ensolarado e cheio de oportunidades — e também de oscilações. Ótimo para aprender o básico: orçamento, renda fixa e Bolsa.',
    theme: { skyTop: '#2f7fe0', skyBottom: '#d8f0ff', fog: '#bfe6ff', ground: '#5fbf4a', sun: '#fff7ed', sunIntensity: 2.4, hemi: 0.75, exposure: 0.92, night: false, towerTints: ['#93c5fd', '#60a5fa', '#7dd3fc', '#bae6fd', '#a5b4fc'], neon: ['#38bdf8', '#a78bfa'], towerHeight: 1, towerCount: 46, trees: 'palm', plaza: '#e8e2d6', style: 'tropical', exchange: 'B3 — Bolsa do Brasil', ticker: 'IW-SOL ▲ 1,8%  ENRG3 ▲ 0,9%  AGRO3 ▲ 3,0%  BNCO4 ▼ 0,4%  RSDR NUVM34 ▲ 1,2%' },
  },
  {
    id: 'techvania',
    name: 'Estados Unidos',
    city: 'Nova York',
    flag: ['#7c3aed', '#22d3ee', '#0f172a'],
    map: { x: 29.4, y: 27.4 },
    continent: 'Norte Digital',
    motto: 'O futuro é programado aqui',
    profile: 'arrojado',
    capital: 'Polo mundial de tecnologia, startups e capital de risco. Empresas crescem rápido — e caem rápido.',
    gdp: 'PIB fictício alto · crescimento de 4% ao ano',
    currency: 'Dólar americano (US$)',
    symbol: 'US$',
    fx: { base: 5.1, tie: 'USD' },
    risk: 'alto',
    sectors: ['Tecnologia', 'Inteligência artificial', 'Games', 'Cripto e tokens'],
    companies: [
      { name: 'Selvanet Cloud Inc.', ticker: 'CLDM', sector: 'Nuvem' },
      { name: 'Totvsol', ticker: 'TECH3', sector: 'Software' },
      { name: 'Pixel Games Studio', sector: 'Games (cotas tokenizadas)' },
      { name: 'ETF Tecnologia', ticker: 'TCTX', sector: 'Índice' },
    ],
    invest: ['Ações de tecnologia (alta volatilidade)', 'ETFs de inovação', 'Cotas tokenizadas de startups', 'RSDRs na B3 — Bolsa do Brasil'],
    description: 'Uma metrópole noturna de neon, onde tudo é digital. Ideal para entender tokenização, blockchain e o risco das empresas de crescimento.',
    theme: { skyTop: '#0b1033', skyBottom: '#3b1d6e', fog: '#2a1850', ground: '#1f3b2e', sun: '#c4b5fd', sunIntensity: 1.2, hemi: 0.55, exposure: 1.05, night: true, towerTints: ['#7c3aed', '#4f46e5', '#0891b2', '#6d28d9', '#1e40af'], neon: ['#22d3ee', '#e879f9', '#a78bfa'], towerHeight: 1.45, towerCount: 60, trees: 'round', plaza: '#cbd5e1', style: 'neon', exchange: 'Estados Unidos Exchange', ticker: 'CLDM ▲ 3,4%  TECH3 ▲ 2,1%  TCTX ▲ 1,6%  PIXEL ▼ 1,1%  IW-500 ▲ 0,7%' },
  },
  {
    id: 'valorum',
    name: 'França',
    city: 'Paris',
    flag: ['#facc15', '#ffffff', '#1e3a8a'],
    map: { x: 50.7, y: 22.8 },
    continent: 'Velho Continente',
    motto: 'Prudência gera valor',
    profile: 'conservador',
    capital: 'Centro financeiro tradicional: bancos, seguradoras e títulos públicos de baixo risco. Juros baixos e estáveis.',
    gdp: 'PIB fictício muito alto · crescimento de 1,2% ao ano',
    currency: 'Euro (€)',
    symbol: '€',
    fx: { base: 5.55, tie: 'EUR' },
    risk: 'baixo',
    sectors: ['Bancos', 'Seguros', 'Luxo', 'Títulos públicos'],
    companies: [
      { name: 'Barclaris Bank', ticker: 'FRDB', sector: 'Financeiro' },
      { name: 'Louis Vuitron', ticker: 'LUXE', sector: 'Luxo' },
      { name: 'ETF França 50', ticker: 'VL50', sector: 'Índice' },
      { name: 'Padaria Pão de Mel', sector: 'Comércio (cotas tokenizadas)' },
    ],
    invest: ['Títulos públicos de baixo risco', 'Bancos que pagam dividendos', 'ETFs amplos', 'Renda fixa em moeda forte'],
    description: 'Uma capital elegante ao pôr do sol, com torres douradas e bancos centenários. Perfeita para quem quer aprender sobre segurança, juros e diversificação.',
    theme: { skyTop: '#6d4aa8', skyBottom: '#ffb37a', fog: '#f5c79d', ground: '#7aa35a', sun: '#ffd8a8', sunIntensity: 2.1, hemi: 0.7, exposure: 0.95, night: false, towerTints: ['#fde68a', '#fbbf24', '#f5d0a9', '#e2e8f0', '#fcd34d'], neon: ['#fbbf24', '#f472b6'], towerHeight: 1.15, towerCount: 50, trees: 'pine', plaza: '#efe3cf', style: 'classico', exchange: 'Bolsa Real da França', ticker: 'FRDB ▲ 0,3%  LUXE ▲ 0,8%  VL50 ▲ 0,2%  TÍTULO 10A ▲ 0,1%' },
  },
  {
    id: 'montesul',
    name: 'África do Sul',
    city: 'Joanesburgo',
    flag: ['#b45309', '#64748b', '#dc2626'],
    map: { x: 57.8, y: 64.6 },
    continent: 'Terras do Sul',
    motto: 'Força que vem das montanhas',
    profile: 'moderado',
    capital: 'Economia baseada em mineração, indústria e exportação. Depende muito dos preços das commodities e da demanda do Japão.',
    gdp: 'PIB fictício médio · crescimento de 3% ao ano',
    currency: 'Rand sul-africano (R)',
    symbol: 'R',
    fx: { base: 0.29, tie: 'ZAR' },
    risk: 'médio',
    sectors: ['Mineração', 'Indústria', 'Automotivo', 'Infraestrutura'],
    companies: [
      { name: 'Valeterra', ticker: 'MINR3', sector: 'Mineração' },
      { name: 'Tesler Motors', ticker: 'AUTO34', sector: 'Automotivo' },
      { name: 'EcoBike Entregas', sector: 'Logística (cotas tokenizadas)' },
    ],
    invest: ['Ações de mineradoras (dividendos altos)', 'Indústria e infraestrutura', 'Títulos atrelados à inflação', 'Cotas de logística'],
    description: 'Uma cidade industrial moderna ao entardecer, entre montanhas. Ótima para entender ciclos econômicos, câmbio e risco das commodities.',
    theme: { skyTop: '#3b4a6b', skyBottom: '#f59e5b', fog: '#d8a27a', ground: '#8a9a5b', sun: '#ffcf99', sunIntensity: 2, hemi: 0.65, exposure: 0.95, night: false, towerTints: ['#94a3b8', '#cbd5e1', '#fdba74', '#a8a29e', '#e2e8f0'], neon: ['#fb923c', '#facc15'], towerHeight: 0.85, towerCount: 40, trees: 'pine', plaza: '#e7e1d6', style: 'industrial', exchange: 'JSE — Bolsa de Joanesburgo', ticker: 'MINR3 ▲ 2,6%  AUTO34 ▼ 0,9%  AÇO ▲ 1,4%  FERRO ▲ 2,2%' },
  },
  {
    id: 'coral',
    name: 'Austrália',
    city: 'Sydney',
    flag: ['#06b6d4', '#fef3c7', '#f97316'],
    map: { x: 92.0, y: 68.8 },
    continent: 'Oceano Turquesa',
    motto: 'Onde o mar encontra o futuro',
    profile: 'moderado',
    capital: 'Turismo, imóveis e serviços. Receita sazonal: forte nas férias, fraca na baixa temporada.',
    gdp: 'PIB fictício médio-alto · crescimento de 2% ao ano',
    currency: 'Dólar australiano (A$)',
    symbol: 'A$',
    fx: { base: 3.7, tie: 'AUD' },
    risk: 'médio',
    sectors: ['Turismo', 'Imobiliário', 'Restaurantes', 'Serviços'],
    companies: [
      { name: 'FII Shoppings Centro', ticker: 'SHOP11', sector: 'Imobiliário' },
      { name: 'FII Galpões Logísticos', ticker: 'LOGI11', sector: 'Imobiliário' },
      { name: 'Big Lanche', ticker: 'BURG', sector: 'Restaurantes' },
    ],
    invest: ['Fundos imobiliários (aluguéis)', 'Empresas de turismo', 'Restaurantes e hotéis', 'Renda fixa em dólar'],
    description: 'Uma cidade-praia luminosa, com palmeiras e torres turquesa. Ideal para aprender sobre FIIs, sazonalidade, consumo e empreendedorismo.',
    theme: { skyTop: '#0ea5e9', skyBottom: '#e0fbff', fog: '#c9f2fb', ground: '#6dd36a', sun: '#ffffff', sunIntensity: 2.6, hemi: 0.85, exposure: 0.95, night: false, towerTints: ['#67e8f9', '#5eead4', '#a5f3fc', '#ffffff', '#99f6e4'], neon: ['#f97316', '#22d3ee'], towerHeight: 0.8, towerCount: 38, trees: 'palm', plaza: '#fdf6e3', style: 'praia', exchange: 'Bolsa Coral', ticker: 'SHOP11 ▲ 0,6%  LOGI11 ▲ 0,4%  BURG ▲ 1,1%  TURISMO ▲ 2,0%' },
  },
  {
    id: 'nippora',
    name: 'Japão',
    city: 'Tóquio',
    flag: ['#ffffff', '#e11d48', '#0f172a'],
    map: { x: 88.8, y: 30.2 },
    continent: 'Oriente Distante',
    motto: 'Precisão, paciência e inovação',
    profile: 'moderado',
    capital: 'Potência em robótica, automóveis e eletrônicos. Juros muito baixos, população que poupa muito e investe no longo prazo.',
    gdp: 'PIB fictício alto · crescimento de 1% ao ano',
    currency: 'Iene (¥)',
    symbol: '¥',
    fx: { base: 0.034, tie: 'JPY' },
    risk: 'médio',
    sectors: ['Robótica', 'Automóveis', 'Eletrônicos', 'Exportação'],
    companies: [
      { name: 'Fanuk Robotics', ticker: 'ROBO', sector: 'Robótica' },
      { name: 'Toyotta Motors', ticker: 'KAZE', sector: 'Automotivo' },
      { name: 'ETF Mar do Japão', ticker: 'ZFRX', sector: 'Índice' },
    ],
    invest: ['Ações de exportadoras', 'ETF da região', 'Câmbio em iene', 'Empresas de longo prazo'],
    description: 'Uma cidade noturna elegante com cerejeiras e letreiros luminosos. Ótima para entender câmbio, exportação e investimento de longo prazo.',
    theme: { skyTop: '#111733', skyBottom: '#7a3b6e', fog: '#4a2a55', ground: '#3f6b3a', sun: '#fbcfe8', sunIntensity: 1.3, hemi: 0.6, exposure: 1.05, night: true, towerTints: ['#e2e8f0', '#fda4af', '#c7d2fe', '#94a3b8', '#fbcfe8'], neon: ['#f43f5e', '#f9a8d4', '#38bdf8'], towerHeight: 1.25, towerCount: 54, trees: 'sakura', plaza: '#e5e7eb', style: 'zen', exchange: 'JPX — Bolsa de Tóquio', ticker: 'ROBO ▲ 1,9%  KAZE ▲ 0,8%  ZFRX ▲ 0,5%  IW-ZF ▲ 0,6%' },
  },
  {
    id: 'aurora',
    name: 'Reino Unido',
    city: 'Londres',
    flag: ['#0ea5e9', '#ffffff', '#1e3a8a'],
    map: { x: 50.0, y: 21.4 },
    continent: 'Norte Gelado',
    motto: 'Poupar hoje, aquecer o amanhã',
    profile: 'conservador',
    capital: 'Energia renovável (hidrelétricas e vento) e um grande fundo soberano que investe o dinheiro do país no mundo todo, pensando nas próximas gerações.',
    gdp: 'PIB fictício muito alto · crescimento de 1,5% ao ano',
    currency: 'Libra esterlina (£)',
    symbol: '£',
    fx: { base: 6.45, tie: 'GBP' },
    risk: 'baixo',
    sectors: ['Energia renovável', 'Fundo soberano', 'Pesca', 'Seguros'],
    companies: [
      { name: 'Orstead Energy', ticker: 'GRNE', sector: 'Energia' },
      { name: 'Fundo Soberano Boreal', sector: 'Fundo do governo' },
      { name: 'Salmão do Norte', sector: 'Alimentos' },
    ],
    invest: ['Ações de energia limpa', 'Títulos públicos muito seguros', 'Fundos de longo prazo', 'Seguradoras'],
    description: 'Uma cidade fria e iluminada pela aurora boreal, com casas coloridas e muita energia limpa. Ótima para aprender sobre poupança de longo prazo e fundos.',
    theme: { skyTop: '#1e3a5f', skyBottom: '#9be7ff', fog: '#cfe9ff', ground: '#e8f1f8', sun: '#e0f2fe', sunIntensity: 1.8, hemi: 0.8, exposure: 0.95, night: false, towerTints: ['#bae6fd', '#e0f2fe', '#a5f3fc', '#c7d2fe', '#ffffff'], neon: ['#22d3ee', '#4ade80'], towerHeight: 0.9, towerCount: 40, trees: 'pine', plaza: '#f1f5f9', style: 'classico', exchange: 'Bolsa Boreal', ticker: 'GRNE ▲ 0,7%  BOREAL ▲ 0,2%  SALMAO ▼ 0,4%  SEGUROS ▲ 0,3%' },
  },
  {
    id: 'dunaria',
    name: 'Arábia Saudita',
    city: 'Oásis Dourado',
    flag: ['#f59e0b', '#ffffff', '#15803d'],
    map: { x: 63.0, y: 36.3 },
    continent: 'Grande Deserto',
    motto: 'Do petróleo ao sol',
    profile: 'moderado',
    capital: 'Rica em petróleo, a economia usa o dinheiro das exportações para diversificar em energia solar, turismo e um centro financeiro moderno.',
    gdp: 'PIB fictício alto · depende do preço do petróleo',
    currency: 'Rial saudita (SAR)',
    symbol: 'SAR',
    fx: { base: 1.38 },
    risk: 'médio',
    sectors: ['Petróleo', 'Energia solar', 'Turismo', 'Logística'],
    companies: [
      { name: 'Petro Dunas', ticker: 'PDUN', sector: 'Petróleo' },
      { name: 'SolDeserto', sector: 'Energia solar' },
      { name: 'Oásis Resorts', sector: 'Turismo' },
    ],
    invest: ['Ações de energia', 'Commodities', 'Imóveis de turismo', 'Títulos em moeda forte'],
    description: 'Torres futuristas no meio do deserto dourado. Ideal para entender commodities, dependência de um único produto e diversificação da economia.',
    theme: { skyTop: '#f59e0b', skyBottom: '#fde68a', fog: '#fcd9a4', ground: '#e9c98b', sun: '#fff1c1', sunIntensity: 2.7, hemi: 0.8, exposure: 0.9, night: false, towerTints: ['#fde68a', '#fcd34d', '#e2e8f0', '#93c5fd', '#fbbf24'], neon: ['#f59e0b', '#22d3ee'], towerHeight: 1.5, towerCount: 44, trees: 'palm', plaza: '#f5e6c8', style: 'praia', exchange: 'Bolsa da Arábia Saudita', ticker: 'PDUN ▲ 1,9%  SOLD ▲ 2,4%  OASIS ▼ 0,8%  PETRÓLEO ▲ 1,1%' },
  },
  {
    id: 'verdejo',
    name: 'Colômbia',
    city: 'Rio Esmeralda',
    flag: ['#16a34a', '#facc15', '#0ea5e9'],
    map: { x: 29.0, y: 46.6 },
    continent: 'Américas do Sol',
    motto: 'Crescer sem derrubar',
    profile: 'moderado',
    capital: 'Bioeconomia: florestas preservadas, alimentos, cosméticos naturais e créditos de carbono. Crescimento depende de chuvas e da demanda mundial.',
    gdp: 'PIB fictício médio · crescimento de 3,5% ao ano',
    currency: 'Peso colombiano (COL$)',
    symbol: 'COL$',
    fx: { base: 0.86 },
    risk: 'médio',
    sectors: ['Bioeconomia', 'Alimentos', 'Créditos de carbono', 'Turismo ecológico'],
    companies: [
      { name: 'BioFloresta', ticker: 'BIOF3', sector: 'Bioeconomia' },
      { name: 'SLC Agrisol', ticker: 'AGRO3', sector: 'Agronegócio' },
      { name: 'Açaí do Rio', sector: 'Cooperativa (cotas)' },
    ],
    invest: ['Empresas sustentáveis', 'Cotas de cooperativas', 'Títulos verdes', 'Agronegócio exportador'],
    description: 'Uma cidade-jardim à beira de um rio, cercada de floresta. Ótima para aprender sobre sustentabilidade, cooperativas e riscos do clima.',
    theme: { skyTop: '#2f8fd0', skyBottom: '#d1fae5', fog: '#c7f0d8', ground: '#3fa34d', sun: '#fffbe6', sunIntensity: 2.3, hemi: 0.8, exposure: 0.92, night: false, towerTints: ['#86efac', '#6ee7b7', '#bbf7d0', '#a7f3d0', '#ffffff'], neon: ['#4ade80', '#facc15'], towerHeight: 0.75, towerCount: 34, trees: 'round', plaza: '#e7e5d8', style: 'tropical', exchange: 'Bolsa Verde', ticker: 'BIOF3 ▲ 1,2%  AGRO3 ▲ 0,9%  CARBONO ▲ 2,1%  AÇAÍ ▲ 0,6%' },
  },
  {
    id: 'portomar',
    name: 'Singapura',
    city: 'Singapura',
    flag: ['#1e40af', '#e11d48', '#ffffff'],
    map: { x: 78.8, y: 49.3 },
    continent: 'Mar do Meio',
    motto: 'Todas as rotas passam por aqui',
    profile: 'arrojado',
    capital: 'Um dos maiores portos do mundo e um centro financeiro com impostos baixos. Bancos, transporte de contêineres e comércio internacional.',
    gdp: 'PIB fictício por pessoa muito alto · depende do comércio mundial',
    currency: 'Dólar de Singapura (S$)',
    symbol: 'S$',
    fx: { base: 1.05 },
    risk: 'médio',
    sectors: ['Logística', 'Bancos', 'Comércio exterior', 'Tecnologia financeira'],
    companies: [
      { name: 'Contêiner Global', ticker: 'CONT', sector: 'Logística' },
      { name: 'Banco Marítimo', ticker: 'BMAR', sector: 'Financeiro' },
      { name: 'IW Investimentos', ticker: 'IWIN3', sector: 'Corretora' },
    ],
    invest: ['Ações de logística', 'Bancos internacionais', 'Fintechs', 'Fundos globais'],
    description: 'Uma cidade-porto noturna cheia de guindastes, navios e arranha-céus de bancos. Ótima para entender comércio internacional e câmbio.',
    theme: { skyTop: '#0b1033', skyBottom: '#1d4ed8', fog: '#1e2a5a', ground: '#355e4a', sun: '#bfdbfe', sunIntensity: 1.3, hemi: 0.6, exposure: 1.05, night: true, towerTints: ['#1d4ed8', '#0ea5e9', '#e2e8f0', '#6366f1', '#f43f5e'], neon: ['#38bdf8', '#f43f5e'], towerHeight: 1.6, towerCount: 62, trees: 'round', plaza: '#cbd5e1', style: 'neon', exchange: 'Bolsa de Singapura', ticker: 'CONT ▲ 1,0%  BMAR ▲ 0,5%  IWIN3 ▲ 1,4%  FRETE ▼ 0,7%' },
  },
  {
    id: 'estepia',
    name: 'China',
    city: 'Xangai',
    flag: ['#eab308', '#0ea5e9', '#b45309'],
    map: { x: 81.6, y: 30.7 },
    continent: 'Grandes Planícies',
    motto: 'O pão do mundo',
    profile: 'moderado',
    capital: 'Grandes planícies de trigo e minas de metais. A economia sobe e desce com o preço das commodities e com o câmbio.',
    gdp: 'PIB fictício médio · crescimento de 2,8% ao ano',
    currency: 'Yuan renminbi (CN¥)',
    symbol: 'CN¥',
    fx: { base: 0.75, tie: 'CNY' },
    risk: 'alto',
    sectors: ['Grãos', 'Mineração', 'Ferrovias', 'Fertilizantes'],
    companies: [
      { name: 'Trigo Dourado', ticker: 'TRIG', sector: 'Agronegócio' },
      { name: 'Valeterra', ticker: 'MINR3', sector: 'Mineração' },
      { name: 'Ferrovia das Planícies', sector: 'Infraestrutura' },
    ],
    invest: ['Ações de commodities', 'Títulos com juros altos', 'Infraestrutura', 'Câmbio volátil'],
    description: 'Uma cidade industrial no meio de campos dourados de trigo. Ótima para aprender sobre commodities, juros altos e risco do país.',
    theme: { skyTop: '#5b7db1', skyBottom: '#fde7b0', fog: '#e8d4a8', ground: '#c9b35a', sun: '#ffe8b0', sunIntensity: 2.2, hemi: 0.7, exposure: 0.95, night: false, towerTints: ['#d6d3d1', '#fcd34d', '#94a3b8', '#e2e8f0', '#fdba74'], neon: ['#f59e0b', '#ef4444'], towerHeight: 0.8, towerCount: 36, trees: 'pine', plaza: '#e7e1d0', style: 'industrial', exchange: 'SSE — Bolsa de Xangai', ticker: 'TRIG ▲ 2,2%  MINR3 ▲ 1,1%  FERRO ▼ 0,5%  FERT ▲ 0,9%' },
  },
  {
    id: 'lunaria',
    name: 'Coreia do Sul',
    city: 'Porto Lunar',
    flag: ['#312e81', '#e0e7ff', '#a855f7'],
    map: { x: 85.9, y: 30.5 },
    continent: 'Arquipélago das Estrelas',
    motto: 'Rumo às estrelas',
    profile: 'arrojado',
    capital: 'Startups espaciais, satélites e jogos. Muito capital de risco: algumas empresas viram gigantes, muitas fecham.',
    gdp: 'PIB fictício médio-alto · crescimento de 6% ao ano (e muita volatilidade)',
    currency: 'Won sul-coreano (₩)',
    symbol: '₩',
    fx: { base: 2.2 },
    risk: 'alto',
    sectors: ['Espaço e satélites', 'Games', 'Startups', 'Tokens'],
    companies: [
      { name: 'Órbita Satélites', ticker: 'ORBT', sector: 'Espaço' },
      { name: 'Pixel Games Studio', sector: 'Games (cotas tokenizadas)' },
      { name: 'Startups Lunares', sector: 'Capital de risco' },
    ],
    invest: ['Startups (muito risco)', 'Cotas tokenizadas', 'Ações de tecnologia', 'Fundos de capital de risco'],
    description: 'Uma ilha noturna com observatórios, plataformas de foguetes e neon roxo. Ótima para aprender sobre startups, capital de risco e por que diversificar.',
    theme: { skyTop: '#0a0a2e', skyBottom: '#4c1d95', fog: '#2e1065', ground: '#2f4f4f', sun: '#ddd6fe', sunIntensity: 1.1, hemi: 0.55, exposure: 1.08, night: true, towerTints: ['#a855f7', '#6366f1', '#e0e7ff', '#22d3ee', '#7c3aed'], neon: ['#e879f9', '#22d3ee', '#a78bfa'], towerHeight: 1.3, towerCount: 50, trees: 'sakura', plaza: '#c7d2fe', style: 'zen', exchange: 'Bolsa Estelar', ticker: 'ORBT ▲ 4,8%  PIXEL ▼ 3,1%  LUNAR ▲ 6,2%  TOKEN ▼ 2,4%' },
  },
];

export const COUNTRY_MAP = Object.fromEntries(COUNTRIES.map((c) => [c.id, c])) as Record<CountryId, Country>;
export const DEFAULT_COUNTRY: CountryId = 'solara';
