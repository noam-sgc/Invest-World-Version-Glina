import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { safeJSONStorage } from './safeStorage';
import type {
  AvatarConfig,
  Block,
  ChatMessage,
  Company,
  CotaHolding,
  CotaListing,
  Currency,
  FixedIncomeHolding,
  Goal,
  JourneyMode,
  Track,
  NewsItem,
  Position,
  Profile,
  QuizResult,
  Segment,
  TestResult,
  Transaction,
  TxCategory,
} from '../types';
import { ASSETS, ASSET_MAP, BASE_FX, FIXED_INCOME, FI_MAP, FX_SPREAD } from '../data/assets';
import { CITY_COTA_COMPANIES, INTL_COTA_COMPANIES, NPC_COTA_COMPANIES, SEGMENT_MAP, UPGRADES, LOCATIONS, PRODUCTS, PRODUCTION, FACTORY, productsOf, withProducts, customProductDef, OWN_POINT_UPKEEP, type CustomProduct, type PointMode, type ProductionMode } from '../data/company';
import { BUILD_COST, LOT_MAP, LOT_SALE_FEE, lotValue } from '../data/lots';
import { lotLevel } from '../data/progression';
import { currentNation, econOf, econOfBorn, homeNationOf, hubCity, nationOfCity } from '../data/places';
import { CITY_MAP, CITY_OF_ASSET, cityPulse } from '../data/worldAtlas';
import { localRate, money, setLocalCurrency } from '../utils';
import { annualFee, EXCHANGE_FEES, ipoFees, tradeFee } from '../data/exchange';
import { drawNews, type NewsTemplate } from '../data/news';
import { LEAN } from '../edition';
import { appendBlock, genesis } from '../sim/ledger';
import { DEFAULT_CHARACTER } from '../art/characters';
import { DEFAULT_COUNTRY, type CountryId } from '../data/countries';
import { clamp, CURRENCY_SYMBOL, levelFromXp, pushHistory, randn, uid } from '../utils';

export const DEFAULT_AVATAR: AvatarConfig = { ...DEFAULT_CHARACTER };

export interface MarketState {
  prices: Record<string, number>;
  open: Record<string, number>;
  history: Record<string, number[]>;
  fx: Record<Currency, number>;
  fxOpen: Record<Currency, number>;
  fxHistory: Record<Currency, number[]>;
  selic: number; // % a.a.
  inflation: number; // % a.a.
  demandMod: number;
}

export interface JourneyState {
  step: number;
  started: boolean;
  done: boolean;
  cotasBought: number;
  riskDecision?: 'vender' | 'manter' | 'comprar';
  scamSpotted?: boolean;
  rolesCorrect?: number;
  profile?: 'conservador' | 'moderado' | 'arrojado';
  allocation?: Record<string, number>;
  explanations: Record<string, string>;
  tamperTried?: boolean;
  /** o jogador já passou pelo portal da Parte 2 (Wall Street Scape) */
  part2Entered?: boolean;
  compareCorrect?: number;
  endSeen?: boolean;
  /** horário real de início e fim (para medir o tempo do percurso) */
  startedAtMs?: number;
  endedAtMs?: number;
  /** pergunta-chave: respostas e explicação com as próprias palavras */
  keyAnswers?: { q1: boolean; q2: boolean; explanation: string };
}

export interface BudgetPlan {
  income: number;
  items: { name: string; amount: number; kind: 'necessario' | 'superfluo' | 'poupanca' }[];
}

export interface LearnedFact {
  title: string;
  extract: string;
  url: string;
  source: string;
  query: string;
  day: number;
}

export interface GameState {
  started: boolean;
  profile: Profile;
  mode: JourneyMode;
  /** modalidade escolhida: nacional (moeda local) ou internacional (várias moedas) */
  track: Track;
  /** república de casa (a primeira escolhida): as atividades nacionais acontecem nela; as dos outros países são internacionais */
  homeCountry?: CountryId;
  /** cidade do atlas em que a pessoa está (o país abaixo é só o visual 3D) */
  city?: string;
  /** nação escolhida como casa (qualquer uma das do atlas) */
  homeNation?: string;
  /** atividades dos países concluídas (id → escolheu a melhor opção?) */
  countryDone?: Record<string, boolean>;
  /** cotação travada da moeda da casa (R$ por 1 unidade local): definida ao chegar na cidade, não oscila durante a estadia */
  homeRate?: number;
  /** passos da trilha do Lume no celular já concluídos */
  guideDone?: string[];
  /** desligou o guia do celular */
  guideOff?: boolean;
  country: CountryId;
  day: number;
  cash: number;
  fxBalance: Record<Currency, number>;
  transactions: Transaction[];
  positions: Record<string, Position>;
  fixedIncome: FixedIncomeHolding[];
  cotaHoldings: CotaHolding[];
  company: Company | null;
  /** outras empresas do jogador (a ativa fica em `company`) */
  otherCompanies: Company[];
  /** questões já respondidas (ids do banco ou das geradas pelo Lume) */
  seenQuestions: string[];
  /** o que o Lume aprendeu pesquisando na internet */
  learned: LearnedFact[];
  /** terrenos comprados na cidade */
  ownedLots?: { id: string; price: number; boughtDay: number }[];
  /** Real (R$) guardado em espécie enquanto você está no exterior */
  homeCash?: number;
  /** tutorial animado da cidade já visto nesta jornada */
  tutorialDone?: boolean;
  cotaMarket: CotaListing[];
  goals: Goal[];
  budget: BudgetPlan | null;
  purchases: { itemId: string; store: string; price: number; essential: boolean; cheapest: boolean; day: number }[];
  xp: number;
  /** Escape Room de Wall Street: melhor resultado de cada fase */
  escape?: Record<string, { stars: number; best: number; plays: number }>;
  achievements: string[];
  missionsDone: string[];
  completedLessons: string[];
  quizResults: Record<string, QuizResult>;
  topicsRead: string[];
  visited: string[];
  appsOpened: string[];
  simulatorsUsed: string[];
  market: MarketState;
  news: NewsItem[];
  usedNews: string[];
  /** perfil de investidor escolhido antes de entrar na cidade: define a renda mensal e a orientação principal */
  investor?: InvestorSetup;
  ledger: Block[];
  tokensMinted: number;
  preTest: TestResult | null;
  postTest: TestResult | null;
  journey: JourneyState;
  /** Parte 2 (Wall Street Scape) liberada ao concluir a Parte 1 */
  part2Unlocked?: boolean;
  /** conversas do Lume e da Lina já vistas (para não repetir) */
  dlgSeen?: string[];
  /** moedas flutuantes das portas: missão feita no prédio (cidade:lugar) — aguardando virar dinheiro / já recolhidas */
  coinsPending?: string[];
  coinsTaken?: string[];
  /** total ganho nos jogos e atividades (contador do topo; fica para o simulador de investimentos) */
  earned?: number;
  scenarioDecisions: { id: string; choice: string; day: number }[];
  securityAnswers: Record<string, boolean>;
  lumeChat: ChatMessage[];
  settings: {
    narration: boolean;
    sound: boolean;
    reducedMotion: boolean;
    dayLength: number;
    voiceVolume?: number;
    voiceRate?: number;
    voicePitch?: number;
    voiceLang?: string;
    voiceName?: string;
    /** voz do Lume: F = feminina, M = masculina */
    voiceGender?: 'F' | 'M';
    lumeSpeaks?: boolean;
    /** configurações de voz por personagem (Lina e Lume) */
    linaVoice?: { on?: boolean; gender?: 'F' | 'M'; rate?: number; volume?: number; engine?: 'eleven' | 'microsoft' | 'google'; ms?: Record<string, string>; gg?: Record<string, string> };
    lumeVoice?: { on?: boolean; gender?: 'F' | 'M'; rate?: number; volume?: number; engine?: 'eleven' | 'microsoft' | 'google'; ms?: Record<string, string>; gg?: Record<string, string> };
    /** o Lume lê as leituras da Biblioteca em voz alta (ligado por padrão) */
    lumeReads?: boolean;
    /** Radar de Bolsa do Lume (ligado por padrão) */
    radarOn?: boolean;
    /** idioma da interface: pt, en ou es */
    lang?: 'pt' | 'en' | 'es';
    /** mostrar a abertura cinematográfica ao abrir o jogo (ligada por padrão) */
    introOn?: boolean;
    /** migração: voz e leitura passam a vir ligadas */
    voiceOnV2?: boolean;
    voiceOnV3?: boolean;
    /** tamanho do texto da interface (1 = normal) */
    textScale?: number;
  };
  lastSaved: number;
}

/**
 * Completa uma partida salva com o que foi adicionado ao jogo depois (novos ativos, campos novos),
 * para que saves antigos nunca quebrem as telas.
 */
export function repairState<T extends Partial<GameState>>(p: T): T {
  if (!p) return p;
  const m = p.market;
  if (m) {
    for (const a of ASSETS) {
      if (m.prices[a.id] === undefined) m.prices[a.id] = a.basePrice;
      if (!m.open || m.open[a.id] === undefined) (m.open ??= {})[a.id] = m.prices[a.id];
      if (!m.history || !Array.isArray(m.history[a.id]) || !m.history[a.id].length) (m.history ??= {})[a.id] = Array.from({ length: 20 }, () => m.prices[a.id]);
    }
  }
  // moedas novas (cada bolsa na moeda do seu país) entram também em saves antigos
  if (m?.fx) for (const c of Object.keys(BASE_FX) as Currency[]) {
    if (m.fx[c] === undefined) m.fx[c] = BASE_FX[c];
    if (!m.fxOpen) m.fxOpen = { ...m.fx };
    if (m.fxOpen[c] === undefined) m.fxOpen[c] = m.fx[c];
    if (!m.fxHistory) m.fxHistory = {} as Record<Currency, number[]>;
    if (!Array.isArray(m.fxHistory[c]) || !m.fxHistory[c].length) m.fxHistory[c] = Array.from({ length: 20 }, () => m.fx[c]);
  }
  if (p.fxBalance) for (const c of Object.keys(BASE_FX) as Currency[]) if (p.fxBalance[c] === undefined) p.fxBalance[c] = 0;
  if (!Array.isArray(p.otherCompanies)) (p as Partial<GameState>).otherCompanies = [];
  if (!Array.isArray(p.seenQuestions)) (p as Partial<GameState>).seenQuestions = [];
  if (!Array.isArray(p.learned)) (p as Partial<GameState>).learned = [];
  if (!Array.isArray(p.ownedLots)) (p as Partial<GameState>).ownedLots = [];
  (p as Partial<GameState>).track = 'internacional'; // Versão Glina: só investimento internacional
  if (!Array.isArray(p.guideDone)) (p as Partial<GameState>).guideDone = [];
  // avatares montados peça por peça foram retirados: quem usava volta ao personagem padrão
  // os personagens de tranças, braços cruzados, cacheado grande e cacheado foram retirados: quem usava volta ao personagem padrão (mantendo a foto, se tiver)
  if (p.profile?.avatar?.preset === 'trancas' || p.profile?.avatar?.preset === 'cruzado' || p.profile?.avatar?.preset === 'cacheada' || p.profile?.avatar?.preset === 'cacheado') p.profile = { ...p.profile, avatar: { ...DEFAULT_AVATAR, ...(p.profile.avatar.photo ? { photo: p.profile.avatar.photo } : {}) } };
  if (p.profile?.avatar?.look) p.profile = { ...p.profile, avatar: { ...DEFAULT_AVATAR, ...(p.profile.avatar.photo ? { photo: p.profile.avatar.photo } : {}) } };
  if (!p.homeCountry && p.country) p.homeCountry = p.country as CountryId;
  if (!p.homeNation && p.homeCountry) p.homeNation = nationOfCity(hubCity(p.homeCountry as CountryId)).name;
  if ((!p.city || !CITY_MAP[p.city]) && p.country) p.city = hubCity(p.country as CountryId).id;
  // ações de empresas que saíram do atlas viram dinheiro pelo preço médio pago
  if (p.positions && p.cash !== undefined) {
    let back = 0;
    const keep: typeof p.positions = {};
    for (const [id, pos] of Object.entries(p.positions)) {
      if (ASSET_MAP[id]) keep[id] = pos;
      else back += pos.qty * pos.avgPrice;
    }
    if (back > 0) {
      p.positions = keep;
      p.cash = p.cash + back;
    }
  }
  if (!p.countryDone) p.countryDone = {};
  // voz e leitura passam a vir ligadas (uma vez, também para saves antigos)
  // voz do Lume ligada por padrão (religa uma vez para quem ficou sem som)
  if (p.settings && !p.settings.voiceOnV3) p.settings = { ...p.settings, narration: true, lumeSpeaks: true, lumeReads: true, voiceOnV2: true, voiceOnV3: true, voiceVolume: (p.settings.voiceVolume ?? 0.9) > 0 ? p.settings.voiceVolume : 0.9 };
  if (p.settings && !p.settings.voiceOnV2) p.settings = { ...p.settings, narration: true, lumeSpeaks: true, lumeReads: true, voiceOnV2: true };
  if (!p.homeRate && p.market && p.country) p.homeRate = localRateOf(p as GameState, p.country);
  // novas empresas do Mercado de Cotas (inclui as de cada cidade) entram também em saves antigos
  if (Array.isArray(p.cotaMarket)) {
    const have = new Set(p.cotaMarket.map((l) => l.id));
    const add = [...INTL_COTA_COMPANIES, ...CITY_COTA_COMPANIES].filter((c) => !have.has(c.id)).map((c) => ({ ...c, history: [c.price], shareholders: [...c.shareholders] }));
    if (add.length) p.cotaMarket = [...p.cotaMarket, ...add];
  }
  // saves antigos: empresa com um só produto vira catálogo
  const fixCo = (c?: Company | null) => (c && !c.products?.length ? withProducts(c, productsOf(c)) : c);
  if (p.company) (p as Partial<GameState>).company = fixCo(p.company);
  if (Array.isArray(p.otherCompanies)) (p as Partial<GameState>).otherCompanies = p.otherCompanies.map((c) => fixCo(c)!);
  return p;
}

