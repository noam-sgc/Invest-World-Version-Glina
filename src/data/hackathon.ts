import { registerLocalizable } from '../utils';
/**
 * Material do desafio 01 · "Meu primeiro investimento internacional".
 * Transformar cinco conceitos (cota, tokenização, carteira, registro e risco) em decisões
 * que uma pessoa iniciante consiga explicar com suas próprias palavras.
 * Todos os números são inventados (simulação). Pesquisa e revisão das fontes: 28/10/2026.
 */

/** Frase que a pessoa deve conseguir dizer ao final, para cada conceito. */
export const TARGET_SENTENCES: { concept: string; icon: string; sentence: string }[] = [
  { concept: 'Cota', icon: '🍕', sentence: 'Uma cota é uma parte de um investimento ou empresa; ter mais cotas significa participar mais dos ganhos e também das perdas.' },
  { concept: 'Tokenização', icon: '🪙', sentence: 'Tokenizar é registrar um direito como um token digital; isso muda a forma de registrar e transferir, mas não garante lucro nem que eu consiga vender.' },
  { concept: 'Carteira', icon: '👛', sentence: 'A carteira mostra tudo o que eu tenho investido e em que moeda, para eu acompanhar o resultado e não depender de um ativo só.' },
  { concept: 'Registro', icon: '📜', sentence: 'O registro mostra quem é dono e as movimentações, mas não diz se o investimento é bom nem prova, sozinho, que o ativo existe.' },
  { concept: 'Risco', icon: '⚠️', sentence: 'Risco é a chance de o resultado ser diferente do esperado: o preço pode cair, o câmbio pode mudar e posso precisar vender na hora errada.' },
];

