import type { Question } from './library';

/**
 * Teste de aprendizagem aplicado no início e no final das jornadas.
 * Foca nos cinco conceitos do desafio: cota, tokenização, carteira, registro e risco
 * — e nas diferenças entre cotas tokenizadas e ações, papéis e diversificação.
 */
export interface TestQuestion extends Question {
  concept: 'cota' | 'tokenizacao' | 'carteira' | 'registro' | 'risco' | 'comparacao' | 'papeis' | 'diversificacao';
}

export const CONCEPT_LABEL: Record<TestQuestion['concept'], string> = {
  cota: 'Cota',
  tokenizacao: 'Tokenização',
  carteira: 'Carteira',
  registro: 'Registro',
  risco: 'Risco',
  comparacao: 'Ações × cotas × tokens',
  papeis: 'Emissor, custódia, rede e contratos',
  diversificacao: 'Perfil e diversificação',
};

export const LEARNING_TEST: TestQuestion[] = [
  { concept: 'cota', q: 'Uma empresa fictícia foi dividida em 100 cotas iguais. Você comprou 10. O que isso representa?', options: ['Você é dono de toda a empresa', '10% da participação econômica definida pelas regras', 'Você tem direito a 10 produtos grátis', 'Você emprestou dinheiro à empresa com juros fixos'], answer: 1, explanation: '10 de 100 cotas = 10% da participação definida pelas regras.' },
  { concept: 'tokenizacao', q: 'O que significa "tokenizar" uma cota?', options: ['Garantir que ela vai valorizar', 'Criar uma representação digital dela em um sistema de registro', 'Transformar a cota em dinheiro vivo', 'Tornar a cota livre de riscos'], answer: 1, explanation: 'Tokenizar é representar digitalmente; não garante valor nem elimina riscos.' },
  { concept: 'registro', q: 'Registrar uma operação em uma blockchain garante que…', options: ['O investimento terá lucro', 'Você sempre vai conseguir vender', 'Alterações posteriores no registro ficam evidentes — mas não garante valor, liquidez ou recuperação de perdas', 'O governo devolve o dinheiro se der errado'], answer: 2, explanation: 'O registro protege a integridade da informação, não o resultado do investimento.' },
  { concept: 'carteira', q: 'Para que serve a carteira do investidor (como o app Minha Carteira)?', options: ['Só para guardar dinheiro em espécie', 'Acompanhar ativos, participações, saldos e resultados', 'Escolher automaticamente os melhores investimentos', 'Garantir rentabilidade'], answer: 1, explanation: 'A carteira reúne e mostra seus ativos e resultados.' },
  { concept: 'risco', q: 'A empresa emissora das cotas que você comprou perdeu seu principal cliente. O que pode acontecer?', options: ['Nada, cotas tokenizadas não têm risco', 'O valor das cotas pode cair e você pode ter perdas', 'O valor sobe automaticamente', 'A blockchain devolve seu dinheiro'], answer: 1, explanation: 'Problemas no emissor afetam o valor da participação: é o risco da empresa.' },
  { concept: 'comparacao', q: 'Qual a diferença principal entre uma ação e a cota tokenizada do Invest World?', options: ['Não há diferença', 'A ação é um valor mobiliário com direitos definidos por regras do mercado; a cota do jogo é uma representação fictícia definida pelas regras do jogo', 'A cota do jogo tem mais direitos legais que a ação', 'Ações não podem perder valor'], answer: 1, explanation: 'Ações seguem regras e regulação do mercado; a cota do jogo é educativa e fictícia.' },
  { concept: 'papeis', q: 'Quem guarda o ativo (ou as chaves de acesso a ele) em nome do investidor?', options: ['O emissor', 'A custódia (custodiante)', 'O contrato inteligente', 'O índice'], answer: 1, explanation: 'Custódia é a guarda do ativo ou de suas chaves.' },
  { concept: 'risco', q: 'Uma pessoa oferece "cotas tokenizadas com 40% de lucro garantido por mês". Isso é…', options: ['Uma ótima oportunidade', 'Um sinal de alerta: ninguém pode garantir lucro alto em ativo com risco', 'Normal para tokens', 'Garantido pela blockchain'], answer: 1, explanation: 'Promessas de ganho garantido e alto são típicas de golpes.' },
  { concept: 'diversificacao', q: 'Diversificar entre moedas, países e ativos…', options: ['Garante lucro', 'Pode reduzir riscos concentrados, sem garantir ganhos', 'Elimina o risco cambial', 'Só serve para quem tem muito dinheiro'], answer: 1, explanation: 'Diversificar equilibra riscos, mas não garante resultados.' },
  { concept: 'diversificacao', q: 'Antes de investir no exterior, quais perguntas fazem sentido?', options: ['Só "quanto vou ganhar?"', 'Objetivo, prazo, tolerância a risco, custos de câmbio, impostos e riscos do ativo', 'Qual é a cor da moeda', 'Nenhuma, basta seguir dicas de redes sociais'], answer: 1, explanation: 'Perfil, custos, tributação e riscos vêm antes da decisão.' },
];

/** Palavras-chave usadas para dar feedback quando o jogador explica os conceitos com suas palavras. */
export const CONCEPT_KEYWORDS: Record<string, { label: string; prompt: string; keywords: string[]; model: string }> = {
  cota: { label: 'Cota', prompt: 'Explique com suas palavras: o que é uma cota?', keywords: ['parte', 'pedaco', 'fatia', 'participacao', 'divid', 'porcent', '%', 'fracao', 'conjunto'], model: 'Cota é uma parte de um conjunto. Se uma empresa tem 100 cotas, cada uma representa 1% da participação definida pelas regras.' },
  tokenizacao: { label: 'Tokenização', prompt: 'O que é tokenização e o que ela NÃO garante?', keywords: ['digital', 'represent', 'token', 'registro', 'nao garante', 'garante', 'blockchain', 'sistema'], model: 'Tokenização é criar uma representação digital de algo. Ela não garante valorização, direitos ou liquidez por si só.' },
  carteira: { label: 'Carteira', prompt: 'Para que serve a carteira?', keywords: ['acompanh', 'ativos', 'saldo', 'guard', 'particip', 'resultado', 'patrimonio', 'ver', 'control'], model: 'A carteira é onde acompanho meus ativos, cotas, saldos e resultados.' },
  registro: { label: 'Registro', prompt: 'O que um registro em blockchain garante e o que não garante?', keywords: ['alter', 'hash', 'bloco', 'evidente', 'historico', 'nao garante', 'transparen', 'mudar', 'fraude'], model: 'O registro guarda o histórico e deixa alterações evidentes, mas não garante que o ativo tenha valor nem que eu recupere perdas.' },
  risco: { label: 'Risco', prompt: 'Que riscos existem em uma cota tokenizada?', keywords: ['perd', 'cair', 'mercado', 'empresa', 'golpe', 'tecnolog', 'liquidez', 'hacker', 'falir', 'queda', 'operacional'], model: 'Posso perder dinheiro: o preço pode cair (mercado), a empresa pode ir mal, pode haver falhas tecnológicas, erros operacionais, falta de liquidez e golpes.' },
};