const initialMarket = (): MarketState => {
  const prices: Record<string, number> = {};
  const history: Record<string, number[]> = {};
  for (const a of ASSETS) {
    // histórico inicial com 20 pontos para os gráficos terem forma
    let p = a.basePrice;
    const h: number[] = [];
    for (let i = 0; i < 20; i++) {
      p = p * (1 + a.drift + a.volatility * randn());
      h.push(round(p, a.basePrice));
    }
    const final = round(p, a.basePrice);
    prices[a.id] = final;
    history[a.id] = h;
  }
  const fxHistory = {} as Record<Currency, number[]>;
  const fx = {} as Record<Currency, number>;
  (Object.keys(BASE_FX) as Currency[]).forEach((c) => {
    let v = BASE_FX[c];
    const h: number[] = [];
    for (let i = 0; i < 20; i++) {
      v = v * (1 + 0.006 * randn());
      h.push(v);
    }
    // o Real começa valendo 1 (é a referência do saldo), mas oscila frente às outras moedas como qualquer moeda
    if (c === 'BRX') { const k = 1 / v; h.forEach((x, i) => (h[i] = x * k)); v = 1; }
    fx[c] = v;
    fxHistory[c] = h;
  });
  return { prices, open: { ...prices }, history, fx, fxOpen: { ...fx }, fxHistory, selic: 10.5, inflation: 4.5, demandMod: 0 };
};

function round(v: number, base: number) {
  if (base > 1000) return Math.round(v);
  return Math.round(v * 100) / 100;
}

const initialJourney = (): JourneyState => ({ step: 0, started: false, done: false, cotasBought: 0, explanations: {} });

const freshWorld = (profile: Profile, mode: JourneyMode, track: Track = 'internacional'): GameState => ({
  started: true,
  profile,
  mode,
  track,
  homeRate: 1,
  homeCountry: undefined,
  homeNation: undefined,
  city: undefined,
  guideDone: [],
  countryDone: {},
  country: DEFAULT_COUNTRY,
  day: 1,
  cash: 5000,
  fxBalance: Object.fromEntries(Object.keys(BASE_FX).map((c) => [c, 0])) as Record<Currency, number>,
  transactions: [{ id: uid(), day: 1, description: 'Saldo inicial fictício do Invest World', amount: 5000, category: 'premio' }],
  positions: {},
  fixedIncome: [],
  cotaHoldings: [],
  company: null,
  otherCompanies: [],
  seenQuestions: [],
  learned: [],
  ownedLots: [],
  tutorialDone: false,
  cotaMarket: [...NPC_COTA_COMPANIES, ...INTL_COTA_COMPANIES, ...CITY_COTA_COMPANIES].map((c) => ({ ...c, history: seedHistory(c.price), shareholders: [...c.shareholders] })),
  goals: [],
  budget: null,
  purchases: [],
  xp: 0,
  achievements: [],
  missionsDone: [],
  completedLessons: [],
  quizResults: {},
  topicsRead: [],
  visited: [],
  appsOpened: [],
  simulatorsUsed: [],
  market: initialMarket(),
  news: [
    { id: uid(), day: 1, title: 'Bem-vindo ao Invest World!', body: 'Todos os valores e ativos são fictícios, parte de uma simulação educacional. Nenhuma operação aqui é um investimento real. O tempo passa rápido: cada dia dura cerca de 1 segundo, as cotações mudam todo dia e chegam cerca de 3 notícias por mês.', sectors: [], effect: {}, tone: 'neutro' },
  ],
  usedNews: [],
  ledger: [genesis()],
  tokensMinted: 0,
  preTest: null,
  postTest: null,
  journey: initialJourney(),
  scenarioDecisions: [],
  securityAnswers: {},
  lumeChat: [],
  settings: { narration: true, sound: true, reducedMotion: false, dayLength: 1, voiceVolume: 0.9, voiceRate: 1, voicePitch: 1.05, voiceLang: 'pt-BR', voiceName: '', lumeSpeaks: true, lumeReads: true, voiceOnV2: true, voiceOnV3: true },
  lastSaved: Date.now(),
});

function seedHistory(p: number) {
  const h: number[] = [];
  let v = p;
  for (let i = 0; i < 12; i++) {
    v = v * (1 + 0.02 * randn());
    h.push(Math.round(v * 100) / 100);
  }
  h.push(p);
  return h;
}

// ------------------------------------------------------------------
// Funções auxiliares de leitura
// ------------------------------------------------------------------

export const priceBRL = (s: Pick<GameState, 'market'>, assetId: string) => {
  const a = ASSET_MAP[assetId];
  const p = s.market.prices[assetId] ?? a.basePrice;
  return a.currency === 'BRL' ? p : p * s.market.fx[a.currency];
};

/**
 * Cotação do dia da moeda local de um país (quantos R$ vale 1 unidade).
 * Moedas que acompanham uma moeda internacional usam a cotação do mercado; as outras oscilam sozinhas.
 */
/** preço de referência e custo dos produtos seguem a economia da nação (renda × custo de vida) */
const scaleDef = <T extends { unitCost: number; refPrice: number }>(d: T, ec: { inc: number; cost: number }): T => ({ ...d, unitCost: Math.round(d.unitCost * ec.cost * 100) / 100, refPrice: Math.round(d.refPrice * ec.inc * 100) / 100 });

/** a moeda do ativo é a mesma que a cidade usa? Então se paga com o saldo comum, sem câmbio nem spread */
const isLocalCur = (s: GameState, cur?: string | null) => !!cur && currentNation(s).tie === cur;
const lrate = (s: GameState) => s.homeRate ?? 1;

export function localRateOf(s: Pick<GameState, 'market' | 'day'>, country: CountryId, cityId?: string): number {
  const nation = cityId && CITY_MAP[cityId] ? nationOfCity(CITY_MAP[cityId]) : nationOfCity(hubCity(country));
  return nationRate(s, nation);
}

export function nationRate(s: Pick<GameState, 'market' | 'day'>, nation: { sym: string; base: number; tie?: Currency; name: string }): number {
  if (nation.sym === 'R$') return s.market.fx.BRX ?? 1; // o Real também oscila frente às outras moedas
  if (nation.tie) return s.market.fx[nation.tie] ?? nation.base;
  const seed = nation.name.length * 1.7 + nation.name.charCodeAt(0) / 20;
  const d = s.day;
  return nation.base * (1 + 0.07 * Math.sin(d / 11 + seed) + 0.035 * Math.sin(d / 4.3 + seed * 2) + 0.015 * Math.sin(d * 1.3 + seed));
}

export const fxBid = (s: Pick<GameState, 'market'>, c: Currency) => s.market.fx[c] * (1 - FX_SPREAD / 2); // casa compra de você
export const fxAsk = (s: Pick<GameState, 'market'>, c: Currency) => s.market.fx[c] * (1 + FX_SPREAD / 2); // casa vende para você

export function companyValuation(c: Company) {
  const recent = c.history.slice(-7);
  const avgProfit = recent.length ? recent.reduce((a, d) => a + d.profit, 0) / recent.length : 0;
  const goods = productsOf(c).reduce((a, p) => a + (p.stock + (p.queue ?? 0)) * p.unitCost, 0);
  const point = c.point?.mode === 'proprio' ? c.point.value : 0;
  return Math.max(100, c.cash + goods + point + Math.max(0, avgProfit) * 45);
}

/** Quanto vale 1 unidade da moeda da cota em R$ (1 para cotas na moeda interna). */
export function cotaFx(s: GameState, h: CotaHolding): number {
  const cur = h.currency ?? s.cotaMarket.find((l) => l.id === h.companyId)?.currency;
  return cur ? s.market.fx[cur] : 1;
}

export function cotaPriceFor(s: GameState, h: CotaHolding, remoteListings: CotaListing[] = []) {
  if (h.remote) return remoteListings.find((l) => l.id === h.companyId)?.price ?? h.avgPrice;
  return s.cotaMarket.find((l) => l.id === h.companyId)?.price ?? h.avgPrice;
}

export function portfolioBreakdown(s: GameState, remoteListings: CotaListing[] = []) {
  const acoes = Object.entries(s.positions).reduce((sum, [id, p]) => {
    const a = ASSET_MAP[id];
    return a && (a.kind === 'acao' || a.kind === 'bdr') ? sum + p.qty * priceBRL(s, id) : sum;
  }, 0);
  const fundos = Object.entries(s.positions).reduce((sum, [id, p]) => {
    const a = ASSET_MAP[id];
    return a && (a.kind === 'etf' || a.kind === 'fii') ? sum + p.qty * priceBRL(s, id) : sum;
  }, 0);
  const rendaFixa = s.fixedIncome.reduce((sum, h) => {
    const d = FI_MAP[h.defId];
    return sum + (d.currency ? h.value * s.market.fx[d.currency] : h.value);
  }, 0);
  const moedas = (Object.keys(s.fxBalance) as Currency[]).reduce((sum, c) => sum + s.fxBalance[c] * fxBid(s, c), 0) + (s.homeCash ?? 0);
  const cotas = s.cotaHoldings.reduce((sum, h) => sum + h.qty * cotaPriceFor(s, h, remoteListings) * cotaFx(s, h), 0);
  const companyWorth = (c: Company) => (c.ipo ? c.ipo.ownerShares * c.ipo.price * (c.ipo.currency ? s.market.fx[c.ipo.currency] : 1) : c.cotasEnabled ? c.ownerCotas * c.cotaPrice : companyValuation(c));
  const empresa = (s.company ? companyWorth(s.company) : 0) + (s.otherCompanies ?? []).reduce((a, c) => a + companyWorth(c), 0);
  const metas = s.goals.reduce((sum, g) => sum + g.saved, 0);
  const caixa = s.cash;
  const imoveis = (s.ownedLots ?? []).reduce((sum, l) => sum + lotValue(l.price, l.boughtDay, s.day), 0);
  const total = acoes + fundos + rendaFixa + moedas + cotas + empresa + metas + caixa + imoveis;
  return { caixa, acoes, fundos, rendaFixa, moedas, cotas, empresa, imoveis, metas, total };
}

// ------------------------------------------------------------------
// Store
// ------------------------------------------------------------------

type Result = { ok: boolean; msg: string };
const ok = (msg: string): Result => ({ ok: true, msg });
const fail = (msg: string): Result => ({ ok: false, msg });

export interface GameActions {
  newWorld: (mode: JourneyMode, track?: Track) => void;
  /** Novo Invest Games: tudo do zero (teste, perfil de investidor, guias…), menos idioma/voz e o avatar */
  freshStart: () => void;
  setTrack: (t: Track) => void;
  completeActivity: (id: string, xp: number, best: boolean) => void;
  markGuide: (id: string) => void;
  setGuideOff: (off: boolean) => void;
  setTutorialDone: (v: boolean) => void;
  setInvestor: (inv: InvestorSetup) => void;
  setProfile: (p: Profile) => void;
  setMode: (m: JourneyMode) => void;
  setCountry: (c: CountryId) => void;
  setCity: (id: string) => void;
  tick: (days?: number) => NewsItem | null;
  addXp: (n: number) => void;
  /** registra o resultado de uma fase do Escape Room; paga só pelas estrelas novas. Retorna o prêmio em moeda local. */
  completeEscape: (id: string, stars: number, score: number) => { xp: number; local: number };
  award: (id: string) => boolean;
  completeMission: (id: string, xp: number) => void;
  completeLesson: (id: string, res: QuizResult) => void;
  markTopic: (id: string) => void;
  markVisit: (id: string) => void;
  markApp: (id: string) => void;
  unlockPart2: () => void;
  markDlg: (id: string) => void;
  pendCoin: (key: string) => void;
  takeCoin: (key: string) => void;
  earnGame: (n: number) => void;
  markSimulator: (id: string) => void;
  tx: (description: string, amount: number, category: TxCategory) => void;
  buyItem: (itemId: string, store: string, price: number, essential: boolean, cheapest: boolean) => Result;
  saveBudget: (b: BudgetPlan) => void;
  addGoal: (name: string, target: number, icon: string) => void;
  contributeGoal: (id: string, amount: number) => Result;
  withdrawGoal: (id: string) => void;
  investFixed: (defId: string, amount: number) => Result;
  redeemFixed: (holdingId: string) => Result;
  buyAsset: (id: string, qty: number) => Result;
  sellAsset: (id: string, qty: number) => Result;
  convert: (from: 'BRL' | Currency, to: 'BRL' | Currency, amount: number) => Result;
  createCompany: (name: string, segment: Segment, locationId: string, capital: number, color: string, productName?: string, production?: ProductionMode, custom?: CustomProduct, point?: { mode: PointMode; lotId?: string }, extras?: { name: string; production: ProductionMode; custom?: CustomProduct }[]) => Result;
  /** edita um produto: nome, custo do fornecedor e preço de referência do mercado */
  updateProduct: (productId: string, patch: { name?: string; baseCost?: number; refPrice?: number }) => Result;
  buyLot: (id: string) => Result;
  /** no exterior: troca moeda local por R$ (true) ou R$ por moeda local (false); valor em R$ internos */
  exchangeHome: (buy: boolean, amount: number) => Result;
  /** compra um importado pagando com a moeda local (com câmbio) ou com saldo na moeda de origem (sem câmbio) */
  buyImported: (name: string, currency: Currency, price: number, payWith: 'local' | 'fx') => Result;
  sellLot: (id: string) => Result;
  /** compra o ponto que a empresa ativa aluga (deixa de pagar aluguel) */
  buyCompanyPoint: () => Result;
  /** troca o produto ou o modo de produção da empresa ativa */
  setProductSetup: (productName: string, production: ProductionMode, productId?: string) => Result;
  setProductPrice: (price: number, productId?: string) => void;
  /** fornecedor: compra e recebe na hora · fabricação própria: paga a matéria-prima e entra na fila da fábrica */
  restock: (qty: number, productId?: string) => Result;
  addProduct: (productName: string, production: ProductionMode, custom?: CustomProduct) => Result;
  removeProduct: (productId: string) => Result;
  expandFactory: (productId: string) => Result;
  buyUpgrade: (id: string) => Result;
  moveToCompany: (amount: number) => Result;
  withdrawFromCompany: (amount: number) => Result;
  configureCotas: (total: number, ownerKeep: number, price: number) => Result;
  /** recolhe cotas que ainda estão à venda (não vendidas) de volta para o dono */
  withdrawOfferedCotas: (qty: number) => Result;
  /** desfaz a tokenização: recompra todas as cotas de outros sócios e volta a ter 100% */
  untokenizeCompany: () => Result;
  /** fecha o capital: recompra as ações em circulação (com prêmio) e sai da Bolsa */
  delistCompany: () => Result;
  /** vende a empresa inteira (sua parte) e recebe o valor */
  sellWholeCompany: () => Result;
  distributeResults: (amount: number) => { ok: boolean; msg: string; perCota: number };
  /** Dono: processa compra de cotas feita por outro jogador (P2P). */
  ownerSellCotas: (buyerId: string, buyerName: string, qty: number) => { ok: boolean; reason?: string; price: number };
  /** Dono: recompra cotas de outro jogador (P2P). */
  ownerBuyBackCotas: (sellerId: string, qty: number) => { ok: boolean; reason?: string; price: number };
  /** Comprador: registra cotas compradas de outro jogador. */
  recordRemoteBuy: (listing: CotaListing, qty: number, price: number) => void;
  recordRemoteSell: (companyId: string, qty: number, price: number) => void;
  receiveDividend: (companyName: string, amount: number) => void;
  buyNpcCota: (companyId: string, qty: number) => Result;
  switchCompany: (id: string) => void;
  markQuestions: (ids: string[]) => void;
  addLearned: (f: LearnedFact) => void;
  /** abre capital; em Investimento Internacional dá para listar as ações em moeda estrangeira (price é nessa moeda) */
  ipoCompany: (ticker: string, totalShares: number, sellShares: number, price: number, currency?: Currency) => Result;
  /** muda quantas ações o dono mantém: qty > 0 vende na Bolsa, qty < 0 recompra */
  adjustOwnerShares: (qty: number) => Result;
  sellNpcCota: (companyId: string, qty: number) => Result;
  canAfford: (amount: number) => boolean;
  addBlock: (data: string) => void;
  tamperBlock: (index: number, data: string) => void;
  repairChain: () => void;
  mintDemoToken: (label: string) => void;
  pushNews: (t: NewsTemplate) => NewsItem;
  savePreTest: (r: TestResult) => void;
  savePostTest: (r: TestResult) => void;
  setJourney: (j: Partial<JourneyState>) => void;
  resetJourney: () => void;
  addScenarioDecision: (id: string, choice: string) => void;
  answerSecurity: (id: string, correct: boolean) => void;
  addChat: (m: Omit<ChatMessage, 'id' | 'ts'>) => void;
  clearChat: () => void;
  setSettings: (s: Partial<GameState['settings']>) => void;
  hardReset: () => void;
  importSave: (s: Partial<GameState>) => void;
}

