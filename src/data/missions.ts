import { LESSONS } from './lessons';
import type { GameState } from '../store/game';
import type { EnvId, PlaceId } from '../types';
import { LEAN } from '../edition';
import { PLACE_MAP } from './lessons';
import { RING_ORDER } from '../world/layout';

export interface Mission {
  id: string;
  env: EnvId;
  title: string;
  hint: string;
  xp: number;
  check: (s: GameState) => boolean;
}

// Missões ligadas às aulas e ambientes (seção 4.5). Concluídas automaticamente quando a condição é atendida.
export const MISSIONS: Mission[] = [
  { id: 'visit-cidade', env: 'cidade', title: 'Visite a Cidade do Dinheiro', hint: 'Passe pelo arco dourado da Cidade do Dinheiro e entre no Banco, ao norte da praça (colunas brancas).', xp: 20, check: (s) => s.visited.includes('cidade') },
  { id: 'budget', env: 'cidade', title: 'Organize seu orçamento', hint: 'No Banco, use o Mural do orçamento e salve um plano (ou faça pelo celular, no app Lugares).', xp: 40, check: (s) => !!s.budget },
  { id: 'goal', env: 'cidade', title: 'Crie uma meta financeira', hint: 'No Banco, use o Totem de Metas (ou o app Metas, no celular) e crie um objetivo.', xp: 30, check: (s) => s.goals.length > 0 },
  { id: 'lesson-a1', env: 'cidade', title: `Conclua a Aula ${LESSONS.find((l) => l.id === 'a1')?.number} do Curso Nacional`, hint: 'No Banco, use a Lousa do planejamento (aula 1) e responda ao quiz (ou assista pelo celular, no app Lugares).', xp: 40, check: (s) => s.completedLessons.includes('a1') },
  { id: 'visit-banco', env: 'banco', title: 'Visite o Banco e aprenda sobre renda fixa', hint: 'O Banco fica ao norte da praça, com colunas brancas. Use o Guichê ou o Totem do Tesouro.', xp: 20, check: (s) => s.visited.includes('banco') },
  { id: 'fixed-income', env: 'banco', title: 'Faça uma aplicação de renda fixa', hint: 'No app Tesouro, compare títulos e aplique um valor.', xp: 40, check: (s) => s.fixedIncome.length > 0 },
  { id: 'lesson-a2', env: 'banco', title: `Conclua a Aula ${LESSONS.find((l) => l.id === 'a2')?.number} do Curso Nacional`, hint: 'Aula de renda fixa no Banco e Tesouro.', xp: 40, check: (s) => s.completedLessons.includes('a2') },
  { id: 'first-stock', env: 'financeiro', title: 'Conheça empresas na Bolsa', hint: 'No app IW Investimentos, compre sua primeira ação ou ETF fictício.', xp: 40, check: (s) => Object.keys(s.positions).length > 0 },
  { id: 'diversify', env: 'financeiro', title: 'Diversifique: tenha 3 tipos de ativos', hint: 'Combine renda fixa, ações/ETFs e cotas ou moedas.', xp: 60, check: (s) => [Object.keys(s.positions).length > 0, s.fixedIncome.length > 0, s.cotaHoldings.length > 0, Object.values(s.fxBalance).some((v) => v > 0)].filter(Boolean).length >= 3 },
  { id: 'escape-cambio', env: 'cidade', title: 'Escape Room: derrote o Monstro do Câmbio', hint: 'Na Rua Wall Street (depois da Rua Nova), entre na Toca do Monstro do Câmbio e aprenda dólar comercial, IOF e spread.', xp: 40, check: (s) => !!s.escape?.cambio },
  { id: 'escape-impostos', env: 'cidade', title: 'Escape Room: escape do Labirinto dos Impostos', hint: 'Na Rua Wall Street, entre na Torre do Labirinto dos Impostos e descubra como declarar rendimentos, inclusive do exterior.', xp: 40, check: (s) => !!s.escape?.impostos },
  { id: 'escape-crash', env: 'cidade', title: 'Escape Room: sobreviva ao Crash', hint: 'Na Rua Wall Street, entre no Arranha-Céu do Crash e mantenha a calma: Mãos de Diamante!', xp: 40, check: (s) => !!s.escape?.crash },
  { id: 'escape-pacman', env: 'cidade', title: 'Escape Room: vença o Pac-Man dos Impostos', hint: 'Na Rua Wall Street (Parte 2), entre no Fliperama dos Impostos: colete gemas, responda às perguntas e fuja dos fantasmas-imposto.', xp: 40, check: (s) => !!s.escape?.pacman },
  { id: 'create-company', env: 'empresarial', title: 'Crie seu próprio negócio', hint: 'No Distrito Empresarial, abra o app Minha Empresa.', xp: 60, check: (s) => !!s.company },
  { id: 'profit-day', env: 'empresarial', title: 'Tenha um dia com lucro', hint: 'Ajuste preço e estoque até a empresa lucrar.', xp: 40, check: (s) => !!s.company?.history.some((d) => d.profit > 0) },
  { id: 'tokenize', env: 'empresarial', title: 'Disponibilize cotas tokenizadas', hint: 'Em Minha Empresa → Cotas, divida sua empresa e ofereça cotas.', xp: 80, check: (s) => !!s.company?.cotasEnabled },
  { id: 'buy-cota', env: 'empresarial', title: 'Compre cotas no Mercado de Cotas', hint: 'Compare empresas e compre cotas de uma delas.', xp: 50, check: (s) => s.cotaHoldings.length > 0 },
  { id: 'ledger', env: 'digital', title: 'Explore o registro em blockchain', hint: 'No Mundo Digital, tente alterar um bloco e veja a cadeia quebrar.', xp: 50, check: (s) => s.journey.tamperTried === true || s.achievements.includes('detetive-blocos') },
  { id: 'security', env: 'digital', title: 'Resolva 3 situações de segurança digital', hint: 'No Mundo Digital, abra "Segurança digital".', xp: 50, check: (s) => Object.values(s.securityAnswers).filter(Boolean).length >= 3 },
  { id: 'convert', env: 'cambio', title: 'Converta moedas em uma simulação', hint: 'No app Câmbio, converta R$ para outra moeda fictícia.', xp: 40, check: (s) => s.transactions.some((t) => t.category === 'cambio') },
  { id: 'intl-asset', env: 'global', title: 'Explore mercados internacionais', hint: 'Compre um ativo internacional ou RSDR no app IW Investimentos.', xp: 60, check: (s) => Object.keys(s.positions).some((id) => ['CLDM', 'BURG', 'SP5X', 'NQTX', 'LUXE', 'GRNE', 'UKBK', 'EU50', 'ROBO', 'KAZE', 'ASIA', 'NUVM34', 'AUTO34'].includes(id)) },
  { id: 'intl-mission', env: 'global', title: 'Missão: Meu Primeiro Investimento Internacional', hint: 'No Centro Global, inicie a missão especial.', xp: 150, check: (s) => s.journey.done },
  { id: 'scenario', env: 'conectada', title: 'Resolva um cenário econômico', hint: 'Na Economia Global Conectada, tome uma decisão diante de uma notícia.', xp: 60, check: (s) => s.scenarioDecisions.length > 0 },
];

