/**
 * Países fictícios do Invest World. Cada um tem uma cidade com visual próprio,
 * perfil de investidores, capital (economia) e oportunidades de investimento — tudo fictício.
 */
import type { ArchStyle } from '../world/styles';

export type CountryId = 'solara' | 'techvania' | 'valorum' | 'montesul' | 'coral' | 'nippora';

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
    name: 'República de Solara',
    city: 'Porto Solar',
    flag: ['#16a34a', '#facc15', '#2563eb'],
    map: { x: 31, y: 62 },
    continent: 'Américas do Sol',
    motto: 'Energia que vem do sol e do campo',
    profile: 'moderado',
    capital: 'Economia diversificada: agronegócio, energia limpa e bancos. Moeda volátil frente ao dólar fictício.',
    gdp: 'PIB fictício médio · crescimento de 2,5% ao ano',
    currency: 'Real Solar (IW$)',
    risk: 'médio',
    sectors: ['Agronegócio', 'Energia limpa', 'Bancos', 'Varejo'],
    companies: [
      { name: 'Energia Solar Solara', ticker: 'ENRG3', sector: 'Energia' },
      { name: 'AgroVale', ticker: 'AGRO3', sector: 'Agronegócio' },
      { name: 'Banco Horizonte', ticker: 'BNCO4', sector: 'Financeiro' },
      { name: 'Mundo Tech', sector: 'Startup (cotas tokenizadas)' },
    ],
    invest: ['Títulos públicos com juros altos', 'Ações de exportadoras', 'Fundos imobiliários de galpões', 'Cotas de startups locais'],
    description: 'Um país tropical, ensolarado e cheio de oportunidades — e também de oscilações. Ótimo para aprender o básico: orçamento, renda fixa e Bolsa.',
    theme: { skyTop: '#2f7fe0', skyBottom: '#d8f0ff', fog: '#bfe6ff', ground: '#5fbf4a', sun: '#fff7ed', sunIntensity: 2.4, hemi: 0.75, exposure: 0.92, night: false, towerTints: ['#93c5fd', '#60a5fa', '#7dd3fc', '#bae6fd', '#a5b4fc'], neon: ['#38bdf8', '#a78bfa'], towerHeight: 1, towerCount: 46, trees: 'palm', plaza: '#e8e2d6', style: 'tropical', exchange: 'Bolsa de Solara', ticker: 'IW-SOL ▲ 1,8%  ENRG3 ▲ 0,9%  AGRO3 ▲ 3,0%  BNCO4 ▼ 0,4%  RSDR NUVM34 ▲ 1,2%' },
  },
  {
    id: 'techvania',
    name: 'Federação de Techvânia',
    city: 'Nova Silício',
    flag: ['#7c3aed', '#22d3ee', '#0f172a'],
    map: { x: 18, y: 32 },
    continent: 'Norte Digital',
    motto: 'O futuro é programado aqui',
    profile: 'arrojado',
    capital: 'Polo mundial de tecnologia, startups e capital de risco. Empresas crescem rápido — e caem rápido.',
    gdp: 'PIB fictício alto · crescimento de 4% ao ano',
    currency: 'Dólar Digital (US$*)',
    risk: 'alto',
    sectors: ['Tecnologia', 'Inteligência artificial', 'Games', 'Cripto e tokens'],
    companies: [
      { name: 'CloudMax Inc.', ticker: 'CLDM', sector: 'Nuvem' },
      { name: 'TechNova', ticker: 'TECH3', sector: 'Software' },
      { name: 'Pixel Games Studio', sector: 'Games (cotas tokenizadas)' },
      { name: 'ETF Tecnologia', ticker: 'NQTX', sector: 'Índice' },
    ],
    invest: ['Ações de tecnologia (alta volatilidade)', 'ETFs de inovação', 'Cotas tokenizadas de startups', 'RSDRs na Bolsa de Solara'],
    description: 'Uma metrópole noturna de neon, onde tudo é digital. Ideal para entender tokenização, blockchain e o risco das empresas de crescimento.',
    theme: { skyTop: '#0b1033', skyBottom: '#3b1d6e', fog: '#2a1850', ground: '#1f3b2e', sun: '#c4b5fd', sunIntensity: 1.2, hemi: 0.55, exposure: 1.05, night: true, towerTints: ['#7c3aed', '#4f46e5', '#0891b2', '#6d28d9', '#1e40af'], neon: ['#22d3ee', '#e879f9', '#a78bfa'], towerHeight: 1.45, towerCount: 60, trees: 'round', plaza: '#cbd5e1', style: 'neon', exchange: 'Techvânia Exchange', ticker: 'CLDM ▲ 3,4%  TECH3 ▲ 2,1%  NQTX ▲ 1,6%  PIXEL ▼ 1,1%  IW-500 ▲ 0,7%' },
  },
  {
    id: 'valorum',
    name: 'Principado de Valorum',
    city: 'Capital Valor',
    flag: ['#facc15', '#ffffff', '#1e3a8a'],
    map: { x: 50, y: 28 },
    continent: 'Velho Continente',
    motto: 'Prudência gera valor',
    profile: 'conservador',
    capital: 'Centro financeiro tradicional: bancos, seguradoras e títulos públicos de baixo risco. Juros baixos e estáveis.',
    gdp: 'PIB fictício muito alto · crescimento de 1,2% ao ano',
    currency: 'Euro Valor (€*)',
    risk: 'baixo',
    sectors: ['Bancos', 'Seguros', 'Luxo', 'Títulos públicos'],
    companies: [
      { name: 'Thames Bank', ticker: 'UKBK', sector: 'Financeiro' },
      { name: 'Maison Lumière', ticker: 'LUXE', sector: 'Luxo' },
      { name: 'ETF Europa 50', ticker: 'EU50', sector: 'Índice' },
      { name: 'Padaria Pão de Mel', sector: 'Comércio (cotas tokenizadas)' },
    ],
    invest: ['Títulos públicos de baixo risco', 'Bancos que pagam dividendos', 'ETFs amplos', 'Renda fixa em moeda forte'],
    description: 'Uma capital elegante ao pôr do sol, com torres douradas e bancos centenários. Perfeita para quem quer aprender sobre segurança, juros e diversificação.',
    theme: { skyTop: '#6d4aa8', skyBottom: '#ffb37a', fog: '#f5c79d', ground: '#7aa35a', sun: '#ffd8a8', sunIntensity: 2.1, hemi: 0.7, exposure: 0.95, night: false, towerTints: ['#fde68a', '#fbbf24', '#f5d0a9', '#e2e8f0', '#fcd34d'], neon: ['#fbbf24', '#f472b6'], towerHeight: 1.15, towerCount: 50, trees: 'pine', plaza: '#efe3cf', style: 'classico', exchange: 'Bolsa Real de Valorum', ticker: 'UKBK ▲ 0,3%  LUXE ▲ 0,8%  EU50 ▲ 0,2%  TÍTULO 10A ▲ 0,1%' },
  },
  {
    id: 'montesul',
    name: 'União de Montesul',
    city: 'Ferrovale',
    flag: ['#b45309', '#64748b', '#dc2626'],
    map: { x: 62, y: 66 },
    continent: 'Terras do Sul',
    motto: 'Força que vem das montanhas',
    profile: 'moderado',
    capital: 'Economia baseada em mineração, indústria e exportação. Depende muito dos preços das commodities e da demanda da Ásia.',
    gdp: 'PIB fictício médio · crescimento de 3% ao ano',
    currency: 'Peso Montês',
    risk: 'médio',
    sectors: ['Mineração', 'Indústria', 'Automotivo', 'Infraestrutura'],
    companies: [
      { name: 'Mineração Serra Azul', ticker: 'MINR3', sector: 'Mineração' },
      { name: 'Volta Motors', ticker: 'AUTO34', sector: 'Automotivo' },
      { name: 'EcoBike Entregas', sector: 'Logística (cotas tokenizadas)' },
    ],
    invest: ['Ações de mineradoras (dividendos altos)', 'Indústria e infraestrutura', 'Títulos atrelados à inflação', 'Cotas de logística'],
    description: 'Uma cidade industrial moderna ao entardecer, entre montanhas. Ótima para entender ciclos econômicos, câmbio e risco das commodities.',
    theme: { skyTop: '#3b4a6b', skyBottom: '#f59e5b', fog: '#d8a27a', ground: '#8a9a5b', sun: '#ffcf99', sunIntensity: 2, hemi: 0.65, exposure: 0.95, night: false, towerTints: ['#94a3b8', '#cbd5e1', '#fdba74', '#a8a29e', '#e2e8f0'], neon: ['#fb923c', '#facc15'], towerHeight: 0.85, towerCount: 40, trees: 'pine', plaza: '#e7e1d6', style: 'industrial', exchange: 'Bolsa de Ferrovale', ticker: 'MINR3 ▲ 2,6%  AUTO34 ▼ 0,9%  AÇO ▲ 1,4%  FERRO ▲ 2,2%' },
  },
  {
    id: 'coral',
    name: 'Ilhas Coral',
    city: 'Baía Azul',
    flag: ['#06b6d4', '#fef3c7', '#f97316'],
    map: { x: 84, y: 70 },
    continent: 'Oceano Turquesa',
    motto: 'Onde o mar encontra o futuro',
    profile: 'moderado',
    capital: 'Turismo, imóveis e serviços. Receita sazonal: forte nas férias, fraca na baixa temporada.',
    gdp: 'PIB fictício médio-alto · crescimento de 2% ao ano',
    currency: 'Dólar Coral',
    risk: 'médio',
    sectors: ['Turismo', 'Imobiliário', 'Restaurantes', 'Serviços'],
    companies: [
      { name: 'FII Shoppings Centro', ticker: 'SHOP11', sector: 'Imobiliário' },
      { name: 'FII Galpões Logísticos', ticker: 'LOGI11', sector: 'Imobiliário' },
      { name: 'Burger Planet', ticker: 'BURG', sector: 'Restaurantes' },
    ],
    invest: ['Fundos imobiliários (aluguéis)', 'Empresas de turismo', 'Restaurantes e hotéis', 'Renda fixa em dólar'],
    description: 'Uma cidade-praia luminosa, com palmeiras e torres turquesa. Ideal para aprender sobre FIIs, sazonalidade, consumo e empreendedorismo.',
    theme: { skyTop: '#0ea5e9', skyBottom: '#e0fbff', fog: '#c9f2fb', ground: '#6dd36a', sun: '#ffffff', sunIntensity: 2.6, hemi: 0.85, exposure: 0.95, night: false, towerTints: ['#67e8f9', '#5eead4', '#a5f3fc', '#ffffff', '#99f6e4'], neon: ['#f97316', '#22d3ee'], towerHeight: 0.8, towerCount: 38, trees: 'palm', plaza: '#fdf6e3', style: 'praia', exchange: 'Bolsa Coral', ticker: 'SHOP11 ▲ 0,6%  LOGI11 ▲ 0,4%  BURG ▲ 1,1%  TURISMO ▲ 2,0%' },
  },
  {
    id: 'nippora',
    name: 'Reino de Nippora',
    city: 'Neo Kaze',
    flag: ['#ffffff', '#e11d48', '#0f172a'],
    map: { x: 82, y: 36 },
    continent: 'Oriente Distante',
    motto: 'Precisão, paciência e inovação',
    profile: 'moderado',
    capital: 'Potência em robótica, automóveis e eletrônicos. Juros muito baixos, população que poupa muito e investe no longo prazo.',
    gdp: 'PIB fictício alto · crescimento de 1% ao ano',
    currency: 'Iene Kaze (¥*)',
    risk: 'médio',
    sectors: ['Robótica', 'Automóveis', 'Eletrônicos', 'Exportação'],
    companies: [
      { name: 'Sakura Robotics', ticker: 'ROBO', sector: 'Robótica' },
      { name: 'Kaze Motors', ticker: 'KAZE', sector: 'Automotivo' },
      { name: 'ETF Ásia Pacífico', ticker: 'ASIA', sector: 'Índice' },
    ],
    invest: ['Ações de exportadoras', 'ETF da região', 'Câmbio em iene', 'Empresas de longo prazo'],
    description: 'Uma cidade noturna elegante com cerejeiras e letreiros luminosos. Ótima para entender câmbio, exportação e investimento de longo prazo.',
    theme: { skyTop: '#111733', skyBottom: '#7a3b6e', fog: '#4a2a55', ground: '#3f6b3a', sun: '#fbcfe8', sunIntensity: 1.3, hemi: 0.6, exposure: 1.05, night: true, towerTints: ['#e2e8f0', '#fda4af', '#c7d2fe', '#94a3b8', '#fbcfe8'], neon: ['#f43f5e', '#f9a8d4', '#38bdf8'], towerHeight: 1.25, towerCount: 54, trees: 'sakura', plaza: '#e5e7eb', style: 'zen', exchange: 'Bolsa de Neo Kaze', ticker: 'ROBO ▲ 1,9%  KAZE ▲ 0,8%  ASIA ▲ 0,5%  IW-225 ▲ 0,6%' },
  },
];

export const COUNTRY_MAP = Object.fromEntries(COUNTRIES.map((c) => [c.id, c])) as Record<CountryId, Country>;
export const DEFAULT_COUNTRY: CountryId = 'solara';