const DEFAULT_PROFILE: Profile = { name: 'Jogador(a)', avatar: { ...DEFAULT_AVATAR } };

export const useGame = create<GameState & GameActions>()(
  persist(
    (set, get) => ({
      ...freshWorld(DEFAULT_PROFILE, 'completa'),
      started: false,

      setTutorialDone: (v) => set({ tutorialDone: v }),
      setInvestor: (inv) => set({ investor: inv }),
      exchangeHome: (buy, amount) => {
        const s = get();
        const home = homeNationOf(s);
        if (currentNation(s).name === home.name) return fail('Aqui a moeda local já é a da sua casa.');
        if (amount <= 0) return fail('Escolha um valor.');
        const hr = nationRate(s, home); // R$ por 1 unidade da moeda da casa
        const homeFmt = (v: number) => `${home.sym} ${(v / hr).toFixed(2)}`;
        if (buy) {
          if (s.cash < amount) return fail('Saldo insuficiente.');
          const got = Math.round(amount * (1 - FX_SPREAD) * 100) / 100;
          set({ cash: s.cash - amount, homeCash: (s.homeCash ?? 0) + got });
          get().tx(`Câmbio: comprou ${homeFmt(got)}`, -amount * FX_SPREAD, 'cambio');
          return ok(`Você comprou ${homeFmt(got)} (spread de ${(FX_SPREAD * 100).toFixed(0)}%).`);
        }
        if ((s.homeCash ?? 0) < amount) return fail(`Você não tem esse tanto de ${home.sym}.`);
        const got = Math.round(amount * (1 - FX_SPREAD) * 100) / 100;
        set({ cash: s.cash + got, homeCash: (s.homeCash ?? 0) - amount });
        get().tx(`Câmbio: vendeu ${homeFmt(amount)}`, -amount * FX_SPREAD, 'cambio');
        return ok(`Câmbio feito: seus ${home.sym} viraram moeda local.`);
      },
      buyImported: (name, currency, price, payWith) => {
        const s = get();
        if (payWith === 'fx') {
          if ((s.fxBalance[currency] ?? 0) < price) return fail('Saldo insuficiente nessa moeda. Compre a moeda no Câmbio ou pague com a moeda local.');
          set({ fxBalance: { ...s.fxBalance, [currency]: s.fxBalance[currency] - price }, purchases: [...s.purchases, { itemId: name, store: 'Importados', price: price * s.market.fx[currency], essential: false, cheapest: true, day: s.day }].slice(-100) });
          get().tx(`Importado pago em moeda estrangeira: ${name}`, 0, 'compra');
          return ok(`Comprado com seu saldo na moeda de origem: sem pagar câmbio de novo!`);
        }
        // na cidade cuja moeda é a do produto, não há câmbio (nem spread)
        const same = currentNation(s).tie === currency;
        return get().buyItem(name, 'Importados', price * (same ? s.market.fx[currency] : fxAsk(s, currency)), false, false);
      },
      buyLot: (id) => {
        const s = get();
        const lot = LOT_MAP[id];
        if (!lot) return fail('Terreno não encontrado.');
        if ((s.ownedLots ?? []).some((x) => x.id === id)) return fail('Esse terreno já é seu.');
        if (s.mode === 'completa' && !s.journey.done && levelFromXp(s.xp) < lotLevel(lot.street)) return fail(`Os lotes da ${lot.street} liberam no nível ${lotLevel(lot.street)}. Continue aprendendo para ganhar XP!`);
        const fee = Math.round(lot.price * 0.04 * 100) / 100; // escritura e registro
        if (s.cash < lot.price + fee) return fail(`Você precisa de ${money((lot.price + fee))} (terreno + ${money(fee)} de escritura e registro).`);
        set({ cash: s.cash - lot.price - fee, ownedLots: [...(s.ownedLots ?? []), { id, price: lot.price, boughtDay: s.day }] });
        get().tx(`Compra de terreno (${lot.street})`, -lot.price, 'investimento');
        get().tx('Escritura e registro do imóvel', -fee, 'investimento');
        get().addBlock(`TERRENO_COMPRADO ${id} preco=${lot.price}`);
        return ok(`O terreno na ${lot.street} é seu! Pagou ${money(fee)} de escritura e registro. Agora você pode construir a sede de uma empresa nele.`);
      },
      sellLot: (id) => {
        const s = get();
        const own = (s.ownedLots ?? []).find((x) => x.id === id);
        if (!own) return fail('Esse terreno não é seu.');
        if ([s.company, ...(s.otherCompanies ?? [])].some((c) => c?.point?.lotId === id)) return fail('Há uma empresa sua nesse terreno. Venda a empresa antes.');
        const v = lotValue(own.price, own.boughtDay, s.day);
        const fee = Math.round(v * LOT_SALE_FEE * 100) / 100;
        set({ cash: s.cash + v - fee, ownedLots: (s.ownedLots ?? []).filter((x) => x.id !== id) });
        get().tx(`Venda de terreno`, v - fee, 'resgate');
        return ok(`Terreno vendido por ${money(v)} (comissão do corretor: ${money(fee)}).`);
      },
      buyCompanyPoint: () => {
        const s = get();
        const c = s.company;
        if (!c) return fail('Sem empresa.');
        if (c.point?.mode === 'proprio') return fail('O ponto desta empresa já é próprio.');
        const loc = LOCATIONS.find((l) => l.id === c.location) ?? LOCATIONS[1];
        if (c.cash < loc.buyPrice) return fail(`O caixa da empresa precisa de ${money(loc.buyPrice)} para comprar o ponto.`);
        set({ company: { ...c, cash: c.cash - loc.buyPrice, point: { mode: 'proprio', value: loc.buyPrice }, decisions: [...c.decisions, { day: s.day, text: `Comprou o ponto em ${loc.name}: acabou o aluguel.` }].slice(-60) } });
        return ok(`Ponto comprado! A empresa não paga mais aluguel, só IPTU e manutenção (${Math.round(OWN_POINT_UPKEEP * 100)}% do antigo aluguel).`);
      },
      // Versão Glina: só a jornada curta e só o investimento internacional
      newWorld: () => {
        const mode: JourneyMode = 'compacta';
        const track: Track = 'internacional';
        const profile = get().profile;
        // as preferências (idioma, voz, tamanho do texto…) acompanham a pessoa, não a partida
        set({ ...freshWorld(profile, mode, track), settings: get().settings, lumeChat: [] });
      },
      freshStart: () => {
        const fresh = freshWorld(get().profile, 'compacta', 'internacional');
        const clear: Record<string, unknown> = {};
        for (const [k, v] of Object.entries(get())) if (typeof v !== 'function' && !(k in fresh) && k !== 'settings') clear[k] = undefined;
        set({ ...clear, ...fresh, settings: get().settings, lumeChat: [], dlgSeen: [], started: false } as Partial<GameState>);
      },
      setTrack: (track) => set({ track }),
      completeActivity: (id, xp, best) => {
        const s = get();
        if (s.countryDone?.[id] !== undefined) return;
        set({ countryDone: { ...(s.countryDone ?? {}), [id]: best }, xp: s.xp + (best ? xp : Math.round(xp / 2)) });
      },
      markGuide: (id) => set((s) => ((s.guideDone ?? []).includes(id) ? s : { guideDone: [...(s.guideDone ?? []), id] })),
      setGuideOff: (off) => set({ guideOff: off }),
      setProfile: (p) => set({ profile: p }),
      setMode: (m) => set({ mode: m }),
      setCountry: (country) => get().setCity(hubCity(country).id),
      setCity: (cityId) => {
        const s = get();
        const city = CITY_MAP[cityId];
        if (!city) return;
        const nation = nationOfCity(city);
        const country = nation.theme;
        if (nation.name === homeNationOf({ country: s.country, homeNation: s.homeNation, homeCountry: s.homeCountry }).name && (s.homeCash ?? 0) > 0) {
          // de volta para casa: o R$ guardado volta a ser dinheiro comum
          set({ cash: s.cash + (s.homeCash ?? 0), homeCash: 0 });
        }
        // a primeira cidade escolhida define a nação de casa
        if (!get().homeCountry) set({ homeCountry: country, homeNation: nation.name, ...(s.started && !s.journey?.done ? { cash: Math.round(get().cash * econOf(nation.name).inc * 100) / 100 } : {}) });
        const cashNow = get().cash;
        const prevNation = s.country ? currentNation(s) : null;
        if (s.started && s.homeCountry && prevNation && prevNation.name !== nation.name && cashNow > 0) {
          // viajar troca o dinheiro para a moeda local da nova cidade, com custo de câmbio
          const fee = Math.round(cashNow * 0.01 * 100) / 100;
          set({ country, city: cityId, cash: cashNow - fee });
          const rate = nationRate(s, nation);
          const cross = nationRate(s, prevNation) / rate;
          get().tx(`Câmbio na viagem para ${city.name}: 1 ${prevNation.sym} = ${cross.toFixed(cross < 0.1 ? 4 : 3)} ${nation.sym}. Todo o seu dinheiro foi convertido (taxa de 1%).`, -fee, 'cambio');
        } else set({ country, city: cityId });
        const g = get();
        // a moeda da casa vira a da cidade: a cotação é travada na chegada, então o seu saldo e o seu patrimônio
        // na moeda local ficam fixos; o que oscila é o câmbio com as outras moedas
        if (!prevNation || prevNation.name !== nation.name || !g.homeRate) set({ homeRate: nationRate(g, nation) });
        setLocalCurrency(nation.sym, get().homeRate ?? 1, nation.tie ?? null, nation.curName);
      },

      tick: (days = 1) => {
        let lastNews: NewsItem | null = null;
        for (let i = 0; i < days; i++) {
          const n = simulateDay(set, get);
          if (n) lastNews = n;
        }
        return lastNews;
      },

      addXp: (n) => set((s) => ({ xp: s.xp + n })),
      completeEscape: (id, stars, score) => {
        const s = get();
        const prev = s.escape?.[id] ?? { stars: 0, best: 0, plays: 0 };
        const gain = Math.max(0, stars - prev.stars);
        const xp = gain * 25 + (prev.plays === 0 ? 15 : 0);
        const local = gain * Math.round(180 * econOf(currentNation(s).name).inc);
        const amount = local * localRate();
        set({
          escape: { ...(s.escape ?? {}), [id]: { stars: Math.max(prev.stars, stars), best: Math.max(prev.best, score), plays: prev.plays + 1 } },
          xp: s.xp + xp,
          cash: s.cash + amount,
          ...(amount > 0 ? { transactions: [{ id: uid(), day: s.day, description: `Prêmio do Escape Room (${id})`, amount, category: 'premio' as const }, ...s.transactions].slice(0, 300) } : {}),
        });
        return { xp, local };
      },
      award: (id) => {
        if (get().achievements.includes(id)) return false;
        set((s) => ({ achievements: [...s.achievements, id], xp: s.xp + 50 }));
        return true;
      },
      completeMission: (id, xp) => {
        if (get().missionsDone.includes(id)) return;
        set((s) => ({ missionsDone: [...s.missionsDone, id], xp: s.xp + xp }));
      },
      completeLesson: (id, res) => {
        const s = get();
        const first = !s.completedLessons.includes(id);
        set({
          completedLessons: first ? [...s.completedLessons, id] : s.completedLessons,
          quizResults: { ...s.quizResults, [id]: res },
          xp: s.xp + (first ? 60 : 0) + res.correct * 10,
        });
      },
      markTopic: (id) => {
        if (get().topicsRead.includes(id)) return;
        set((s) => ({ topicsRead: [...s.topicsRead, id], xp: s.xp + 5 }));
      },
      markVisit: (id) => {
        if (get().visited.includes(id)) return;
        set((s) => ({ visited: [...s.visited, id], xp: s.xp + 10 }));
      },
      earnGame: (n) => set((s) => ({ cash: s.cash + n, earned: (s.earned ?? 0) + n })),
      pendCoin: (key) => set((s) => ((s.coinsTaken ?? []).includes(key) || (s.coinsPending ?? []).includes(key) ? s : { coinsPending: [...(s.coinsPending ?? []), key] })),
      takeCoin: (key) => set((s) => ({ coinsPending: (s.coinsPending ?? []).filter((k) => k !== key), coinsTaken: (s.coinsTaken ?? []).includes(key) ? s.coinsTaken : [...(s.coinsTaken ?? []), key] })),
      markDlg: (id) => set((s) => ((s.dlgSeen ?? []).includes(id) ? s : { dlgSeen: [...(s.dlgSeen ?? []), id] })),
      unlockPart2: () => set((s) => (s.part2Unlocked ? s : { part2Unlocked: true, xp: s.xp + 100 })),
      markApp: (id) => {
        if (get().appsOpened.includes(id)) return;
        set((s) => ({ appsOpened: [...s.appsOpened, id] }));
      },
      markSimulator: (id) => {
        if (get().simulatorsUsed.includes(id)) return;
        set((s) => ({ simulatorsUsed: [...s.simulatorsUsed, id], xp: s.xp + 5 }));
      },

      tx: (description, amount, category) =>
        set((s) => ({
          transactions: [{ id: uid(), day: s.day, description, amount, category }, ...s.transactions].slice(0, 300),
        })),

      canAfford: (amount) => get().cash >= amount - 1e-9,

      buyItem: (itemId, store, price, essential, cheapest) => {
        const s = get();
        if (s.cash < price) return fail('Saldo insuficiente. Que tal revisar o orçamento?');
        set({
          cash: s.cash - price,
          purchases: [...s.purchases, { itemId, store, price, essential, cheapest, day: s.day }].slice(-100),
        });
        get().tx(`Compra: ${itemId} em ${store}`, -price, 'compra');
        return ok('Compra realizada!');
      },

      saveBudget: (b) => set({ budget: b }),

      addGoal: (name, target, icon) =>
        set((s) => ({ goals: [...s.goals, { id: uid(), name, target, saved: 0, createdDay: s.day, icon }] })),
      contributeGoal: (id, amount) => {
        const s = get();
        if (amount <= 0) return fail('Informe um valor positivo.');
        if (s.cash < amount) return fail('Saldo insuficiente.');
        set({ cash: s.cash - amount, goals: s.goals.map((g) => (g.id === id ? { ...g, saved: g.saved + amount } : g)) });
        get().tx(`Guardado para meta`, -amount, 'meta');
        return ok('Valor guardado na meta!');
      },
      withdrawGoal: (id) => {
        const s = get();
        const g = s.goals.find((x) => x.id === id);
        if (!g) return;
        set({ cash: s.cash + g.saved, goals: s.goals.filter((x) => x.id !== id) });
        if (g.saved > 0) get().tx(`Resgate da meta ${g.name}`, g.saved, 'meta');
      },

      investFixed: (defId, amount) => {
        const s = get();
        const d = FI_MAP[defId];
        if (!d) return fail('Título não encontrado.');
        if (amount < d.minAmount) return fail(`Aplicação mínima: ${d.minAmount}.`);
        if (d.currency && isLocalCur(s, d.currency)) {
          if (s.cash < amount * lrate(s)) return fail('Saldo insuficiente.');
          set({
            cash: s.cash - amount * lrate(s),
            fixedIncome: [...s.fixedIncome, { id: uid(), defId, principal: amount, value: amount, startDay: s.day }],
          });
          get().tx(`Aplicação em ${d.name} (${amount.toFixed(2)} ${CURRENCY_SYMBOL[d.currency]}, moeda local)`, -amount * lrate(s), 'investimento');
          return ok('Aplicação realizada com a moeda local!');
        }
        if (d.currency) {
          if (s.fxBalance[d.currency] < amount) return fail(`Saldo insuficiente em ${CURRENCY_SYMBOL[d.currency]}. Converta no Câmbio primeiro.`);
          set({
            fxBalance: { ...s.fxBalance, [d.currency]: s.fxBalance[d.currency] - amount },
            fixedIncome: [...s.fixedIncome, { id: uid(), defId, principal: amount, value: amount, startDay: s.day }],
          });
          get().tx(`Aplicação em ${d.name} (${amount.toFixed(2)} ${CURRENCY_SYMBOL[d.currency]})`, 0, 'investimento');
          return ok('Aplicação realizada!');
        }
        if (s.cash < amount) return fail('Saldo insuficiente.');
        set({
          cash: s.cash - amount,
          fixedIncome: [...s.fixedIncome, { id: uid(), defId, principal: amount, value: amount, startDay: s.day }],
        });
        get().tx(`Aplicação em ${d.name}`, -amount, 'investimento');
        return ok('Aplicação realizada!');
      },
      redeemFixed: (holdingId) => {
        const s = get();
        const h = s.fixedIncome.find((x) => x.id === holdingId);
        if (!h) return fail('Aplicação não encontrada.');
        const d = FI_MAP[h.defId];
        const elapsed = s.day - h.startDay;
        if (elapsed < d.graceDays) return fail(`Carência: faltam ${d.graceDays - elapsed} dias para poder resgatar. Isso é liquidez baixa!`);
        // imposto simplificado sobre o ganho (educativo)
        const gain = Math.max(0, h.value - h.principal);
        const tax = d.taxFree ? 0 : gain * (elapsed < 180 ? 0.225 : elapsed < 360 ? 0.2 : 0.175);
        const net = h.value - tax;
        if (d.currency && isLocalCur(s, d.currency)) {
          set({ cash: s.cash + net * lrate(s), fixedIncome: s.fixedIncome.filter((x) => x.id !== holdingId) });
          get().tx(`Resgate de ${d.name} (${net.toFixed(2)} ${CURRENCY_SYMBOL[d.currency]}, moeda local)`, net * lrate(s), 'resgate');
        } else if (d.currency) {
          set({ fxBalance: { ...s.fxBalance, [d.currency]: s.fxBalance[d.currency] + net }, fixedIncome: s.fixedIncome.filter((x) => x.id !== holdingId) });
          get().tx(`Resgate de ${d.name} (${net.toFixed(2)} ${CURRENCY_SYMBOL[d.currency]})`, 0, 'resgate');
        } else {
          set({ cash: s.cash + net, fixedIncome: s.fixedIncome.filter((x) => x.id !== holdingId) });
          get().tx(`Resgate de ${d.name}${tax > 0 ? ` (IR simulado: ${tax.toFixed(2)})` : ''}`, net, 'resgate');
        }
        return ok(tax > 0 ? `Resgatado! Imposto simulado sobre o ganho: ${money(tax)}.` : 'Resgatado!');
      },

      buyAsset: (id, qty) => {
        const s = get();
        const a = ASSET_MAP[id];
        if (!a || a.kind === 'indice') return fail('Índices não são comprados diretamente: use um ETF que os acompanhe.');
        if (qty <= 0 || !Number.isInteger(qty)) return fail('Quantidade inválida.');
        const local = s.market.prices[id];
        const fee = tradeFee(local * qty); // taxa de negociação da Bolsa (emolumentos)
        if (a.currency !== 'BRL' && isLocalCur(s, a.currency)) {
          // é a moeda da cidade: paga com o saldo comum, pela cotação da casa
          const cost = local * qty + fee;
          const cashCost = cost * lrate(s);
          if (s.cash < cashCost) return fail('Saldo insuficiente.');
          const pos = s.positions[id] ?? { qty: 0, avgPrice: 0 };
          const brlPrice = priceBRL(s, id);
          set({
            cash: s.cash - cashCost,
            positions: { ...s.positions, [id]: { qty: pos.qty + qty, avgPrice: (pos.avgPrice * pos.qty + brlPrice * qty) / (pos.qty + qty) } },
          });
          get().tx(`Compra de ${qty} ${a.ticker} (${cost.toFixed(2)} ${CURRENCY_SYMBOL[a.currency]}, moeda local)`, -cashCost, 'investimento');
          return ok(`Compra de ${qty} ${a.ticker} realizada com a moeda local!`);
        }
        if (a.currency !== 'BRL') {
          const cost = local * qty + fee;
          if (s.fxBalance[a.currency] < cost) return fail(`Você precisa de ${cost.toFixed(2)} em ${CURRENCY_SYMBOL[a.currency]} fictícios. Converta no Centro de Câmbio.`);
          const pos = s.positions[id] ?? { qty: 0, avgPrice: 0 };
          const brlPrice = priceBRL(s, id);
          set({
            fxBalance: { ...s.fxBalance, [a.currency]: s.fxBalance[a.currency] - cost },
            positions: { ...s.positions, [id]: { qty: pos.qty + qty, avgPrice: (pos.avgPrice * pos.qty + brlPrice * qty) / (pos.qty + qty) } },
          });
          get().tx(`Compra de ${qty} ${a.ticker} (${cost.toFixed(2)} ${CURRENCY_SYMBOL[a.currency]})`, 0, 'investimento');
          return ok(`Compra de ${qty} ${a.ticker} realizada!`);
        }
        const cost = local * qty + fee;
        if (s.cash < cost) return fail('Saldo insuficiente.');
        const pos = s.positions[id] ?? { qty: 0, avgPrice: 0 };
        set({
          cash: s.cash - cost,
          positions: { ...s.positions, [id]: { qty: pos.qty + qty, avgPrice: (pos.avgPrice * pos.qty + local * qty) / (pos.qty + qty) } },
        });
        get().tx(`Compra de ${qty} ${a.ticker}`, -cost, 'investimento');
        return ok(`Compra de ${qty} ${a.ticker} realizada!`);
      },
      sellAsset: (id, qty) => {
        const s = get();
        const a = ASSET_MAP[id];
        const pos = s.positions[id];
        if (!pos || pos.qty < qty || qty <= 0) return fail('Você não tem essa quantidade.');
        const local = s.market.prices[id];
        const positions = { ...s.positions };
        if (pos.qty === qty) delete positions[id];
        else positions[id] = { ...pos, qty: pos.qty - qty };
        const net = local * qty - tradeFee(local * qty); // desconta a taxa de negociação da Bolsa
        if (a.currency !== 'BRL' && isLocalCur(s, a.currency)) {
          set({ positions, cash: s.cash + net * lrate(s) });
          get().tx(`Venda de ${qty} ${a.ticker} (${net.toFixed(2)} ${CURRENCY_SYMBOL[a.currency]}, moeda local, já sem a taxa da Bolsa)`, net * lrate(s), 'resgate');
        } else if (a.currency !== 'BRL') {
          set({ positions, fxBalance: { ...s.fxBalance, [a.currency]: s.fxBalance[a.currency] + net } });
          get().tx(`Venda de ${qty} ${a.ticker} (${net.toFixed(2)} ${CURRENCY_SYMBOL[a.currency]}, já sem a taxa da Bolsa)`, 0, 'resgate');
        } else {
          set({ positions, cash: s.cash + net });
          get().tx(`Venda de ${qty} ${a.ticker} (já sem a taxa da Bolsa)`, net, 'resgate');
        }
        return ok(`Venda de ${qty} ${a.ticker} realizada!`);
      },

      convert: (from, to, amount) => {
        const s = get();
        if (amount <= 0) return fail('Informe um valor.');
        if (from === to) return fail('Escolha moedas diferentes.');
        if (from === 'BRL' && to !== 'BRL') {
          if (s.cash < amount) return fail('Saldo insuficiente.');
          const got = amount / fxAsk(s, to);
          set({ cash: s.cash - amount, fxBalance: { ...s.fxBalance, [to]: s.fxBalance[to] + got } });
          get().tx(`Câmbio: comprou ${got.toFixed(2)} ${CURRENCY_SYMBOL[to]} a ${fxAsk(s, to).toFixed(4)}`, -amount, 'cambio');
          return ok(`Você recebeu ${got.toFixed(2)} ${CURRENCY_SYMBOL[to]} fictícios.`);
        }
        if (from !== 'BRL' && to === 'BRL') {
          if (s.fxBalance[from] < amount) return fail('Saldo insuficiente nessa moeda.');
          const got = amount * fxBid(s, from);
          set({ cash: s.cash + got, fxBalance: { ...s.fxBalance, [from]: s.fxBalance[from] - amount } });
          get().tx(`Câmbio: vendeu ${amount.toFixed(2)} ${CURRENCY_SYMBOL[from]} a ${fxBid(s, from).toFixed(4)}`, got, 'cambio');
          return ok(`Você recebeu R$ ${money(got)}.`);
        }
        // moeda estrangeira -> moeda estrangeira (passa pelo real, paga spread duas vezes)
        const f = from as Currency;
        const t = to as Currency;
        if (s.fxBalance[f] < amount) return fail('Saldo insuficiente nessa moeda.');
        const brl = amount * fxBid(s, f);
        const got = brl / fxAsk(s, t);
        set({ fxBalance: { ...s.fxBalance, [f]: s.fxBalance[f] - amount, [t]: s.fxBalance[t] + got } });
        get().tx(`Câmbio: ${amount.toFixed(2)} ${CURRENCY_SYMBOL[f]} → ${got.toFixed(2)} ${CURRENCY_SYMBOL[t]}`, 0, 'cambio');
        return ok(`Você recebeu ${money(got)} ${t}. Note: o spread foi cobrado duas vezes.`);
      },

      createCompany: (name, segment, locationId, capital, color, productName, production = 'fornecedor', custom, point, extras = []) => {
        const s = get();
        const seg = SEGMENT_MAP[segment];
        if (custom && !custom.name.trim()) return fail('Dê um nome ao seu produto ou serviço.');
        const ec = econOf(currentNation(s).name);
        const prod = scaleDef(custom ? customProductDef(custom) : PRODUCTS[segment]?.find((p) => p.name === productName) ?? { name: productName?.trim() || seg.product, unitCost: seg.unitCost, refPrice: seg.refPrice, demand: 1 }, ec);
        const mode = PRODUCTION[production];
        const unitCost = Math.round(prod.unitCost * mode.costMult * 100) / 100;
        const pm: PointMode = point?.mode ?? 'aluguel';
        const lot = pm === 'terreno' ? LOT_MAP[point?.lotId ?? ''] : null;
        if (pm === 'terreno') {
          if (!lot || !(s.ownedLots ?? []).some((x) => x.id === lot.id)) return fail('Escolha um terreno que seja seu.');
          if ([s.company, ...(s.otherCompanies ?? [])].some((c) => c?.point?.lotId === lot.id)) return fail('Já existe uma empresa sua nesse terreno.');
        }
        const loc = LOCATIONS.find((l) => l.id === (pm === 'terreno' ? 'bairro' : locationId)) ?? LOCATIONS[1];
        const pointCost = pm === 'aluguel' ? loc.cost : pm === 'proprio' ? loc.buyPrice : BUILD_COST;
        const extraDefs = extras.slice(0, FACTORY.maxProducts - 1).map((x) => {
          if (x.custom && !x.custom.name.trim()) return null;
          const def = scaleDef(x.custom ? customProductDef(x.custom) : PRODUCTS[segment]?.find((p) => p.name === x.name) ?? { name: x.name.trim() || seg.product, unitCost: seg.unitCost, refPrice: seg.refPrice, demand: 0.9 }, ec);
          const m = PRODUCTION[x.production];
          return { def, m, production: x.production, custom: !!x.custom, unitCost: Math.round(def.unitCost * m.costMult * 100) / 100 };
        });
        if (extraDefs.some((x) => x === null)) return fail('Dê um nome a cada produto ou serviço extra.');
        const ex = extraDefs as NonNullable<(typeof extraDefs)[number]>[];
        if (new Set([prod.name.toLowerCase(), ...ex.map((x) => x.def.name.toLowerCase())]).size !== ex.length + 1) return fail('Há produtos repetidos: cada um precisa de um nome diferente.');
        const extraSetup = ex.reduce((a, x) => a + x.m.setup, 0);
        const total = capital + pointCost + mode.setup + extraSetup;
        if (capital < 500) return fail(`Capital social mínimo: ${money(500)}.`);
        if (s.cash < total) return fail(`Você precisa de ${total.toFixed(0)} (capital + ${pm === 'aluguel' ? 'luvas do ponto' : pm === 'proprio' ? 'compra do ponto' : 'construção no terreno'}${mode.setup ? ' + equipamentos' : ''}).`);
        const initialStock = Math.min(40, Math.floor((capital * 0.4) / Math.max(0.5, unitCost)));
        const company: Company = {
          id: `p-${uid()}`,
          name: name.trim() || 'Minha Empresa',
          segment,
          location: loc.id,
          color,
          product: { id: 'p1', name: prod.name, unitCost, price: prod.refPrice, stock: initialStock, production, demand: prod.demand, refPrice: prod.refPrice, ...(custom ? { custom: true } : {}), ...(production === 'propria' ? { queue: 0, capacity: FACTORY.capacity } : {}) },
          cash: capital - initialStock * unitCost,
          upgrades: [],
          history: [],
          createdDay: s.day,
          decisions: [{ day: s.day, text: `Empresa criada em ${loc.name} com capital social de ${capital}, vendendo ${prod.name} (${mode.label.toLowerCase()}).` }],
          cotasEnabled: false,
          totalCotas: 100,
          ownerCotas: 100,
          offered: 0,
          cotaPrice: 0,
          cotaHistory: [],
          shareholders: [],
          bornIn: currentNation(s).name,
          point: pm === 'aluguel' ? { mode: 'aluguel', value: 0 } : { mode: 'proprio', value: pm === 'proprio' ? loc.buyPrice : BUILD_COST, ...(lot ? { lotId: lot.id } : {}) },
        };
        company.products = [
          company.product,
          ...ex.map((x, i) => ({ id: `p${i + 2}`, name: x.def.name, unitCost: x.unitCost, price: x.def.refPrice, refPrice: x.def.refPrice, stock: 0, production: x.production, demand: x.def.demand, ...(x.custom ? { custom: true } : {}), ...(x.production === 'propria' ? { queue: 0, capacity: FACTORY.capacity } : {}) })),
        ];
        if (ex.length) company.decisions = [{ day: s.day, text: `Catálogo inicial: ${company.products.map((p) => p.name).join(', ')}.` }, ...company.decisions];
        set({ cash: s.cash - total, company, otherCompanies: s.company ? [...(s.otherCompanies ?? []), s.company] : s.otherCompanies ?? [] });
        get().tx(`Capital social da empresa ${company.name}`, -capital, 'empresa');
        get().tx(pm === 'aluguel' ? `Luvas do ponto alugado: ${loc.name}` : pm === 'proprio' ? `Compra do ponto: ${loc.name}` : `Construção da sede no terreno (${lot!.street})`, -pointCost, 'empresa');
        if (mode.setup + extraSetup) get().tx(`Equipamentos para fabricação própria`, -(mode.setup + extraSetup), 'empresa');
        get().addBlock(`EMPRESA_CRIADA ${company.name} capital=${capital}`);
        return ok('Empresa criada! Defina preços e abasteça o estoque.');
      },
      setProductPrice: (price, productId) => {
        const c = get().company;
        if (!c) return;
        const list = productsOf(c);
        const id = productId ?? list[0].id;
        const p = list.find((x) => x.id === id);
        if (!p) return;
        const v = Math.max(0.5, price);
        set({
          company: {
            ...withProducts(c, list.map((x) => (x.id === id ? { ...x, price: v } : x))),
            decisions: [...c.decisions, { day: get().day, text: `Preço de ${p.name} alterado para ${money(v)}.` }].slice(-60),
          },
        });
      },
      restock: (qty, productId) => {
        const c = get().company;
        if (!c) return fail('Crie uma empresa primeiro.');
        const list = productsOf(c);
        const p = list.find((x) => x.id === (productId ?? list[0].id));
        if (!p) return fail('Produto não encontrado.');
        qty = Math.round(qty);
        if (qty <= 0) return fail('Escolha uma quantidade.');
        const cost = qty * p.unitCost;
        if (c.cash < cost) return fail('O caixa da empresa não tem dinheiro suficiente (capital de giro!). Transfira recursos ou venda mais.');
        if (p.production === 'propria') {
          const cap = p.capacity ?? FACTORY.capacity;
          const days = Math.ceil(((p.queue ?? 0) + qty) / cap);
          set({ company: { ...withProducts(c, list.map((x) => (x.id === p.id ? { ...x, queue: (x.queue ?? 0) + qty } : x))), cash: c.cash - cost, decisions: [...c.decisions, { day: get().day, text: `Comprou matéria-prima para fabricar ${qty} ${p.name}.` }].slice(-60) } });
          return ok(`Matéria-prima comprada (${money(cost)}). A fábrica produz ${cap} por dia: ${qty} unidades de ${p.name} ficam prontas em cerca de ${days} dia(s).`);
        }
        set({ company: { ...withProducts(c, list.map((x) => (x.id === p.id ? { ...x, stock: x.stock + qty } : x))), cash: c.cash - cost, decisions: [...c.decisions, { day: get().day, text: `Comprou ${qty} ${p.name} do fornecedor.` }].slice(-60) } });
        return ok(`O fornecedor entregou ${qty} unidades de ${p.name}.`);
      },
      addProduct: (productName, production, custom) => {
        const s = get();
        const c = s.company;
        if (!c) return fail('Crie uma empresa primeiro.');
        const list = productsOf(c);
        if (list.length >= FACTORY.maxProducts) return fail(`Limite de ${FACTORY.maxProducts} produtos por empresa.`);
        const name = productName.trim();
        if (!name) return fail('Dê um nome ao produto.');
        if (list.some((x) => x.name.toLowerCase() === name.toLowerCase())) return fail('Esse produto já está no seu catálogo.');
        const seg = SEGMENT_MAP[c.segment];
        const base = scaleDef(custom ? customProductDef({ ...custom, name }) : PRODUCTS[c.segment]?.find((p) => p.name === name) ?? { name, unitCost: seg.unitCost, refPrice: seg.refPrice, demand: 0.9 }, econOfBorn(c.bornIn));
        const mode = PRODUCTION[production];
        if (c.cash < mode.setup) return fail(`A empresa precisa de ${money(mode.setup)} no caixa para montar a fábrica deste produto.`);
        const unitCost = Math.round(base.unitCost * mode.costMult * 100) / 100;
        const prod = { id: `p${uid()}`, name, unitCost, price: base.refPrice, refPrice: base.refPrice, ...(custom ? { custom: true } : {}), stock: 0, production, demand: base.demand, ...(production === 'propria' ? { queue: 0, capacity: FACTORY.capacity } : {}) };
        set({ company: { ...withProducts(c, [...list, prod]), cash: c.cash - mode.setup, decisions: [...c.decisions, { day: s.day, text: `Novo produto: ${name} (${mode.label.toLowerCase()}).` }].slice(-60) } });
        if (mode.setup) get().tx(`Fábrica para ${name} (${c.name})`, 0, 'empresa');
        return ok(`${name} entrou no catálogo! ${production === 'propria' ? 'Compre matéria-prima para a fábrica começar a produzir.' : 'Compre estoque do fornecedor para começar a vender.'}`);
      },
      updateProduct: (productId, patch) => {
        const c = get().company;
        if (!c) return fail('Sem empresa.');
        const list = productsOf(c);
        const p = list.find((x) => x.id === productId);
        if (!p) return fail('Produto não encontrado.');
        const name = (patch.name ?? p.name).trim();
        if (!name) return fail('Dê um nome ao produto.');
        if (list.some((x) => x.id !== productId && x.name.toLowerCase() === name.toLowerCase())) return fail('Já existe outro produto com esse nome.');
        const mult = p.production === 'propria' ? PRODUCTION.propria.costMult : 1;
        const unitCost = patch.baseCost !== undefined ? Math.round(Math.max(0.1, patch.baseCost) * mult * 100) / 100 : p.unitCost;
        const refPrice = patch.refPrice !== undefined ? Math.max(0.2, patch.refPrice) : p.refPrice;
        const next = { ...p, name, unitCost, refPrice, custom: true };
        set({ company: { ...withProducts(c, list.map((x) => (x.id === productId ? next : x))), decisions: [...c.decisions, { day: get().day, text: `Personalizou o produto ${name}.` }].slice(-60) } });
        return ok(`${name} atualizado.`);
      },
      removeProduct: (productId) => {
        const c = get().company;
        if (!c) return fail('Sem empresa.');
        const list = productsOf(c);
        if (list.length <= 1) return fail('A empresa precisa de pelo menos um produto.');
        const p = list.find((x) => x.id === productId);
        if (!p) return fail('Produto não encontrado.');
        // liquida o estoque e a matéria-prima pela metade do custo
        const back = Math.round(((p.stock + (p.queue ?? 0)) * p.unitCost * 0.5) * 100) / 100;
        set({ company: { ...withProducts(c, list.filter((x) => x.id !== productId)), cash: c.cash + back, decisions: [...c.decisions, { day: get().day, text: `Tirou ${p.name} do catálogo (liquidação: ${money(back)}).` }].slice(-60) } });
        return ok(`${p.name} saiu do catálogo.${back ? ` O que sobrou foi liquidado por ${money(back)} (metade do custo).` : ''}`);
      },
      expandFactory: (productId) => {
        const c = get().company;
        if (!c) return fail('Sem empresa.');
        const list = productsOf(c);
        const p = list.find((x) => x.id === productId);
        if (!p || p.production !== 'propria') return fail('Só produtos de fabricação própria têm fábrica.');
        if (c.cash < FACTORY.expandCost) return fail(`O caixa precisa de ${money(FACTORY.expandCost)} para ampliar a fábrica.`);
        const cap = (p.capacity ?? FACTORY.capacity) + FACTORY.expandBy;
        set({ company: { ...withProducts(c, list.map((x) => (x.id === productId ? { ...x, capacity: cap } : x))), cash: c.cash - FACTORY.expandCost, decisions: [...c.decisions, { day: get().day, text: `Ampliou a fábrica de ${p.name} para ${cap}/dia.` }].slice(-60) } });
        return ok(`Fábrica ampliada: agora produz ${cap} ${p.name} por dia.`);
      },
      buyUpgrade: (id) => {
        const c = get().company;
        const u = UPGRADES.find((x) => x.id === id);
        if (!c || !u) return fail('Indisponível.');
        if (c.upgrades.includes(id)) return fail('Você já tem essa melhoria.');
        if (c.cash < u.cost) return fail('Caixa da empresa insuficiente. Reinvista lucros ou faça um aporte.');
        const list = productsOf(c).map((p) => (u.costCut ? { ...p, unitCost: Math.round(p.unitCost * (1 - u.costCut) * 100) / 100 } : p));
        set({ company: { ...withProducts(c, list), cash: c.cash - u.cost, upgrades: [...c.upgrades, id], decisions: [...c.decisions, { day: get().day, text: `Investiu em melhoria: ${u.name}.` }].slice(-60) } });
        return ok(`Melhoria "${u.name}" comprada!`);
      },
      moveToCompany: (amount) => {
        const s = get();
        if (!s.company) return fail('Sem empresa.');
        if (amount <= 0 || s.cash < amount) return fail('Saldo insuficiente.');
        set({ cash: s.cash - amount, company: { ...s.company, cash: s.company.cash + amount } });
        get().tx(`Aporte na empresa ${s.company.name}`, -amount, 'empresa');
        return ok('Aporte realizado.');
      },
      withdrawFromCompany: (amount) => {
        const s = get();
        if (!s.company) return fail('Sem empresa.');
        if (amount <= 0 || s.company.cash < amount) return fail('Caixa insuficiente.');
        const partners = (s.company.cotasEnabled && s.company.shareholders.length > 0) || (s.company.ipo && s.company.ipo.ownerShares < s.company.ipo.totalShares);
        set({ cash: s.cash + amount, company: { ...s.company, cash: s.company.cash - amount, decisions: [...s.company.decisions, { day: s.day, text: `Retirou ${money(amount)} do caixa só para o dono${partners ? ' (sem dividir com os sócios)' : ''}.` }].slice(-60) } });
        get().tx(`Retirada da empresa ${s.company.name}`, amount, 'empresa');
        return ok(partners ? 'Retirada feita. Atenção: os sócios não receberam nada, e o valor da empresa (e das cotas/ações deles) caiu.' : 'Retirada realizada.');
      },
      configureCotas: (total, ownerKeep, price) => {
        const s = get();
        const c = s.company;
        if (!c) return fail('Crie uma empresa primeiro.');
        if (c.cotasEnabled) {
          // apenas disponibilizar mais cotas do dono
          const extra = c.ownerCotas - ownerKeep;
          if (extra <= 0) return fail('Para disponibilizar mais cotas, mantenha menos com você.');
          set({ company: { ...c, ownerCotas: ownerKeep, offered: c.offered + extra, decisions: [...c.decisions, { day: s.day, text: `Disponibilizou mais ${extra} cotas.` }] } });
          get().addBlock(`COTAS_OFERTADAS ${c.name} +${extra}`);
          return ok(`${extra} cotas adicionais disponibilizadas.`);
        }
        if (total < 10 || total > 10000) return fail('Use entre 10 e 10.000 cotas.');
        if (ownerKeep < Math.ceil(total * 0.01) || ownerKeep > total) return fail('Quantidade do dono inválida.');
        if (price <= 0) return fail('Defina um valor inicial positivo.');
        set({
          company: {
            ...c,
            cotasEnabled: true,
            totalCotas: total,
            ownerCotas: ownerKeep,
            offered: total - ownerKeep,
            cotaPrice: price,
            cotaHistory: [price],
            shareholders: [],
            decisions: [...c.decisions, { day: s.day, text: `Tokenizou a empresa em ${total} cotas a ${money(price)}; manteve ${ownerKeep}.` }],
          },
          tokensMinted: s.tokensMinted + total,
        });
        get().addBlock(`TOKENIZACAO ${c.name} total=${total} dono=${ownerKeep} preco=${price}`);
        return ok('Cotas tokenizadas criadas e disponibilizadas no Mercado de Cotas!');
      },
      withdrawOfferedCotas: (qty) => {
        const s = get();
        const c = s.company;
        if (!c?.cotasEnabled) return fail('A empresa não está dividida em cotas.');
        const n = Math.min(Math.round(qty), c.offered);
        if (n <= 0) return fail('Não há cotas à venda para recolher.');
        set({ company: { ...c, offered: c.offered - n, ownerCotas: c.ownerCotas + n, decisions: [...c.decisions, { day: s.day, text: `Recolheu ${n} cotas que estavam à venda.` }].slice(-60) } });
        get().addBlock(`COTAS_RECOLHIDAS ${c.name} ${n}`);
        return ok(`${n} cotas voltaram para você. Agora você tem ${((c.ownerCotas + n) / c.totalCotas * 100).toFixed(1)}% da empresa.`);
      },
      untokenizeCompany: () => {
        const s = get();
        const c = s.company;
        if (!c?.cotasEnabled) return fail('A empresa não está dividida em cotas.');
        if (c.shareholders.some((h) => !h.id.startsWith('npc:') && h.id !== 'owner')) return fail('Há amigos (P2P) com cotas: recompre as cotas deles antes de desfazer a divisão.');
        const held = c.shareholders.reduce((a, h) => a + h.qty, 0);
        const cost = held * c.cotaPrice;
        if (s.cash < cost) return fail(`Para recomprar ${held} cotas dos outros sócios você precisa de ${money(cost)}.`);
        set({ cash: s.cash - cost, company: { ...c, cotasEnabled: false, ownerCotas: c.totalCotas, offered: 0, shareholders: [], decisions: [...c.decisions, { day: s.day, text: `Recomprou ${held} cotas e desfez a divisão em cotas.` }].slice(-60) } });
        if (cost > 0) get().tx(`Recompra de cotas de ${c.name}`, -cost, 'empresa');
        get().addBlock(`DESTOKENIZACAO ${c.name} recompra=${held}`);
        return ok(held ? `Você recomprou ${held} cotas por ${money(cost)} e voltou a ter 100% da empresa.` : 'A divisão em cotas foi desfeita: você tem 100% da empresa.');
      },
      delistCompany: () => {
        const s = get();
        const c = s.company;
        if (!c?.ipo) return fail('A empresa não está na Bolsa.');
        const ipo = c.ipo;
        const float = ipo.totalShares - ipo.ownerShares;
        const dr = ipo.currency ? s.market.fx[ipo.currency] : 1;
        const price = ipo.price * 1.1; // oferta de recompra costuma pagar um prêmio aos acionistas
        const value = float * price * dr;
        const fee = tradeFee(value) + EXCHANGE_FEES.listing * 0.5;
        if (s.cash < value + fee) return fail(`Para fechar o capital você precisa recomprar ${float} ações a ${money(price)} (+10% de prêmio) e pagar taxas: ${money((value + fee))}.`);
        const { ipo: _old, ...rest } = c;
        set({ cash: s.cash - value - fee, company: { ...rest, decisions: [...c.decisions, { day: s.day, text: `Fechou o capital: recomprou ${float} ações (${ipo.ticker}) e saiu da Bolsa.` }].slice(-60) } });
        get().tx(`Fechamento de capital de ${c.name} (recompra de ações + taxas)`, -(value + fee), 'empresa');
        get().addBlock(`FECHAMENTO_CAPITAL ${c.name} ${ipo.ticker}`);
        return ok(`${c.name} saiu da Bolsa. Você recomprou ${float} ações com 10% de prêmio e pagou ${money(fee)} de taxas.`);
      },
      sellWholeCompany: () => {
        const s = get();
        const c = s.company;
        if (!c) return fail('Você não tem uma empresa ativa.');
        const mine = c.ipo ? c.ipo.ownerShares * c.ipo.price * (c.ipo.currency ? s.market.fx[c.ipo.currency] : 1) : c.cotasEnabled ? c.ownerCotas * c.cotaPrice + (c.ownerCotas / c.totalCotas) * c.cash : companyValuation(c);
        const fee = mine * 0.03; // assessoria/corretagem da venda
        const others = s.otherCompanies ?? [];
        set({ cash: s.cash + mine - fee, company: others[0] ?? null, otherCompanies: others.slice(1) });
        get().tx(`Venda da empresa ${c.name} (já sem 3% de assessoria)`, mine - fee, 'empresa');
        get().addBlock(`VENDA_EMPRESA ${c.name} valor=${mine.toFixed(2)}`);
        return ok(`Você vendeu ${c.name} e recebeu ${money((mine - fee))} (taxa de assessoria: ${money(fee)}).`);
      },
      distributeResults: (amount) => {
        const s = get();
        const c = s.company;
        if (!c || !c.cotasEnabled) return { ok: false, msg: 'Tokenize a empresa antes.', perCota: 0 };
        if (amount <= 0 || c.cash < amount) return { ok: false, msg: 'Caixa insuficiente.', perCota: 0 };
        const perCota = amount / c.totalCotas;
        const ownerPart = perCota * c.ownerCotas;
        const holdersPart = perCota * c.shareholders.reduce((a, h) => a + h.qty, 0);
        // cotas ainda não vendidas não recebem: o valor delas permanece no caixa
        const paid = ownerPart + holdersPart;
        set({ cash: s.cash + ownerPart, company: { ...c, cash: c.cash - paid, decisions: [...c.decisions, { day: s.day, text: `Distribuiu ${money(perCota)} por cota.` }] } });
        get().tx(`Resultados distribuídos por ${c.name} (sua parte)`, ownerPart, 'empresa');
        get().addBlock(`DISTRIBUICAO ${c.name} por_cota=${perCota.toFixed(4)}`);
        return { ok: true, msg: `Distribuído: ${perCota.toFixed(2)} por cota.`, perCota };
      },
      ownerSellCotas: (buyerId, buyerName, qty) => {
        const s = get();
        const c = s.company;
        if (!c || !c.cotasEnabled) return { ok: false, reason: 'Empresa sem cotas.', price: 0 };
        if (qty <= 0 || qty > c.offered) return { ok: false, reason: `Só há ${c.offered} cotas disponíveis.`, price: c.cotaPrice };
        const price = c.cotaPrice;
        const holders = [...c.shareholders];
        const idx = holders.findIndex((h) => h.id === buyerId);
        if (idx >= 0) holders[idx] = { ...holders[idx], qty: holders[idx].qty + qty, name: buyerName };
        else holders.push({ id: buyerId, name: buyerName, qty });
        set({ company: { ...c, offered: c.offered - qty, cash: c.cash + price * qty, shareholders: holders, decisions: [...c.decisions, { day: s.day, text: `${buyerName} comprou ${qty} cotas a ${money(price)}.` }].slice(-60) } });
        get().addBlock(`TRANSFERENCIA ${c.name} ${qty} cotas -> ${buyerName} @${price.toFixed(2)}`);
        return { ok: true, price };
      },
      ownerBuyBackCotas: (sellerId, qty) => {
        const s = get();
        const c = s.company;
        if (!c) return { ok: false, reason: 'Empresa não existe.', price: 0 };
        const holder = c.shareholders.find((h) => h.id === sellerId);
        if (!holder || holder.qty < qty) return { ok: false, reason: 'Quantidade inválida.', price: 0 };
        const price = c.cotaPrice;
        if (c.cash < price * qty) return { ok: false, reason: 'A empresa não tem caixa para recomprar agora (risco de liquidez).', price };
        const holders = c.shareholders.map((h) => (h.id === sellerId ? { ...h, qty: h.qty - qty } : h)).filter((h) => h.qty > 0);
        set({ company: { ...c, offered: c.offered + qty, cash: c.cash - price * qty, shareholders: holders } });
        get().addBlock(`RECOMPRA ${c.name} ${qty} cotas <- ${holder.name} @${price.toFixed(2)}`);
        return { ok: true, price };
      },
      recordRemoteBuy: (listing, qty, price) => {
        const s = get();
        const cost = qty * price;
        const holdings = [...s.cotaHoldings];
        const idx = holdings.findIndex((h) => h.companyId === listing.id);
        if (idx >= 0) {
          const h = holdings[idx];
          holdings[idx] = { ...h, qty: h.qty + qty, avgPrice: (h.avgPrice * h.qty + cost) / (h.qty + qty) };
        } else holdings.push({ companyId: listing.id, companyName: listing.name, ownerName: listing.ownerName, qty, avgPrice: price, remote: true, ownerPeerId: listing.ownerPeerId });
        set({ cash: s.cash - cost, cotaHoldings: holdings });
        get().tx(`Compra de ${qty} cotas de ${listing.name} (jogador ${listing.ownerName})`, -cost, 'cotas');
        get().addBlock(`TRANSFERENCIA ${listing.name} ${qty} cotas -> ${s.profile.name} @${price.toFixed(2)}`);
      },
      recordRemoteSell: (companyId, qty, price) => {
        const s = get();
        const h = s.cotaHoldings.find((x) => x.companyId === companyId);
        if (!h) return;
        const holdings = s.cotaHoldings.map((x) => (x.companyId === companyId ? { ...x, qty: x.qty - qty } : x)).filter((x) => x.qty > 0);
        set({ cash: s.cash + qty * price, cotaHoldings: holdings });
        get().tx(`Venda de ${qty} cotas de ${h.companyName}`, qty * price, 'cotas');
        get().addBlock(`TRANSFERENCIA ${h.companyName} ${qty} cotas <- ${s.profile.name} @${price.toFixed(2)}`);
      },
      receiveDividend: (companyName, amount) => {
        set((s) => ({ cash: s.cash + amount }));
        get().tx(`Resultados recebidos de ${companyName}`, amount, 'cotas');
      },
      markQuestions: (ids) => set((s) => ({ seenQuestions: [...new Set([...(s.seenQuestions ?? []), ...ids])].slice(-2000) })),
      addLearned: (f) => set((s) => ({ learned: [f, ...(s.learned ?? []).filter((x) => x.title !== f.title)].slice(0, 80) })),
      setProductSetup: (productName, production, productId) => {
        const s = get();
        const c = s.company;
        if (!c) return fail('Crie uma empresa primeiro.');
        const list = productsOf(c);
        const cur = list.find((x) => x.id === (productId ?? list[0].id));
        if (!cur) return fail('Produto não encontrado.');
        const seg = SEGMENT_MAP[c.segment];
        const name = productName.trim() || cur.name;
        if (name !== cur.name && list.some((x) => x.id !== cur.id && x.name === name)) return fail('Esse produto já está no catálogo.');
        const curBase = cur.custom ? cur.unitCost / PRODUCTION[cur.production ?? 'fornecedor'].costMult : seg.unitCost;
        const found = PRODUCTS[c.segment]?.find((p) => p.name === name);
        const prod = found ? scaleDef(found, econOfBorn(c.bornIn)) : { name, unitCost: curBase, refPrice: cur.refPrice ?? seg.refPrice, demand: cur.demand ?? 1 };
        const mode = PRODUCTION[production];
        const needsSetup = production === 'propria' && cur.production !== 'propria';
        const setup = needsSetup ? mode.setup : 0;
        if (c.cash < setup) return fail(`A empresa precisa de ${money(setup)} no caixa para comprar os equipamentos.`);
        const unitCost = Math.round(prod.unitCost * mode.costMult * 100) / 100;
        const changedProduct = prod.name !== cur.name;
        // ao trocar para fornecedor, a matéria-prima em produção vira estoque pronto (a fábrica termina o que já começou)
        const stock = changedProduct ? 0 : cur.stock + (production === 'fornecedor' ? cur.queue ?? 0 : 0);
        const next = { ...cur, name: prod.name, unitCost, production, demand: prod.demand, refPrice: prod.refPrice, price: changedProduct ? prod.refPrice : cur.price, stock, queue: production === 'propria' && !changedProduct ? cur.queue ?? 0 : 0, capacity: production === 'propria' ? cur.capacity ?? FACTORY.capacity : undefined };
        set({ company: { ...withProducts(c, list.map((x) => (x.id === cur.id ? next : x))), cash: c.cash - setup, decisions: [...c.decisions, { day: s.day, text: `${prod.name}: ${mode.label.toLowerCase()}.` }].slice(-60) } });
        return ok(`${prod.name} agora é ${production === 'propria' ? 'fabricado pela própria empresa' : 'comprado de um fornecedor'}. Custo por unidade: ${money(unitCost)}.${changedProduct ? ' Compre estoque do novo produto.' : ''}`);
      },
      switchCompany: (id) => {
        const s = get();
        const others = s.otherCompanies ?? [];
        const target = others.find((c) => c.id === id);
        if (!target) return;
        set({ company: target, otherCompanies: [...others.filter((c) => c.id !== id), ...(s.company ? [s.company] : [])] });
      },
      ipoCompany: (ticker, totalShares, sellShares, price, currency) => {
        const s = get();
        const c = s.company;
        if (!c) return fail('Crie uma empresa primeiro.');
        if (c.ipo) return fail('Esta empresa já tem capital aberto na Bolsa.');
        if (c.cotasEnabled) return fail('Esta empresa já foi dividida em cotas tokenizadas. Crie outra empresa para abrir capital na Bolsa.');
        const t = ticker.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
        if (t.length < 3) return fail('O código (ticker) precisa ter de 3 a 6 letras ou números.');
        if (!Number.isInteger(totalShares) || totalShares < 100) return fail('Divida a empresa em pelo menos 100 ações.');
        if (sellShares <= 0 || sellShares >= totalShares) return fail('Venda parte das ações e fique com o resto.');
        if (price <= 0) return fail('Preço inválido.');
        const cur = currency || undefined;
        const r = cur ? s.market.fx[cur] : 1; // quanto vale 1 unidade da moeda da listagem na moeda interna
        const offer = sellShares * price * r;
        const fees = ipoFees(offer);
        if (offer <= fees.total) return fail(`A oferta (${money(offer)}) não cobre as taxas (${money(fees.total)}). Venda mais ações ou aumente o preço.`);
        const raised = offer - fees.total;
        set({
          company: {
            ...c,
            cash: c.cash + raised,
            ipo: { ticker: t, totalShares, ownerShares: totalShares - sellShares, price, history: [price], listedDay: s.day, raised: offer, feesPaid: fees.total, ...(cur ? { currency: cur } : {}) },
            decisions: [...c.decisions, { day: s.day, text: `Abriu capital na ${cur ? 'Bolsa Mundial' : 'Bolsa'} (${t}): ${sellShares} de ${totalShares} ações a ${price.toFixed(2)}${cur ? ` ${CURRENCY_SYMBOL[cur]}` : ''}. Taxas: ${fees.total.toFixed(2)}.` }].slice(-60),
          },
        });
        get().tx(`Taxas de abertura de capital (${t}) pagas pela empresa`, 0, 'empresa');
        get().addBlock(`IPO ${c.name} ${t} acoes=${totalShares} oferta=${sellShares}@${price.toFixed(2)} taxas=${fees.total.toFixed(2)}`);
        return ok(`${c.name} agora está na Bolsa como ${t}! A empresa recebeu ${money(raised)} (já descontadas as taxas de ${money(fees.total)}).`);
      },
      adjustOwnerShares: (qty) => {
        const s = get();
        const c = s.company;
        if (!c?.ipo) return fail('Abra o capital da empresa primeiro.');
        const ipo = c.ipo;
        const n = Math.round(Math.abs(qty));
        if (!n) return fail('Quantidade inválida.');
        const ir = ipo.currency ? s.market.fx[ipo.currency] : 1;
        const value = n * ipo.price * ir;
        const fee = tradeFee(value);
        if (qty > 0) {
          if (n > ipo.ownerShares) return fail('Você não tem todas essas ações.');
          const owner = ipo.ownerShares - n;
          const price = Math.max(0.05, Math.round(ipo.price * (1 - Math.min(0.08, (n / ipo.totalShares) * 0.3)) * 100) / 100);
          set({ cash: s.cash + value - fee, company: { ...c, ipo: { ...ipo, ownerShares: owner, price, feesPaid: ipo.feesPaid + fee }, decisions: [...c.decisions, { day: s.day, text: `Vendeu ${n} ações (${ipo.ticker}); agora tem ${((owner / ipo.totalShares) * 100).toFixed(0)}%.` }].slice(-60) } });
          get().tx(`Venda de ${n} ações da própria empresa (${ipo.ticker}), já sem a taxa da Bolsa`, value - fee, 'resgate');
          return ok(`Você vendeu ${n} ações e recebeu ${money((value - fee))} (taxa da Bolsa: ${money(fee)}). Agora tem ${((owner / ipo.totalShares) * 100).toFixed(1)}% da empresa.`);
        }
        const free = ipo.totalShares - ipo.ownerShares;
        if (n > free) return fail(`Só há ${free} ações nas mãos de outros investidores.`);
        if (s.cash < value + fee) return fail('Saldo insuficiente.');
        const owner = ipo.ownerShares + n;
        const price = Math.round(ipo.price * (1 + Math.min(0.08, (n / ipo.totalShares) * 0.3)) * 100) / 100;
        set({ cash: s.cash - value - fee, company: { ...c, ipo: { ...ipo, ownerShares: owner, price, feesPaid: ipo.feesPaid + fee }, decisions: [...c.decisions, { day: s.day, text: `Recomprou ${n} ações (${ipo.ticker}); agora tem ${((owner / ipo.totalShares) * 100).toFixed(0)}%.` }].slice(-60) } });
        get().tx(`Recompra de ${n} ações da própria empresa (${ipo.ticker}) + taxa da Bolsa`, -(value + fee), 'investimento');
        return ok(`Você recomprou ${n} ações (taxa da Bolsa: ${money(fee)}). Agora tem ${((owner / ipo.totalShares) * 100).toFixed(1)}% da empresa.`);
      },
      buyNpcCota: (companyId, qty) => {
        const s = get();
        const l = s.cotaMarket.find((x) => x.id === companyId);
        if (!l) return fail('Empresa não encontrada.');
        if (qty <= 0 || !Number.isInteger(qty)) return fail('Quantidade inválida.');
        if (qty > l.available) return fail(`Só há ${l.available} cotas disponíveis.`);
        const cost = qty * l.price;
        const cur = l.currency;
        if (cur) {
          if (isLocalCur(s, cur)) {
            if (s.cash < cost * lrate(s)) return fail('Saldo insuficiente.');
          } else if ((s.fxBalance[cur] ?? 0) < cost) return fail(`Você precisa de ${cost.toFixed(2)} ${CURRENCY_SYMBOL[cur]}. Compre essa moeda no Câmbio primeiro.`);
        } else if (s.cash < cost) return fail('Saldo insuficiente.');
        const holdings = [...s.cotaHoldings];
        const idx = holdings.findIndex((h) => h.companyId === companyId);
        if (idx >= 0) {
          const h = holdings[idx];
          holdings[idx] = { ...h, qty: h.qty + qty, avgPrice: (h.avgPrice * h.qty + cost) / (h.qty + qty) };
        } else holdings.push({ companyId, companyName: l.name, ownerName: l.ownerName, qty, avgPrice: l.price, remote: false, ...(cur ? { currency: cur } : {}) });
        const shareholders = [...l.shareholders];
        const si = shareholders.findIndex((x) => x.id === 'me');
        if (si >= 0) shareholders[si] = { ...shareholders[si], qty: shareholders[si].qty + qty };
        else shareholders.push({ id: 'me', name: s.profile.name, qty });
        set({
          ...(cur && !isLocalCur(s, cur) ? { fxBalance: { ...s.fxBalance, [cur]: s.fxBalance[cur] - cost } } : { cash: s.cash - cost * (cur ? lrate(s) : 1) }),
          cotaHoldings: holdings,
          cotaMarket: s.cotaMarket.map((x) => (x.id === companyId ? { ...x, available: x.available - qty, shareholders } : x)),
        });
        get().tx(`Compra de ${qty} cotas de ${l.name}`, -cost, 'cotas');
        get().addBlock(`TRANSFERENCIA ${l.name} ${qty} cotas -> ${s.profile.name} @${l.price.toFixed(2)}`);
        return ok(`Você comprou ${qty} cotas de ${l.name}: ${((qty / l.totalCotas) * 100).toFixed(1)}% de participação adicional.`);
      },
      sellNpcCota: (companyId, qty) => {
        const s = get();
        const l = s.cotaMarket.find((x) => x.id === companyId);
        const h = s.cotaHoldings.find((x) => x.companyId === companyId);
        if (!l || !h || h.qty < qty || qty <= 0) return fail('Quantidade inválida.');
        const price = l.price * 0.97; // spread do mercado secundário fictício
        const holdings = s.cotaHoldings.map((x) => (x.companyId === companyId ? { ...x, qty: x.qty - qty } : x)).filter((x) => x.qty > 0);
        const shareholders = l.shareholders.map((x) => (x.id === 'me' ? { ...x, qty: x.qty - qty } : x)).filter((x) => x.qty > 0);
        const cur2 = l.currency;
        set({
          ...(cur2 && !isLocalCur(s, cur2) ? { fxBalance: { ...s.fxBalance, [cur2]: s.fxBalance[cur2] + price * qty } } : { cash: s.cash + price * qty * (cur2 ? lrate(s) : 1) }),
          cotaHoldings: holdings,
          cotaMarket: s.cotaMarket.map((x) => (x.id === companyId ? { ...x, available: x.available + qty, shareholders } : x)),
        });
        get().tx(`Venda de ${qty} cotas de ${l.name}${cur2 ? ` (${price * qty} ${CURRENCY_SYMBOL[cur2]})` : ''}`, cur2 ? 0 : price * qty, 'cotas');
        get().addBlock(`TRANSFERENCIA ${l.name} ${qty} cotas <- ${s.profile.name} @${price.toFixed(2)}`);
        return ok(`Venda realizada a ${money(price)} por cota (com spread de 3%).`);
      },

      addBlock: (data) => set((s) => ({ ledger: appendBlock(s.ledger, data, s.day) })),
      tamperBlock: (index, data) =>
        set((s) => ({ ledger: s.ledger.map((b) => (b.index === index ? { ...b, data } : b)) })),
      repairChain: () =>
        set((s) => {
          // reconstrói a cadeia a partir dos dados atuais (como se todos os nós aceitassem)
          let chain: Block[] = [genesis()];
          for (const b of s.ledger.slice(1)) chain = appendBlock(chain, b.data, b.day);
          return { ledger: chain };
        }),
      mintDemoToken: (label) => {
        set((s) => ({ tokensMinted: s.tokensMinted + 1 }));
        get().addBlock(`TOKEN_DEMO ${label}`);
      },

      pushNews: (t) => {
        const s = get();
        const { key, ...rest } = t;
        const item: NewsItem = { ...rest, id: uid(), day: s.day };
        set({ usedNews: [...s.usedNews, key], news: [item, ...s.news].slice(0, 60), market: applyNewsEffect(s.market, t), cotaMarket: applyCotaEffect(s.cotaMarket, t) });
        return item;
      },

      savePreTest: (r) => set({ preTest: r }),
      savePostTest: (r) => set({ postTest: r }),
      setJourney: (j) => set((s) => ({ journey: { ...s.journey, ...j } })),
      resetJourney: () => set({ journey: initialJourney() }),
      addScenarioDecision: (id, choice) => set((s) => ({ scenarioDecisions: [...s.scenarioDecisions, { id, choice, day: s.day }] })),
      answerSecurity: (id, correct) => set((s) => ({ securityAnswers: { ...s.securityAnswers, [id]: correct } })),
      addChat: (m) => set((s) => ({ lumeChat: [...s.lumeChat, { ...m, id: uid(), ts: Date.now() }].slice(-60) })),
      clearChat: () => set({ lumeChat: [] }),
      setSettings: (x) => set((s) => ({ settings: { ...s.settings, ...x } })),
      hardReset: () => set({ ...freshWorld(DEFAULT_PROFILE, 'completa'), settings: get().settings, started: false }),
      importSave: (x) => set({ ...x, ...(x.settings ? { settings: { ...x.settings, lang: get().settings.lang, voiceLang: get().settings.voiceLang } } : {}) }),
    }),
    {
      name: 'invest-world-save-v1',
      storage: safeJSONStorage,
      version: 3,
      merge: (persisted, current) => repairState({ ...current, ...(persisted as object) }) as GameState & GameActions,
      migrate: (persisted) => {
        const p = persisted as GameState;
        if (p?.settings && p.settings.dayLength > 5) p.settings.dayLength = 1;
        return repairState(p) as unknown as GameState & GameActions;
      },
      partialize: (s) => {
        // não persiste funções
        const out: Record<string, unknown> = {};
        for (const [k, v] of Object.entries(s)) if (typeof v !== 'function') out[k] = v;
        return out as unknown as GameState & GameActions;
      },
    },
  ),
);

