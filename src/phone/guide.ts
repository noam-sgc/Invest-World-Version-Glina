import { ASSET_MAP } from '../data/assets';
import type { GameState } from '../store/game';
import type { AppId, Track } from '../types';
import { LEAN } from '../edition';

/**
 * Trilha de aprendizagem do Lume DENTRO do celular.
 * Cada passo explica em linguagem simples, diz exatamente o que tocar e avisa o pré-requisito.
 * Os passos se completam sozinhos quando a ação é feita e se adaptam à modalidade e ao estágio do jogador.
 */
export interface GuideStep {
  id: string;
  app: AppId;
  /** aba/ação principal dentro do app (texto curto para o balão) */
  where: string;
  title: string;
  /** o que é isso, para iniciantes */
  lume: string;
  /** o que fazer agora */
  todo: string;
  /** mini-aula relacionada (data/minis.ts) */
  mini?: string;
  /** conclusão automática pelo estado do jogo */
  done: (s: GameState) => boolean;
  /** pré-requisito: devolve o aviso (e para onde ir) se ainda falta algo */
  prereq?: (s: GameState) => { msg: string; app: AppId; label: string } | null;
  track?: Track;
}

const opened = (id: string) => (s: GameState) => (s.appsOpened ?? []).includes(id);
const hasLocalPos = (s: GameState) => Object.keys(s.positions).some((id) => ASSET_MAP[id]?.market === 'BR');
const hasForeignPos = (s: GameState) => Object.keys(s.positions).some((id) => ASSET_MAP[id] && ASSET_MAP[id].market !== 'BR');
const hasFx = (s: GameState) => Object.values(s.fxBalance).some((v) => v > 0.0001);
const soldAsset = (s: GameState) => s.transactions.some((t) => /^Venda de \d+ [A-Z0-9-]{3,}/.test(t.description));
const needMoney = (min: number) => (s: GameState) => (s.cash < min ? { msg: `Seu saldo está baixo (você precisa de pelo menos ${Math.round(min)} na moeda da casa). Guarde menos em outros lugares ou resgate uma aplicação.`, app: 'carteira' as AppId, label: 'Ver minha carteira' } : null);
const needFx = (s: GameState) => (hasFx(s) ? null : { msg: 'Antes você precisa ter saldo na moeda estrangeira. Faça o passo do Câmbio primeiro.', app: 'cambio' as AppId, label: 'Ir ao Câmbio' });

const COMMON: GuideStep[] = [
  { id: 'c-carteira', app: 'carteira', where: 'Resumo', title: 'Conheça a sua carteira', lume: 'A carteira mostra tudo o que você tem: saldo, investimentos, empresas e metas. Seu patrimônio é a soma de tudo.', todo: 'Abra o app Minha Carteira e olhe o gráfico de distribuição.', done: opened('carteira') },
  { id: 'c-banco', app: 'banco', where: 'Poupança', title: 'Guarde um dinheirinho', lume: 'O Banco é o lugar mais simples para começar: o dinheiro guardado rende juros todo mês. Quanto mais cedo você guarda, mais os juros trabalham por você.', todo: 'Abra o Banco, digite um valor e toque em Depositar na poupança.', done: (s) => s.fixedIncome.length > 0, prereq: needMoney(50), mini: undefined },
  { id: 'c-tesouro', app: 'tesouro', where: 'Aplicar', title: 'Invista no Tesouro Selic', lume: 'Tesouro Selic é emprestar dinheiro ao governo do jogo: rende conforme a taxa Selic e é bem seguro. Serve como reserva de emergência.', todo: 'Abra o Tesouro, escolha Tesouro Selic e toque em Aplicar.', done: (s) => s.fixedIncome.some((h) => h.defId === 'tselic'), prereq: needMoney(100) },
  { id: 'c-mercado', app: 'bolsa', where: '🎓 Como funciona', title: 'Entenda como funciona o mercado', lume: 'Antes de comprar ações, vale entender o básico: uma ação é um pedacinho de empresa e o preço muda com quem compra e quem vende.', todo: 'Abra o IW Investimentos e leia a aba 🎓 Como funciona.', mini: 'mercado', done: opened('bolsa') },
  { id: 'c-comprar', app: 'bolsa', where: 'Mercado local → ativo → Comprar', title: 'Compre sua primeira ação', lume: 'Escolha uma empresa que você entende, veja o gráfico e comece pequeno. A taxa da bolsa já está incluída no total.', todo: 'No IW Investimentos, toque em uma ação (ex.: Bradescol), escolha 1 unidade e toque em Comprar.', mini: 'comprar', done: hasLocalPos, prereq: needMoney(100) },
  { id: 'c-vender', app: 'bolsa', where: 'Ativo → Vender', title: 'Aprenda a vender', lume: 'Vender é o caminho de volta: você transforma a ação em dinheiro de novo. O preço pode estar maior ou menor do que você pagou.', todo: 'Abra a ação que você comprou e toque em Vender (pode vender só uma parte).', done: soldAsset, prereq: (s) => (hasLocalPos(s) ? null : { msg: 'Você precisa ter uma ação para vender. Faça a compra primeiro.', app: 'bolsa', label: 'Ir ao IW Investimentos' }) },
  { id: 'c-cotas', app: 'cotas', where: 'Empresas → cota → Comprar', title: 'Compre cotas de uma empresa', lume: 'Cota é uma fatia de uma empresa que ainda não está na bolsa. É mais arriscado e menos líquido do que uma ação, mas dá acesso a negócios pequenos.', todo: 'No Mercado de Cotas, abra uma empresa (ex.: Mundo Tech) e compre 1 cota.', mini: 'cotas', done: (s) => s.cotaHoldings.some((h) => !h.currency), prereq: needMoney(30) },
  { id: 'c-empresa', app: 'empresa', where: 'Criar empresa', title: 'Crie a sua empresa', lume: 'Ter uma empresa é ser dona(o) de um negócio: você escolhe o que vende, o preço e se aluga ou compra o ponto. Depois pode vender cotas ou ações dela.', todo: 'Abra Minha Empresa, escolha nome, produto e ponto, e toque em Criar empresa.', done: (s) => !!s.company, prereq: needMoney(1500) },
];