/** Glossário: termo, uma frase, analogia, limite da analogia e fonte. */
export const GLOSSARY_PLUS: { term: string; phrase: string; analogy: string; limit: string; source: { name: string; url: string } }[] = [
  { term: 'Cota', phrase: 'Parte de um fundo ou do capital de uma empresa.', analogy: 'Uma fatia de pizza.', limit: 'As fatias de uma pizza não mudam de valor; uma cota pode valer mais ou menos ao longo do tempo.', source: { name: 'CVM · Portal do Investidor', url: 'https://www.gov.br/investidor/pt-br' } },
  { term: 'Tokenização', phrase: 'Representar um direito ou ativo como um token digital em um sistema de registro.', analogy: 'Trocar o ingresso de papel por um ingresso no celular.', limit: 'O ingresso digital não garante que o show seja bom; o token não garante que o investimento dê lucro ou tenha comprador.', source: { name: 'CVM · Portal do Investidor', url: 'https://www.gov.br/investidor/pt-br' } },
  { term: 'Token', phrase: 'Unidade digital que representa algo segundo as regras de quem o emitiu.', analogy: 'Uma ficha de fliperama.', limit: 'A ficha só vale onde é aceita; um token só vale o que o emissor e os documentos garantem.', source: { name: 'CVM · Cuidados ao investir', url: 'https://www.gov.br/investidor/pt-br/investir/cuidados-ao-investir/evitando-problemas' } },
  { term: 'Carteira', phrase: 'Conjunto de todos os investimentos de uma pessoa.', analogy: 'Uma mochila com vários objetos.', limit: 'Na mochila os objetos não mudam de valor; na carteira cada investimento sobe e desce, e o câmbio muda o valor dos que estão em outra moeda.', source: { name: 'CVM · Risco e retorno', url: 'https://www.gov.br/investidor/pt-br/investir/antes-de-investir/entenda-as-caracteristicas-dos-investimentos/risco-e-a-relacao-risco-x-retorno' } },
  { term: 'Registro', phrase: 'Anotação oficial de quem é dono de um ativo e de suas movimentações.', analogy: 'A certidão de um imóvel no cartório.', limit: 'Um registro público pode mostrar uma movimentação, mas não a qualidade do investimento.', source: { name: 'CVM · Portal do Investidor', url: 'https://www.gov.br/investidor/pt-br' } },
  { term: 'Blockchain', phrase: 'Registro digital compartilhado em blocos ligados, difícil de alterar sem que se perceba.', analogy: 'Um caderno com várias cópias, em que cada página carimba a anterior.', limit: 'O caderno prova o que foi anotado, não que a anotação corresponde a algo real ou valioso.', source: { name: 'CVM · Cuidados ao investir', url: 'https://www.gov.br/investidor/pt-br/investir/cuidados-ao-investir/evitando-problemas' } },
  { term: 'Risco', phrase: 'Chance de o resultado de um investimento ser diferente do esperado, inclusive com perdas.', analogy: 'A previsão do tempo para um passeio.', limit: 'A previsão do tempo usa modelos estáveis; no mercado, o passado não garante o futuro.', source: { name: 'CVM · Risco e retorno', url: 'https://www.gov.br/investidor/pt-br/investir/antes-de-investir/entenda-as-caracteristicas-dos-investimentos/risco-e-a-relacao-risco-x-retorno' } },
  { term: 'Risco cambial', phrase: 'Perda ou ganho causado pela variação entre a moeda do investimento e a sua moeda.', analogy: 'Comprar algo em outra moeda e o “preço de conversão” mudar no caminho.', limit: 'Não é só no caminho: enquanto o dinheiro está lá fora, o câmbio muda todos os dias.', source: { name: 'CVM · Risco e retorno', url: 'https://www.gov.br/investidor/pt-br/investir/antes-de-investir/entenda-as-caracteristicas-dos-investimentos/risco-e-a-relacao-risco-x-retorno' } },
  { term: 'Liquidez', phrase: 'Facilidade de transformar um investimento em dinheiro sem perder valor.', analogy: 'Vender um tênis usado: alguns vendem rápido, outros demoram.', limit: 'Mesmo um ativo “líquido” pode ter que ser vendido com desconto em momentos de crise.', source: { name: 'CVM · Risco e retorno', url: 'https://www.gov.br/investidor/pt-br/investir/antes-de-investir/entenda-as-caracteristicas-dos-investimentos/risco-e-a-relacao-risco-x-retorno' } },
  { term: 'Diversificação', phrase: 'Distribuir o dinheiro entre investimentos que reagem de formas diferentes.', analogy: 'Não colocar todos os ovos na mesma cesta.', limit: 'Diversificar reduz riscos concentrados, mas não elimina todos os riscos (uma crise pode afetar quase tudo).', source: { name: 'CVM · Cuidados ao investir', url: 'https://www.gov.br/investidor/pt-br/investir/cuidados-ao-investir/evitando-problemas' } },
  { term: 'Custódia', phrase: 'Guarda dos ativos em nome do investidor por uma instituição autorizada.', analogy: 'Um guarda-volumes com comprovante no seu nome.', limit: 'O guarda-volumes protege o objeto, mas não impede que ele perca valor.', source: { name: 'CVM · Portal do Investidor', url: 'https://www.gov.br/investidor/pt-br' } },
];

/** Cartões de cenário (simulação com números inventados). */
export interface ScenarioCard {
  id: string;
  title: string;
  icon: string;
  setup: string;
  assetUsd: number; // variação do preço do ativo em dólar
  fx: number; // variação do dólar em moeda local
  early?: { discount: number; tax: number; fee: number }; // resgate antes do prazo
  lesson: string;
  blockchain: string;
  /** cartão sem conta de saldo: a escolha principal é esta pergunta */
  noMath?: boolean;
  /** pergunta rápida (veio dos cartões do Tabuleiro do Investidor) */
  quiz?: { q: string; opts: string[]; ans: number; why: string };
}