// ------------------------------------------------------------------
// Simulação diária
// ------------------------------------------------------------------

function applyNewsEffect(m: MarketState, t: NewsTemplate): MarketState {
  const e = t.effect;
  const prices = { ...m.prices };
  for (const a of ASSETS) {
    let shock = 0;
    if (e.sectors?.[a.sector]) shock += e.sectors[a.sector];
    if (e.markets?.[a.market]) shock += e.markets[a.market]!;
    if ((a.kind === 'indice' || a.kind === 'etf') && !e.markets?.[a.market]) {
      // índices e ETFs sentem uma fração da média dos choques setoriais
      if (e.sectors) {
        const vals = Object.values(e.sectors);
        shock += (vals.reduce((x, y) => x + y, 0) / Math.max(1, vals.length)) * 0.4;
      }
    }
    if (shock) prices[a.id] = round(prices[a.id] * (1 + shock), a.basePrice);
  }
  const fx = { ...m.fx };
  if (e.fx) for (const [c, v] of Object.entries(e.fx)) fx[c as Currency] = fx[c as Currency] * (1 + (v ?? 0));
  return {
    ...m,
    prices,
    fx,
    selic: clamp(m.selic + (e.selic ?? 0), 2, 20),
    inflation: clamp(m.inflation + (e.inflation ?? 0), 0, 15),
    demandMod: clamp(m.demandMod + (e.demand ?? 0), -0.4, 0.4),
  };
}

