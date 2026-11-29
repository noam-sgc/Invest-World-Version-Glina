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
  comparacao: 'Ação × cota',
  papeis: 'Emissor, custódia, rede e contratos',
  diversificacao: 'Perfil e diversificação',
};

export const LEARNING_TEST: TestQuestion[] = [
  { concept: 'cota', q: '🍕 Uma empresa tem 100 cotas. Você comprou 10. Isso é…', options: ['A empresa inteira', '10% da participação', '10 produtos grátis'], answer: 1, explanation: '10 de 100 cotas = 10% da participação definida pelas regras.' },
  { concept: 'tokenizacao', q: '🪙 Tokenizar uma cota é…', options: ['Criar um registro digital dela', 'Garantir que ela vai valorizar', 'Trocar a cota por dinheiro vivo'], answer: 0, explanation: 'Tokenizar é representar digitalmente; não garante valor nem tira o risco.' },
  { concept: 'registro', q: '🔗 Um registro em blockchain garante…', options: ['Lucro certo', 'Dinheiro de volta se der errado', 'Que mudanças no registro fiquem visíveis'], answer: 2, explanation: 'O registro protege a informação, não o resultado do investimento.' },
  { concept: 'carteira', q: '👛 Para que serve a carteira?', options: ['Garantir rendimento', 'Acompanhar ativos e resultados', 'Escolher investimentos sozinha'], answer: 1, explanation: 'A carteira reúne e mostra seus ativos, saldos e resultados.' },
  { concept: 'risco', q: '📉 A empresa das suas cotas perdeu o maior cliente. A cota…', options: ['Pode cair de valor', 'Sobe sozinha', 'Não muda nunca'], answer: 0, explanation: 'Problemas na empresa afetam o valor da participação.' },
  { concept: 'comparacao', q: '📊 Qual a diferença entre ação e cota de uma empresa?', options: ['São a mesma coisa com nomes diferentes', 'Ação é de S.A. e pode ser negociada na bolsa; cota é de empresa Ltda e muda de dono por contrato', 'Cota sempre dá mais lucro que ação'], answer: 1, explanation: 'Ação é uma parte do capital de uma sociedade anônima (S.A.): quando a empresa é aberta, é negociada na bolsa e regulada. Cota é uma parte do capital de uma sociedade limitada (Ltda): é transferida por alteração do contrato social, sem bolsa, por isso costuma ser mais difícil de vender.' },
  { concept: 'papeis', q: '🔐 Quem guarda o ativo para o investidor?', options: ['O emissor', 'A custódia', 'O índice da bolsa'], answer: 1, explanation: 'Custódia é a guarda do ativo ou de suas chaves.' },
  { concept: 'risco', q: '🚨 "Lucro garantido de 40% ao mês!" Isso é…', options: ['Sinal de golpe', 'Uma ótima chance', 'Normal para tokens'], answer: 0, explanation: 'Ninguém garante lucro alto em ativo com risco: é alerta de golpe.' },
  { concept: 'diversificacao', q: '🧺 Diversificar entre países e ativos…', options: ['Garante lucro', 'Acaba com o risco do câmbio', 'Reduz riscos concentrados'], answer: 2, explanation: 'Diversificar equilibra riscos, mas não garante ganhos.' },
  { concept: 'diversificacao', q: '🌍 Antes de investir lá fora, pense em…', options: ['Prazo, risco e custos', 'Só em quanto vai ganhar', 'Dicas de redes sociais'], answer: 0, explanation: 'Objetivo, prazo, risco, câmbio e impostos vêm antes da decisão.' },
];

/** Etapa "explique com suas palavras" em múltipla escolha: qual frase explica melhor cada conceito. */
export const EXPLAIN_CHOICES: { key: string; label: string; q: string; options: string[]; answer: number }[] = [
  { key: 'cota', label: 'Cota', q: '🍕 Qual frase explica melhor o que é uma cota?', options: ['Um empréstimo com juros fixos', 'Uma parte de um conjunto, como uma fatia da empresa', 'Uma moeda digital'], answer: 1 },
  { key: 'tokenizacao', label: 'Tokenização', q: '🪙 E a tokenização?', options: ['Uma representação digital que NÃO garante valor', 'Uma garantia de lucro', 'Um tipo de poupança'], answer: 0 },
  { key: 'carteira', label: 'Carteira', q: '👛 E a carteira?', options: ['Um app que escolhe os investimentos', 'Um cofre que rende juros', 'Onde acompanho ativos, saldos e resultados'], answer: 2 },
  { key: 'registro', label: 'Registro', q: '🔗 E o registro em blockchain?', options: ['Garante que vou recuperar perdas', 'Guarda o histórico e mostra se alguém alterou', 'Faz a cota valorizar'], answer: 1 },
  { key: 'risco', label: 'Risco', q: '⚠️ E os riscos de uma cota tokenizada?', options: ['Posso perder: preço, empresa, golpes e falhas', 'Não existe risco com blockchain', 'Só existe risco se eu vender'], answer: 0 },
];

/** Palavras-chave usadas para dar feedback quando o jogador explica os conceitos com suas palavras. */
export const CONCEPT_KEYWORDS: Record<string, { label: string; prompt: string; keywords: string[]; model: string }> = {
  cota: { label: 'Cota', prompt: 'Explique com suas palavras: o que é uma cota?', keywords: ['parte', 'pedaco', 'fatia', 'participacao', 'divid', 'porcent', '%', 'fracao', 'conjunto'], model: 'Cota é uma parte de um conjunto. Se uma empresa tem 100 cotas, cada uma representa 1% da participação definida pelas regras.' },
  tokenizacao: { label: 'Tokenização', prompt: 'O que é tokenização e o que ela NÃO garante?', keywords: ['digital', 'represent', 'token', 'registro', 'nao garante', 'garante', 'blockchain', 'sistema'], model: 'Tokenização é criar uma representação digital de algo. Ela não garante valorização, direitos ou liquidez por si só.' },
  carteira: { label: 'Carteira', prompt: 'Para que serve a carteira?', keywords: ['acompanh', 'ativos', 'saldo', 'guard', 'particip', 'resultado', 'patrimonio', 'ver', 'control'], model: 'A carteira é onde acompanho meus ativos, cotas, saldos e resultados.' },
  registro: { label: 'Registro', prompt: 'O que um registro em blockchain garante e o que não garante?', keywords: ['alter', 'hash', 'bloco', 'evidente', 'historico', 'nao garante', 'transparen', 'mudar', 'fraude'], model: 'O registro guarda o histórico e deixa alterações evidentes, mas não garante que o ativo tenha valor nem que eu recupere perdas.' },
  risco: { label: 'Risco', prompt: 'Que riscos existem em uma cota tokenizada?', keywords: ['perd', 'cair', 'mercado', 'empresa', 'golpe', 'tecnolog', 'liquidez', 'hacker', 'falir', 'queda', 'operacional'], model: 'Posso perder dinheiro: o preço pode cair (mercado), a empresa pode ir mal, pode haver falhas tecnológicas, erros operacionais, falta de liquidez e golpes.' },
};
