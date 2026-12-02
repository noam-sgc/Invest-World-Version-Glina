/** Banco de perguntas dos Invest Games (os 11 temas do desafio). */
export interface GQ { topic: string; q: string; options: string[]; answer: number; why: string }

export const GQS: GQ[] = [
  { topic: 'Cota', q: 'O que é uma cota de um fundo de investimento?', options: ['Um pedacinho do fundo, como uma fatia de pizza', 'Um empréstimo ao banco', 'Um cartão de crédito'], answer: 0, why: 'Cada cota é uma fatia: quem compra vira dono de uma pequena parte de tudo o que o fundo tem.' },
  { topic: 'Token', q: 'O que é um token?', options: ['Um registro digital de algo do mundo real, como um certificado', 'Uma moeda de plástico', 'Um tipo de imposto'], answer: 0, why: 'O token funciona como um certificado digital: prova que algo existe e é de alguém.' },
  { topic: 'Cota tokenizada', q: 'O que são cotas tokenizadas?', options: ['Cotas representadas por tokens, que podem ser negociadas pela internet em pedacinhos menores', 'Cotas que só existem em papel', 'Cotas sem nenhum risco'], answer: 0, why: 'Com o token, comprar e vender pedacinhos fica mais rápido e com valores menores. O risco do investimento continua existindo.' },
  { topic: 'Offshore', q: 'O que é uma conta offshore, na prática?', options: ['Uma conta bancária ou empresa aberta em outro país, de forma legal', 'Uma conta secreta para esconder dinheiro', 'Uma conta que não paga taxas'], answer: 0, why: 'Offshore significa "fora do país". É legal quando declarada corretamente.' },
  { topic: 'Riscos', q: 'Qual destes é um risco de investir no exterior?', options: ['O dólar cair e o seu saldo, na sua moeda, diminuir', 'Receber dividendos', 'Ter uma corretora'], answer: 0, why: 'O câmbio muda o valor do que você tem fora: é o chamado risco cambial.' },
  { topic: 'Golpe', q: 'Alguém promete lucro garantido de 10% ao mês. O que fazer?', options: ['Desconfiar: lucro garantido e alto é sinal de golpe', 'Investir tudo rápido', 'Chamar os amigos'], answer: 0, why: 'Nenhum investimento sério garante retorno alto. Pressa e promessa fácil são sinais de golpe.' },
  { topic: 'Primeiro passo', q: 'Qual é o primeiro passo para investir no exterior?', options: ['Abrir conta em uma corretora que atue nesse mercado', 'Mandar dinheiro a um desconhecido', 'Esperar o dólar cair a zero'], answer: 0, why: 'A corretora é a porta de entrada: é por ela que você troca moeda e compra ativos lá fora.' },
  { topic: 'Corretora', q: 'Para que serve uma corretora?', options: ['Para comprar e vender ativos, como ações', 'Para guardar o seu CPF', 'Para emitir passaporte'], answer: 0, why: 'A corretora liga você ao mercado: ela executa as suas ordens de compra e venda.' },
  { topic: 'Impostos', q: 'Ao vender uma ação com lucro, o Imposto de Renda no Brasil incide sobre:', options: ['Apenas o lucro', 'Todo o valor vendido', 'Só o valor que você investiu'], answer: 0, why: 'Imposto de Renda de 15% apenas sobre o lucro. Sem lucro, sem imposto sobre o ganho.' },
  { topic: 'Ações', q: 'Ao comprar uma ação, você se torna:', options: ['Sócio da empresa (acionista)', 'Funcionário da empresa', 'Cliente do banco'], answer: 0, why: 'A ação é o menor pedaço de uma empresa: quem a compra vira acionista.' },
  { topic: 'Blockchain', q: 'O que é blockchain?', options: ['Um grande livro de registros digital, público e seguro, em blocos conectados', 'Um banco tradicional', 'Um cartão de crédito'], answer: 0, why: 'Os registros ficam organizados em blocos ligados em corrente, difíceis de alterar.' },
  { topic: 'Câmbio', q: 'Ao enviar dinheiro para investir fora, qual imposto incide sobre o câmbio?', options: ['IOF (0,38% sobre o valor enviado)', 'Nenhum', 'IPVA'], answer: 0, why: 'O IOF de câmbio incide sobre o valor enviado. É um custo a mais para considerar.' },
  { topic: 'Dividendos', q: 'Dividendos recebidos de uma empresa dos EUA têm:', options: ['Imposto retido lá fora (30%), descontado automaticamente', 'Isenção total', 'Cobrança só no ano seguinte'], answer: 0, why: 'O imposto é descontado na fonte, antes de o dinheiro chegar a você.' },
  { topic: 'Custódia', q: 'O que é custódia?', options: ['A guarda dos seus ativos por uma instituição autorizada', 'Um tipo de imposto', 'Uma moeda digital'], answer: 0, why: 'É como um guarda-volumes com comprovante no seu nome.' },
  { topic: 'Carteira', q: 'O que é a carteira de investimentos?', options: ['O conjunto dos ativos que você possui', 'Um cartão do banco', 'Uma conta sem saldo'], answer: 0, why: 'Na carteira ficam todos os seus ativos reunidos para você acompanhar.' },
];

export function shuffle<T>(a: T[]): T[] {
  const r = a.slice();
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
}

/** Embaralha as alternativas mantendo o índice da resposta certa. */
export function mixed(q: GQ): GQ {
  const idx = shuffle(q.options.map((_, i) => i));
  return { ...q, options: idx.map((i) => q.options[i]), answer: idx.indexOf(q.answer) };
}