function applyCotaEffect(list: CotaListing[], t: NewsTemplate): CotaListing[] {
  const e = t.effect.cotaCompanies;
  if (!e) return list;
  return list.map((l) => {
    const shock = (e['*'] ?? 0) + (e[l.id] ?? 0);
    if (!shock) return l;
    const price = Math.max(0.5, Math.round(l.price * (1 + shock) * 100) / 100);
    return { ...l, price, troubled: e[l.id] !== undefined && e[l.id] < 0 ? true : l.troubled, history: pushHistory(l.history, price, 60) };
  });
}

/** Salário mensal-base, em unidades da moeda local (multiplicado pela renda da nação). */
export const SALARY_LOCAL = 2400;

export type InvestorAge = 'crianca' | 'adolescente' | 'adulto';
export type InvestorProfileName = 'Conservador' | 'Moderado' | 'Agressivo';
/** base: valor que a pessoa digitou, convertido para a renda-base (antes do ajuste do país) */
export interface InvestorSetup { age: InvestorAge; profile: InvestorProfileName; base?: number }
/** renda mensal-base de cada idade (moeda local, antes do ajuste da renda do país) */
export const INCOME_BASE: Record<InvestorAge, { local: number; label: string; who: string }> = {
  crianca: { local: 300, label: 'Mesada', who: 'Criança' },
  adolescente: { local: 700, label: 'Mesada + bico', who: 'Adolescente' },
  adulto: { local: SALARY_LOCAL, label: 'Salário', who: 'Adulto' },
};
/** quanto o jogador ganha por mês na moeda local (e o nome: salário ou mesada) */
export function monthlyIncome(s: Pick<GameState, 'investor'> & Parameters<typeof currentNation>[0]): { local: number; label: string } {
  const b = INCOME_BASE[s.investor?.age ?? 'adulto'];
  const base = s.investor?.base && s.investor.base > 0 ? s.investor.base : b.local;
  return { local: Math.round(base * econOf(currentNation(s).name).inc), label: b.label };
}