export interface AchievementDef {
  id: string;
  title: string;
  icon: string;
  desc: string;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'primeiro-passo', title: 'Primeiro Passo', icon: '👣', desc: 'Entrou no Invest World pela primeira vez.' },
  { id: 'cacador-precos', title: 'Caçador de Preços', icon: '🔍', desc: 'Comprou pelo menor preço comparando lojas.' },
  { id: 'planejador', title: 'Planejador', icon: '📒', desc: 'Organizou um orçamento equilibrado.' },
  { id: 'poupador', title: 'Poupador', icon: '🐷', desc: 'Atingiu uma meta financeira.' },
  { id: 'renda-fixa', title: 'Investidor de Renda Fixa', icon: '🏦', desc: 'Fez sua primeira aplicação de renda fixa.' },
  { id: 'acionista', title: 'Acionista', icon: '📈', desc: 'Comprou sua primeira ação ou ETF fictício.' },
  { id: 'diversificado', title: 'Carteira Diversificada', icon: '🧺', desc: 'Teve pelo menos 3 tipos de ativos ao mesmo tempo.' },
  { id: 'empreendedor', title: 'Empreendedor', icon: '🏗️', desc: 'Criou sua própria empresa.' },
  { id: 'tokenizador', title: 'Tokenizador', icon: '🪙', desc: 'Dividiu a empresa em cotas tokenizadas.' },
  { id: 'socio', title: 'Sócio', icon: '🤝', desc: 'Comprou cotas de uma empresa.' },
  { id: 'socio-p2p', title: 'Sócio de Amigo', icon: '🧑‍🤝‍🧑', desc: 'Comprou cotas da empresa de outro jogador (P2P).' },
  { id: 'detetive-blocos', title: 'Detetive de Blocos', icon: '🕵️', desc: 'Descobriu como a blockchain evidencia alterações.' },
  { id: 'anti-golpe', title: 'Escudo Anti-Golpe', icon: '🛡️', desc: 'Identificou um golpe com promessa de lucro garantido.' },
  { id: 'cambista', title: 'Viajante do Câmbio', icon: '💱', desc: 'Converteu moedas fictícias.' },
  { id: 'investidor-global', title: 'Investidor Global', icon: '🏆', desc: 'Completou a missão Meu Primeiro Investimento Internacional.' },
  { id: 'estrategista', title: 'Estrategista', icon: '♟️', desc: 'Resolveu um cenário econômico.' },
  { id: 'estudioso', title: 'Estudioso', icon: '📚', desc: 'Concluiu 5 aulas.' },
  { id: 'mestre', title: 'Mestre do Invest World', icon: '👑', desc: 'Concluiu todas as aulas.' },
  { id: 'multiplayer', title: 'Mundo Conectado', icon: '🌐', desc: 'Jogou com amigos no modo multiplayer.' },
];