export const SCENARIOS: ScenarioCard[] = [
  {
    id: 'sobe-cai',
    title: 'O ativo sobe e o dólar cai',
    icon: '📈💵📉',
    setup: 'Você investiu 1.000 (na sua moeda) em cotas de um fundo que investe lá fora, quando o dólar valia 5,00. Em um ano, a cota sobe 10% em dólar, mas o dólar cai para 4,40 (−12%).',
    assetUsd: 0.1,
    fx: -0.12,
    lesson: 'O ativo foi bem, mas o câmbio levou parte (ou todo) o ganho: em moeda local o resultado é menor do que os 10%.',
    blockchain: 'Registrar as cotas em blockchain não mudaria nada aqui: o registro não controla o preço nem o câmbio.',
    quiz: { q: "Neste cenário, o que tende a acontecer com o saldo na sua moeda?", opts: ["Cai, ou sobe bem menos, porque a queda do dólar come o ganho da cota", "Sobe mais que 10%", "Fica exatamente igual", "A blockchain compensa a queda do dólar"], ans: 0, why: "Na sua moeda valem os dois movimentos juntos: preço do ativo e câmbio. O registro não muda isso." },
  },
  {
    id: 'cai-sobe',
    title: 'O ativo cai e o dólar sobe',
    icon: '📉💵📈',
    setup: 'Mesmo investimento de 1.000. Em um ano, a cota cai 15% em dólar, mas o dólar sobe de 5,00 para 5,50 (+10%).',
    assetUsd: -0.15,
    fx: 0.1,
    lesson: 'O câmbio amorteceu a queda: em moeda local você perde menos do que os 15%. Por isso, a mesma aplicação pode dar resultados diferentes dependendo da moeda em que você mede.',
    blockchain: 'O token continua existindo e registrado, mas isso não impede a perda do ativo.',
    quiz: { q: "O que esse cenário mostra?", opts: ["A alta do dólar pode compensar parte (ou toda) a queda do ativo", "Que cota em dólar nunca cai", "Que o dólar sempre sobe", "Que o câmbio não afeta investimentos no exterior"], ans: 0, why: "Câmbio pode ajudar ou atrapalhar. Por isso ele é um risco separado, nem bom nem ruim por si só." },
  },
  {
    id: 'sobe-sobe',
    title: 'O ativo sobe e o dólar também',
    icon: '📈💵📈',
    setup: 'Você investiu 1.000 (na sua moeda) em cotas de um fundo que investe lá fora, quando o dólar valia 5,00. Em um ano, a cota sobe 12% em dólar e o dólar sobe de 5,00 para 5,40 (+8%).',
    assetUsd: 0.12,
    fx: 0.08,
    lesson: 'Os dois movimentos jogaram a favor: o ativo valorizou e o dólar também. Em moeda local o ganho é maior que os 12%. Mas lembre: o câmbio pode virar contra você no ano seguinte.',
    blockchain: 'O registro em blockchain só comprova que as cotas são suas; o ganho veio do preço do ativo e do câmbio.',
  },
  {
    id: 'lateral-sobe',
    title: 'O ativo fica parado, mas o dólar sobe',
    icon: '➖💵📈',
    setup: 'Mesmo investimento de 1.000. Em um ano, o preço da cota em dólar não muda, mas o dólar sobe de 5,00 para 5,50 (+10%).',
    assetUsd: 0,
    fx: 0.1,
    lesson: 'Todo o ganho veio do câmbio: o ativo não rendeu nada em dólar. Quem investe fora também está apostando (querendo ou não) na moeda.',
    blockchain: 'A tokenização não cria rendimento: sem o câmbio, o saldo ficaria igual.',
  },
  {
    id: 'diversificar',
    title: 'Diversificar: um pouco de cada país',
    icon: '🌍🧺📈',
    setup: 'Você dividiu as 1.000 em partes iguais entre ativos de países diferentes. Em um ano, os ativos sobem 6% em média em dólar e o dólar fica estável em 5,00.',
    assetUsd: 0.06,
    fx: 0,
    lesson: 'Espalhar o dinheiro em vários lugares não elimina o risco, mas evita depender de um só. Aqui o resultado foi um ganho moderado e sem susto cambial.',
    blockchain: 'Tokens de vários países podem ficar numa mesma carteira digital, o que ajuda a acompanhar tudo em um só lugar.',
    quiz: { q: "Ter todo o dinheiro em um único ativo…", opts: ["Aumenta a dependência do que acontece com aquele ativo", "É a forma mais segura de investir", "Elimina o risco de câmbio", "Garante retorno maior"], ans: 0, why: "Diversificar não garante lucro, mas reduz a dependência de uma só coisa." },
  },
  {
    id: 'resgate',
    title: 'Precisei resgatar antes do prazo',
    icon: '⏱️💸',
    setup: 'Você aplicou 1.000 em um título com vencimento em 2 anos. Seis meses depois, surgiu uma emergência e você precisou do dinheiro. Para vender antes, aceitou um desconto de 4% (marcação a mercado), pagou imposto maior por ser prazo curto e uma taxa de 0,5%.',
    assetUsd: 0,
    fx: 0,
    early: { discount: 0.04, tax: 0.225, fee: 0.005 },
    lesson: 'Liquidez também é risco: vender na hora errada pode custar caro. Por isso a reserva de emergência fica em algo que dá para resgatar a qualquer momento sem perda.',
    blockchain: 'Um token desse título também não garantiria comprador nem preço: liquidez depende de quem quer comprar.',
    quiz: { q: "Qual risco está mais ligado a precisar do dinheiro antes do prazo?", opts: ["Liquidez: pode ser difícil vender rápido, ou só com desconto", "Nenhum: investimento sempre pode ser vendido pelo mesmo preço", "Risco do registro: a rede pode apagar o token", "Risco zero, porque o dólar protege"], ans: 0, why: "Por isso o prazo do objetivo importa: dinheiro que pode ser necessário em breve pede mais cuidado." },
  },
  {
    id: 'perguntas',
    title: 'Perguntas antes de investir',
    icon: '❓🔍🪙',
    setup: 'Um amigo manda um link: “compre esta cota tokenizada, todo mundo está comprando!”. Antes de colocar 1.000 nela, vale perguntar: quem emitiu? O que a cota dá direito? Quem guarda (custódia)? Quais são os riscos, as taxas e os impostos? E se o emissor deixar de existir?',
    assetUsd: 0,
    fx: 0,
    noMath: true,
    lesson: 'Essas perguntas olham o que existe por trás do token, e não só a tecnologia ou a moda. Se ninguém sabe responder, é sinal de alerta.',
    blockchain: 'A blockchain mostra que o token existe e de quem ele é, mas não diz se o investimento por trás dele é bom.',
    quiz: { q: 'Qual destas é a pergunta mais importante antes de investir?', opts: ['Quem emitiu, o que a cota dá direito, quem guarda e quais são os riscos', 'Quanto o preço subiu na última semana', 'Quantas pessoas já compraram', 'Se o nome é bonito'], ans: 0, why: 'Olhar o emissor, os direitos, a custódia e os riscos protege mais do que seguir a moda.' },
  },
];