type SetFn = (partial: Partial<GameState> | ((s: GameState) => Partial<GameState>)) => void;

function simulateDay(set: SetFn, get: () => GameState & GameActions): NewsItem | null {
  const s = get();
  const m = s.market;
  const day = s.day + 1;

  // 1) preços dos ativos (passeio aleatório + tendência + efeito da Selic)
  const prices: Record<string, number> = {};
  const history: Record<string, number[]> = {};
  const selicPressure = -(m.selic - 10.5) * 0.0002;
  for (const a of ASSETS) {
    const prev = m.prices[a.id];
    // leve retorno ao valor de referência evita que choques acumulados distorçam demais os preços
    const meanRevert = ((a.basePrice - prev) / a.basePrice) * 0.01;
    let r = a.drift + a.volatility * randn() + meanRevert + (a.market === 'BR' ? selicPressure : 0) + cityPulse(CITY_OF_ASSET[a.id], s.day);
    if (a.id === 'NUVM34') {
      // RSDR acompanha a ação nos Estados Unidos e o câmbio
      continue;
    }
    if (a.kind === 'fii') r += (m.selic > 12 ? -0.0006 : 0.0002);
    const p = round(Math.max(a.basePrice * 0.15, prev * (1 + r)), a.basePrice);
    prices[a.id] = p;
    history[a.id] = pushHistory(m.history[a.id], p, 60);
  }

  // 2) câmbio
  const fx = { ...m.fx };
  const fxHistory = { ...m.fxHistory };
  (Object.keys(fx) as Currency[]).forEach((c) => {
    const meanRevert = (BASE_FX[c] - fx[c]) / BASE_FX[c] * 0.02;
    fx[c] = fx[c] * (1 + 0.006 * randn() + meanRevert);
    fxHistory[c] = pushHistory(m.fxHistory[c], fx[c], 60);
  });

  // RSDR = ação lá fora × câmbio ÷ fator de conversão
  prices['NUVM34'] = round((prices['CLDM'] * fx.USD) / 17.85, 52);
  history['NUVM34'] = pushHistory(m.history['NUVM34'], prices['NUVM34'], 60);

  // 3) inflação e juros convergem lentamente
  const inflation = m.inflation + (4.5 - m.inflation) * 0.02 + 0.05 * randn();
  const demandMod = m.demandMod * 0.9;

  // 4) dividendos simplificados (a cada 20 dias)
  let cash = s.cash;
  const newTx: Transaction[] = [];
  let incomeNews: NewsItem | null = null;
  // 4a) salário mensal (a cada 30 dias) pago na MOEDA LOCAL de onde você vive, ajustado ao custo de renda da nação
  if (s.started && day % 30 === 0) {
    const inc = monthlyIncome(s);
    const amount = inc.local * localRate();
    cash += amount;
    newTx.push({ id: uid(), day, description: `${inc.label} do mês (${money(amount, false)})`, amount, category: 'receita' });
    incomeNews = {
      id: uid(), day, tone: 'positivo', sectors: ['Renda mensal'], effect: {},
      title: `💰 Você recebeu ${inc.label === 'Salário' ? 'seu salário' : 'sua ' + inc.label.toLowerCase()}: ${money(amount, false)}`,
      body: `Todo mês entra ${money(amount, false)} na sua carteira. Antes de gastar, separe uma parte para a reserva e outra para investir de acordo com o seu perfil${s.investor ? ' (' + s.investor.profile + ')' : ''}.`,
      lesson: 'Renda que entra todo mês é a base do planejamento: pague o essencial, guarde a reserva e só depois invista.',
    };
  }
  if (day % 20 === 0) {
    for (const [id, pos] of Object.entries(s.positions)) {
      const a = ASSET_MAP[id];
      if (!a?.dividendYield) continue;
      const amount = (pos.qty * priceBRL({ market: { ...m, prices, fx } }, id) * a.dividendYield) / 12;
      if (amount > 0.01) {
        cash += amount;
        newTx.push({ id: uid(), day, description: `${a.kind === 'fii' ? 'Rendimentos' : 'Dividendos'} de ${a.ticker}`, amount, category: 'receita' });
      }
    }
  }

  // 5) renda fixa rende diariamente (dias úteis ≈ 252)
  const selic = m.selic;
  const fixedIncome = s.fixedIncome.map((h) => {
    const d = FI_MAP[h.defId];
    let annual = 0;
    switch (d.kind) {
      case 'poupanca':
      case 'selic':
        annual = (selic / 100) * d.rate;
        break;
      case 'cdb':
      case 'lci':
      case 'lca':
        annual = ((selic - 0.1) / 100) * d.rate;
        break;
      case 'prefixado':
      case 'tbond':
        annual = d.rate;
        break;
      case 'ipca':
        annual = inflation / 100 + d.rate;
        break;
    }
    const value = h.value * Math.pow(1 + annual, 1 / 252);
    return { ...h, value };
  });

  // 6) empresa do jogador
  let company = s.company;
  if (company) company = npcTrade(simulateCompany(company, day, demandMod, s.market.fx), day);
  const otherCompanies = (s.otherCompanies ?? []).map((c) => npcTrade(simulateCompany(c, day, demandMod, s.market.fx), day));

  // 7) cotas das empresas NPC
  const cotaMarket = s.cotaMarket.map((l) => {
    const drift = l.troubled ? -0.01 : l.lastProfit > 0 ? 0.004 : -0.001;
    const vol = l.id === 'pixelgames' ? 0.05 : l.id === 'paodemel' ? 0.012 : 0.03;
    const price = Math.max(0.5, Math.round(l.price * (1 + drift + vol * randn()) * 100) / 100);
    const lastProfit = l.lastProfit * 0.9 + (randn() * 5 + (l.troubled ? -6 : 2));
    // moradores também compram e vendem cotas destas empresas
    const flow = Math.random() < 0.3 ? Math.round((Math.random() - (lastProfit > 0 ? 0.65 : 0.35)) * l.totalCotas * 0.02) : 0;
    const available = Math.max(0, Math.min(l.totalCotas - l.ownerCotas, l.available + flow));
    return { ...l, price, available, lastProfit, valuation: price * l.totalCotas, history: pushHistory(l.history, price, 60), troubled: l.troubled && Math.random() > 0.08 };
  });

  // 8) uma notícia nova a cada ~10 dias (3 por mês; na Glina a cada 20 dias), sem repetir na partida; ela move as cotações
  const hasNews = day % (LEAN ? 20 : 10) === 0;
  const t = hasNews ? drawNews(s.usedNews) : null;
  const base: MarketState = { prices, open: m.prices, history, fx, fxOpen: m.fx, fxHistory, selic, inflation, demandMod };
  const news: NewsItem | null = t ? (({ key: _k, ...rest }) => ({ ...rest, id: uid(), day }))(t) : null;
  const market = t ? applyNewsEffect(base, t) : base;
  const nextCota = t ? applyCotaEffect(cotaMarket, t) : cotaMarket;
  // registra o preço final do dia (pós-notícia) no histórico
  for (const a of ASSETS) market.history[a.id] = [...(market.history[a.id] ?? []).slice(0, -1), market.prices[a.id]];
  (Object.keys(fx) as Currency[]).forEach((c) => (market.fxHistory[c] = [...market.fxHistory[c].slice(0, -1), market.fx[c]]));

  set({
    day,
    market,
    cash,
    fixedIncome,
    company,
    otherCompanies,
    cotaMarket: nextCota,
    news: [...(news ? [news] : []), ...(incomeNews ? [incomeNews] : []), ...s.news].slice(0, 60),
    usedNews: !t ? s.usedNews : s.usedNews.length >= 170 ? [t.key] : [...s.usedNews, t.key],
    transactions: newTx.length ? [...newTx, ...s.transactions].slice(0, 300) : s.transactions,
    lastSaved: Date.now(),
  });
  return news ?? incomeNews;
}