export const ACH_MAP = Object.fromEntries(ACHIEVEMENTS.map((a) => [a.id, a]));

/** Regras automáticas de conquistas. */
export const ACHIEVEMENT_RULES: { id: string; check: (s: GameState) => boolean }[] = [
  { id: 'primeiro-passo', check: (s) => s.started },
  { id: 'cacador-precos', check: (s) => s.purchases.some((p) => p.cheapest) },
  { id: 'planejador', check: (s) => !!s.budget && s.budget.items.reduce((a, i) => a + i.amount, 0) <= s.budget.income },
  { id: 'poupador', check: (s) => s.goals.some((g) => g.saved >= g.target) },
  { id: 'renda-fixa', check: (s) => s.fixedIncome.length > 0 },
  { id: 'acionista', check: (s) => Object.keys(s.positions).length > 0 },
  { id: 'diversificado', check: (s) => MISSIONS.find((m) => m.id === 'diversify')!.check(s) },
  { id: 'empreendedor', check: (s) => !!s.company },
  { id: 'tokenizador', check: (s) => !!s.company?.cotasEnabled },
  { id: 'socio', check: (s) => s.cotaHoldings.length > 0 },
  { id: 'socio-p2p', check: (s) => s.cotaHoldings.some((h) => h.remote) },
  { id: 'cambista', check: (s) => s.transactions.some((t) => t.category === 'cambio') },
  { id: 'investidor-global', check: (s) => s.journey.done },
  { id: 'estrategista', check: (s) => s.scenarioDecisions.length > 0 },
  { id: 'estudioso', check: (s) => s.completedLessons.length >= 5 },
  { id: 'mestre', check: (s) => s.completedLessons.length >= LESSONS.length },
  { id: 'anti-golpe', check: (s) => s.journey.scamSpotted === true || s.securityAnswers['golpe-lucro'] === true },
];

/** Na Glina só existem os prédios do anel (sem Cidade do Dinheiro, Banco ou Câmbio) e os textos usam os nomes dos pontos turísticos. */
const OLD_NAMES: [string, PlaceId][] = [['Distrito Empresarial', 'empresarial'], ['Mundo Digital', 'digital'], ['Economia Global Conectada', 'conectada'], ['Centro Global', 'global'], ['Biblioteca Financeira', 'biblioteca'], ['Centro Financeiro', 'financeiro']];
const LEAN_CACHE = new Map<string, Mission>();
function leanMission(m: Mission): Mission {
  const hit = LEAN_CACHE.get(m.id);
  if (hit) return hit;
  let { title, hint } = m;
  for (const [old, place] of OLD_NAMES) {
    const name = PLACE_MAP[place]?.name;
    if (name && name !== old) { title = title.split(old).join(name); hint = hint.split(old).join(name); }
  }
  if (m.id.startsWith('escape-')) hint = hint.replace(/Na Rua Wall Street( \(depois da Rua Nova\)| \(Parte 2\))?,?/, 'Depois de abrir o portal da praça (Parte 2), na Rua Wall Street,');
  const out = { ...m, title, hint };
  LEAN_CACHE.set(m.id, out);
  return out;
}
export function nextMission(s: GameState, unlocked: (env: EnvId) => boolean): Mission | null {
  const m = MISSIONS.find((x) => !s.missionsDone.includes(x.id) && unlocked(x.env) && (!LEAN || RING_ORDER.includes(x.env) || (x.id.startsWith('escape-') && x.id !== 'escape-impostos')));
  return m ? (LEAN ? leanMission(m) : m) : null;
}
