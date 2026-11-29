import type { PlaceId } from '../types';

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
  { id: 'pretest', title: 'Teste inicial', instruction: 'Responda ao teste inicial para medirmos o que você já sabe.', place: null, station: null, lume: 'Vamos começar! Primeiro, um teste rápido: não tem problema errar.' },
  { id: 'cota', title: 'Entenda o que é uma cota', instruction: 'Vá ao Distrito Empresarial e use o Balcão do Mercado de Cotas para comprar cotas da Mundo Tech.', place: 'empresarial', station: 'cotas', lume: 'Siga o farol amarelo até o Distrito Empresarial. Lá, vá ao Balcão do Mercado de Cotas.' },
  { id: 'token', title: 'Veja a tokenização e o registro', instruction: 'Vá ao Mundo Digital e inspecione a Parede do registro (blockchain).', place: 'digital', station: 'blocos', lume: 'Agora vamos ver onde sua compra foi registrada: Mundo Digital, Parede do registro.' },
  { id: 'wallet', title: 'Acompanhe sua carteira', instruction: 'Abra a carteira da missão e avance alguns dias para ver sua cota mudar de valor.', place: null, station: null, lume: 'Toque em "Fazer agora" para abrir sua carteira e acompanhar a participação.' },
  { id: 'risk', title: 'Enfrente um risco', instruction: 'Vá à Economia Global Conectada e leia o Telão de notícias.', place: 'conectada', station: 'telao', lume: 'Uma notícia importante chegou! Vá ao Telão de notícias da Economia Global Conectada.' },
  { id: 'intl', title: 'Seu primeiro investimento internacional', instruction: 'Vá ao Centro Global e entre no Portal da missão: perfil, câmbio e carteira internacional.', place: 'global', station: 'missao', lume: 'Hora de olhar para o mundo! Centro Global, Portal da missão.' },
  { id: 'compare', title: 'Compare ação, cota e token', instruction: 'No Centro Global, use o Terminal internacional para comparar os tipos de ativos.', place: 'global', station: 'terminal', lume: 'Ainda no Centro Global: vá ao Terminal internacional e compare ação, cota e token.' },
  { id: 'explain', title: 'Explique com suas palavras', instruction: 'Vá à Biblioteca Financeira e use a Estante de módulos para explicar os 5 conceitos.', place: 'biblioteca', station: 'estantes', lume: 'Na Biblioteca, explique com suas palavras o que aprendeu. Estante de módulos!' },
  { id: 'final', title: 'Teste final e conquista', instruction: 'Na Biblioteca, faça o teste final no Terminal de quizzes.', place: 'biblioteca', station: 'quizzes', lume: 'Último passo! Terminal de quizzes da Biblioteca: teste final e conquista Investidor Global.' },
];

export const questStep = (i: number) => QUEST[Math.min(i, QUEST.length - 1)];