/** Moradores (NPCs) compram e às vezes vendem cotas das empresas do jogador, mesmo jogando sozinho. */
const NPC_BUYERS = [
  ['ana', 'Ana Souza'], ['jorge', 'Seu Jorge'], ['bia', 'Bia Lima'], ['leo', 'Leo Tanaka'], ['marta', 'Dona Marta'], ['rafa', 'Rafa Costa'],
  ['helena', 'Helena Prado'], ['kenji', 'Kenji Mori'], ['lu', 'Lu Andrade'], ['theo', 'Theo Ramos'], ['clara', 'Clara Nunes'], ['davi', 'Davi Mendes'],
] as const;
function npcTrade(c: Company, day: number): Company {
  if (!c.cotasEnabled) return c;
  const profit = c.history.at(-1)?.profit ?? 0;
  // compra: mais provável se a empresa dá lucro e a cota não está cara
  const fair = companyValuation(c) / c.totalCotas;
  const cheap = c.cotaPrice <= fair * 1.3;
  if (c.offered > 0 && Math.random() < (profit > 0 ? 0.35 : 0.1) * (cheap ? 1 : 0.4)) {
    const [id, name] = NPC_BUYERS[Math.floor(Math.random() * NPC_BUYERS.length)];
    const qty = Math.max(1, Math.min(c.offered, Math.ceil(c.totalCotas * (0.005 + Math.random() * 0.03))));
    const holders = [...c.shareholders];
    const h = holders.find((x) => x.id === `npc:${id}`);
    if (h) h.qty += qty;
    else holders.push({ id: `npc:${id}`, name: `${name} (moradora/o)`, qty });
    return { ...c, offered: c.offered - qty, cash: c.cash + qty * c.cotaPrice, shareholders: holders.map((x) => ({ ...x })), decisions: [...c.decisions, { day, text: `${name} comprou ${qty} cotas a ${money(c.cotaPrice)}.` }].slice(-60) };
  }
  // venda: se a empresa vai mal, algum morador devolve cotas ao mercado
  const npcHolders = c.shareholders.filter((x) => x.id.startsWith('npc:') && x.qty > 0);
  if (npcHolders.length && Math.random() < (profit < 0 ? 0.2 : 0.04)) {
    const h = npcHolders[Math.floor(Math.random() * npcHolders.length)];
    const qty = Math.max(1, Math.floor(h.qty * (0.2 + Math.random() * 0.5)));
    const holders = c.shareholders.map((x) => (x.id === h.id ? { ...x, qty: x.qty - qty } : x)).filter((x) => x.qty > 0);
    return { ...c, offered: c.offered + qty, shareholders: holders, cotaPrice: Math.max(0.1, Math.round(c.cotaPrice * 0.98 * 100) / 100), decisions: [...c.decisions, { day, text: `${h.name.replace(' (moradora/o)', '')} vendeu ${qty} cotas de volta ao mercado.` }].slice(-60) };
  }
  return c;
}