/** Uma pergunta que revela compreensão (sem o gabarito no enunciado). */
export const KEY_QUESTION = {
  scenario: 'Cenário fictício: o preço da cota em dólar permanece igual, mas o dólar passa a valer menos na sua moeda.',
  q1: { q: 'O seu saldo, medido na sua moeda, pode cair?', options: ['Sim, porque cada dólar agora vale menos na minha moeda', 'Não, porque o preço da cota não mudou', 'Não, porque o investimento está registrado', 'Só se a empresa falir'], answer: 0, explanation: 'O saldo na sua moeda = preço em dólar × cotação. Se a cotação cai, o saldo cai, mesmo com o preço da cota parado (risco cambial).' },
  q2: { q: 'O registro em blockchain impediria essa perda?', options: ['Não: o registro mostra quem é dono, mas não controla o câmbio nem o preço', 'Sim, a blockchain protege o valor', 'Sim, se o token for verificado', 'Só se a rede for pública'], answer: 0, explanation: 'Câmbio, preço do ativo e registro são coisas diferentes: a tecnologia de registro não elimina os riscos de mercado e de câmbio.' },
};

/** Referências comentadas. */
export const REFERENCES = [
  { name: 'CVM · Risco e retorno', lang: 'Português', url: 'https://www.gov.br/investidor/pt-br/investir/antes-de-investir/entenda-as-caracteristicas-dos-investimentos/risco-e-a-relacao-risco-x-retorno', note: 'Explica risco de mercado e oscilações. Usada para revisar as analogias e evitar prometer segurança ou retorno.' },
  { name: 'CVM · Cuidados ao investir', lang: 'Português', url: 'https://www.gov.br/investidor/pt-br/investir/cuidados-ao-investir/evitando-problemas', note: 'Riscos e cuidados do investidor. Base para as perguntas a fazer antes de investir; diversificar não elimina todos os riscos.' },
  { name: 'W3C WAI · Estrutura de páginas', lang: 'Inglês', url: 'https://www.w3.org/WAI/tutorials/page-structure/', note: 'Organização por títulos e regiões, aplicada às telas e à sequência de aprendizagem para leitura com tecnologias assistivas.' },
];

registerLocalizable(TARGET_SENTENCES);
registerLocalizable(GLOSSARY_PLUS);
registerLocalizable(SCENARIOS);
registerLocalizable(KEY_QUESTION);
