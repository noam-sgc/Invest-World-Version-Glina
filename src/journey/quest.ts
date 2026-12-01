import type { PlaceId } from '../types';
import { LEAN } from '../edition';
import { PLACE_MAP } from '../data/lessons';

/**
 * Jornada curta (hackathon) dentro da cidade: um passo a passo com destino,
 * instrução clara e um fim. Cada passo abre a etapa da missão no ponto indicado.
 */
export interface QuestStep {
  id: string;
  title: string;
  instruction: string;
  place: PlaceId | null; // null = feito pelo botão "Fazer agora"
  station: string | null;
  lume: string;
}

export const QUEST: QuestStep[] = [
  { id: 'pretest', title: 'Desafio relâmpago', instruction: 'Toque em "Fazer agora": o Lume faz perguntas rápidas de múltipla escolha aqui na cidade.', place: null, station: null, lume: 'Vamos começar! Toque em "Fazer agora" para o desafio relâmpago: perguntas rápidas, só tocar na resposta.' },
  { id: 'cota', title: 'Entenda o que é uma cota', instruction: 'Vá ao Distrito Empresarial e use o Balcão do Mercado de Cotas para comprar cotas da Mundo Tech.', place: 'empresarial', station: 'cotas', lume: 'Siga o farol amarelo até o Distrito Empresarial. Lá, vá ao Balcão do Mercado de Cotas.' },
  { id: 'token', title: 'Veja a tokenização e o registro', instruction: 'Vá ao Mundo Digital e inspecione a Parede do registro (blockchain).', place: 'digital', station: 'blocos', lume: 'Agora vamos ver onde sua compra foi registrada: Mundo Digital, Parede do registro.' },
  { id: 'wallet', title: 'Acompanhe sua carteira', instruction: 'Abra a carteira da missão e avance alguns dias para ver sua cota mudar de valor.', place: null, station: null, lume: 'Toque em "Fazer agora" para abrir sua carteira e acompanhar a participação.' },
  { id: 'risk', title: 'Enfrente um risco', instruction: 'Vá à Economia Global Conectada e leia o Telão de notícias.', place: 'conectada', station: 'telao', lume: 'Uma notícia importante chegou! Vá ao Telão de notícias da Economia Global Conectada.' },
  { id: 'intl', title: 'Seu primeiro investimento internacional', instruction: 'Vá ao Centro Global e entre no Portal da missão: perfil, câmbio e carteira internacional.', place: 'global', station: 'missao', lume: 'Hora de olhar para o mundo! Centro Global, Portal da missão.' },
  { id: 'compare', title: 'Compare ação, cota e token', instruction: 'No Centro Global, use o Terminal internacional para comparar os tipos de ativos.', place: 'global', station: 'terminal', lume: 'Ainda no Centro Global: vá ao Terminal internacional e compare ação, cota e token.' },
  { id: 'explain', title: 'Explique com suas palavras', instruction: 'Vá à Biblioteca Financeira e, na Estante de módulos, escolha a frase que explica cada conceito.', place: 'biblioteca', station: 'estantes', lume: 'Na Biblioteca, vá à Estante de módulos e escolha a frase que explica melhor cada conceito.' },
  { id: 'final', title: 'Desafio final e conquista', instruction: 'Toque em "Fazer agora": o Lume faz o desafio final aqui mesmo na cidade, só com múltipla escolha.', place: null, station: null, lume: 'Último passo! Toque em "Fazer agora" e responda ao desafio final comigo, aqui na cidade.' },
];

const INTL_STEPS: QuestStep[] = [QUEST[5], QUEST[6]];
const NAT_STEPS: QuestStep[] = [
  { id: 'natinv', title: 'Seu primeiro investimento nacional', instruction: 'Toque em "Fazer agora": o Lume te guia pelo celular para aplicar no Tesouro Selic e comprar uma ação do mercado local.', place: null, station: null, lume: 'Hora de investir no seu país! Toque em "Fazer agora": eu te guio, pelo celular, no Tesouro Selic e na primeira ação.' },
  { id: 'compare', title: 'Compare ação, cota e token', instruction: 'Toque em "Fazer agora" e classifique frases como ação, cota ou token.', place: null, station: null, lume: 'Vamos comparar! Toque em "Fazer agora" e classifique cada frase como ação, cota ou token.' },
];
/** Na modalidade Nacional a jornada curta não passa pelo Centro Global: os passos 6 e 7 são feitos no celular. */
export function setQuestTrack(track: string | undefined) {
  const nat = track === 'nacional';
  QUEST[5] = nat ? NAT_STEPS[0] : INTL_STEPS[0];
  QUEST[6] = nat ? NAT_STEPS[1] : INTL_STEPS[1];
}

/** Na versão Glina os lugares têm o nome dos pontos turísticos da cidade: o texto do passo acompanha. */
const OLD_NAMES: [string, PlaceId][] = [['Distrito Empresarial', 'empresarial'], ['Mundo Digital', 'digital'], ['Economia Global Conectada', 'conectada'], ['Centro Global', 'global'], ['Biblioteca Financeira', 'biblioteca']];
export const questStep = (i: number): QuestStep => {
  const st = QUEST[Math.min(i, QUEST.length - 1)];
  if (!LEAN) return st;
  let instruction = st.instruction;
  let lume = st.lume;
  for (const [old, place] of OLD_NAMES) {
    const name = PLACE_MAP[place]?.name;
    if (name && name !== old) { instruction = instruction.split(old).join(name); lume = lume.split(old).join(name); }
  }
  return instruction === st.instruction && lume === st.lume ? st : { ...st, instruction, lume };
};