function simulateCompany(c: Company, day: number, demandMod: number, fx?: Record<Currency, number>): Company {
  const seg = SEGMENT_MAP[c.segment];
  const loc = LOCATIONS.find((l) => l.id === c.location) ?? LOCATIONS[1];
  const upgradeBoost = c.upgrades.reduce((a, id) => a + (UPGRADES.find((u) => u.id === id)?.demand ?? 0), 0);
  const list = productsOf(c);
  // mais produtos atraem mais clientes, mas cada um divide a atenção (soma cresce com a raiz)
  const share = 1 / Math.sqrt(list.length);
  let revenue = 0;
  let cogs = 0;
  let sales = 0;
  let fixed = seg.rent * loc.rentMult * (c.point?.mode === 'proprio' ? OWN_POINT_UPKEEP : 1) * econOfBorn(c.bornIn).cost;
  const products = list.map((p) => {
    // fábrica: transforma a matéria-prima já paga em produto pronto, até a capacidade do dia
    let stock = p.stock;
    let queue = p.queue ?? 0;
    if (p.production === 'propria') {
      const made = Math.min(queue, p.capacity ?? FACTORY.capacity);
      queue -= made;
      stock += made;
      fixed += PRODUCTION.propria.dailyFixed;
    }
    const refPrice = p.refPrice ?? PRODUCTS[c.segment]?.find((x) => x.name === p.name)?.refPrice ?? seg.refPrice;
    const raw = seg.baseDemand * share * (p.demand ?? 1) * loc.demandMult * (1 + upgradeBoost) * Math.pow(refPrice / Math.max(0.5, p.price), 1.6) * (1 + demandMod) * (0.8 + Math.random() * 0.4);
    const sold = Math.min(Math.max(0, Math.round(raw)), stock);
    sales += sold;
    revenue += sold * p.price;
    cogs += sold * p.unitCost;
    return { ...p, stock: stock - sold, queue: p.production === 'propria' ? queue : p.queue, lastSales: sold };
  });
  const profit = revenue - cogs - fixed;
  const record = { day, sales, revenue, costs: cogs + fixed, profit };
  let next: Company = {
    ...withProducts(c, products),
    cash: c.cash + revenue - fixed,
    history: [...c.history, record].slice(-60),
  };
  if (next.cotasEnabled) {
    const fair = companyValuation(next) / next.totalCotas;
    const price = Math.max(0.1, next.cotaPrice * 0.85 + fair * 0.15 + next.cotaPrice * 0.02 * randn());
    next = { ...next, cotaPrice: Math.round(price * 100) / 100, cotaHistory: pushHistory(next.cotaHistory, Math.round(price * 100) / 100, 60) };
  }
  if (next.ipo) {
    const ipo = next.ipo;
    const ir = ipo.currency && fx ? fx[ipo.currency] : 1;
    const fair = (companyValuation(next) + ipo.raised) / ipo.totalShares / ir;
    const price = Math.max(0.05, Math.round((ipo.price * 0.9 + fair * 0.1 + ipo.price * 0.025 * randn()) * 100) / 100);
    // anuidade da Bolsa cobrada aos poucos (por dia)
    const fee = annualFee(price * ipo.totalShares * ir) / 365;
    next = { ...next, cash: next.cash - fee, ipo: { ...ipo, price, history: pushHistory(ipo.history, price, 60), feesPaid: ipo.feesPaid + fee } };
  }
  return next;
}

export const useLevel = () => useGame((s) => levelFromXp(s.xp));

export { FIXED_INCOME };