const INTL: GuideStep[] = [
  { id: 'i-cambio', app: 'cambio', where: 'Converter', title: 'Troque dinheiro por outra moeda', lume: 'Para investir lá fora você paga na moeda de lá. O Câmbio troca a sua moeda por outra, com um pequeno custo (o spread). Sua moeda da casa é a da cidade onde você está.', todo: 'Abra o Câmbio, escolha uma moeda, digite um valor e toque em Converter.', mini: 'cambio', done: hasFx, prereq: needMoney(100) },
  { id: 'i-mundial', app: 'bolsaint', where: '🎓 Como funciona', title: 'Conheça a Bolsa Mundial', lume: 'A Bolsa Mundial é a corretora internacional: ela negocia ações das bolsas dos Estados Unidos, França e Japão. Funciona como as grandes bolsas do mundo real, mas fictícia.', todo: 'Abra a Bolsa Mundial e leia a aba 🎓 Como funciona.', mini: 'bolsamundial', done: opened('bolsaint') },
  { id: 'i-compra', app: 'bolsaint', where: 'Mercado → ativo → Comprar', title: 'Compre uma ação estrangeira', lume: 'Cada ativo é negociado na moeda da sua bolsa. Você usa o saldo que comprou no Câmbio. O resultado soma o que o ativo faz com o que a moeda faz.', todo: 'Na Bolsa Mundial, toque em uma ação, escolha 1 unidade e toque em Comprar.', mini: 'internacional', done: hasForeignPos, prereq: needFx },
  { id: 'i-cotas', app: 'cotasint', where: 'Empresas → cota → Comprar', title: 'Negocie cotas internacionais', lume: 'O Mercado de Cotas Mundial negocia empresas fechadas de outros países, em moeda estrangeira. O risco é duplo: a empresa e a moeda.', todo: 'Abra as Cotas Mundiais e compre 1 cota de uma empresa.', mini: 'cotasint', done: (s) => s.cotaHoldings.some((h) => !!h.currency), prereq: needFx },
  { id: 'i-patrimonio', app: 'carteira', where: '🌍 Patrimônio em várias moedas', title: 'Veja seu patrimônio em várias moedas', lume: 'Na moeda da casa seu patrimônio fica fixo. Nas outras moedas ele muda com o câmbio: é assim que o risco cambial aparece.', todo: 'Abra a Carteira e toque em outras moedas no cartão "Patrimônio em várias moedas".', done: (s) => hasFx(s) && (s.appsOpened ?? []).includes('carteira'), prereq: needFx },
  { id: 'i-ipo', app: 'empresa', where: 'Ações na Bolsa', title: 'Liste sua empresa no exterior (opcional)', lume: 'Sua empresa também pode abrir capital em uma bolsa estrangeira, com ações em moeda estrangeira. Dá acesso a investidores de fora, mas o preço passa a depender do câmbio.', todo: 'Em Minha Empresa, aba Ações na Bolsa, escolha uma bolsa estrangeira e abra o capital.', done: (s) => [s.company, ...(s.otherCompanies ?? [])].some((c) => !!c?.ipo?.currency), prereq: (s) => (s.company ? null : { msg: 'Você precisa criar uma empresa primeiro.', app: 'empresa', label: 'Criar empresa' }) },
];

export function trailFor(track: Track | undefined): GuideStep[] {
  // as duas trilhas têm tudo: a nacional vem primeiro e a internacional continua depois; a modalidade só muda por onde o Lume começa
  if (LEAN) return INTL; // Versão Glina: sem a aula nacional no celular
  return track === 'internacional' ? [...COMMON, ...INTL] : [...COMMON, ...INTL];
}

/** Passos já feitos (marcados antes ou cumpridos pelo estado atual). */
export function isStepDone(st: GuideStep, s: GameState) {
  return (s.guideDone ?? []).includes(st.id) || st.done(s);
}

/** Primeiro passo que ainda falta: é o que o Lume mostra agora. */
export function currentStep(s: GameState): { step: GuideStep; index: number; total: number } | null {
  if (s.guideOff) return null;
  const trail = trailFor(s.track);
  const i = trail.findIndex((st) => !isStepDone(st, s));
  return i < 0 ? null : { step: trail[i], index: i, total: trail.length };
}
