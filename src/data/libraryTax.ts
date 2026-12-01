import type { Topic } from './library';

/** Módulo de Impostos Internacionais: offshore, cotas tokenizadas, investimentos no exterior, obrigações e riscos fiscais. */
export const TAX_TOPICS: Topic[] = [
  {
    id: 'tax-offshore',
    title: 'Impostos de investimentos offshore',
    icon: '🏝️',
    explanation:
      'Investimentos offshore são mantidos fora do país onde você mora. Em geral, três coisas se somam: (1) o imposto cobrado no país onde o ativo está (muitas vezes retido na fonte), (2) o imposto no país onde você é residente fiscal sobre os rendimentos e ganhos, e (3) a obrigação de informar os bens no exterior. Acordos entre países podem permitir descontar o imposto já pago lá fora. As regras mudam de país para país e de ano para ano: no jogo, usamos números fictícios só para treinar o raciocínio.',
    analogy: 'É como vender doces em outra cidade: a prefeitura de lá cobra uma taxa na hora, e a sua cidade ainda quer saber da venda e pode cobrar a diferença.',
    illustration: ['🏝️ ativo no exterior', '✂️ imposto na fonte', '🧾 declarar em casa', '🤝 acordo pode compensar'],
    situation: 'Você recebeu um rendimento de uma conta offshore e o país de lá reteve parte do valor. Seu país também tributa esse rendimento. O que você faz?',
    question: { q: 'O imposto já retido no exterior significa que…', options: ['Posso ignorar a declaração no meu país', 'Ainda preciso declarar; o imposto pago lá pode ser considerado conforme as regras', 'O ativo é isento em todo o mundo', 'Posso esconder o valor'], answer: 1, explanation: 'Imposto retido lá fora não elimina a obrigação de declarar em casa; ele pode ser compensado conforme a lei e os acordos entre países.' },
  },
  {
    id: 'tax-cotas-tokenizadas',
    title: 'Tributação de cotas tokenizadas',
    icon: '🪙',
    explanation:
      'Tokenizar uma cota muda o formato do ativo (um registro digital), mas não apaga as obrigações fiscais. O ganho na venda de uma cota tokenizada pode ser tributado como ganho de capital; rendimentos distribuídos (como dividendos) podem ter regra própria; e o saldo de tokens pode precisar aparecer na declaração de bens, principalmente se estiverem guardados em uma plataforma no exterior. Guarde histórico de datas, quantidades e preços de cada compra e venda. Neste jogo as cotas são fictícias e educativas: no mundo real, cada tipo de token tem regras, riscos e reguladores próprios.',
    analogy: 'A cota tokenizada é como o mesmo imóvel com uma nova escritura digital: continua sendo um bem seu, só que registrado de outro jeito.',
    illustration: ['🪙 cota tokenizada', '📈 valorizou', '🧾 ganho de capital', '🗂️ guardar registros'],
    situation: 'Você comprou 10 cotas por 100 cada e vendeu por 150 cada. Qual foi o ganho que pode ser tributado e o que você deve guardar?',
    question: { q: 'Qual é o ganho de capital de 10 cotas compradas a 100 e vendidas a 150?', options: ['500', '1.500', '50', '1.000'], answer: 0, explanation: '(150 − 100) × 10 = 500. Guarde as datas e os valores para comprovar o cálculo.' },
  },
  {
    id: 'tax-investimento-internacional',
    title: 'Impostos sobre investimentos internacionais',
    icon: '🌍',
    explanation:
      'Quem investe fora do país pode encontrar: imposto sobre operações de câmbio (como o IOF), custos da corretora e da custódia, imposto sobre dividendos e juros pagos no exterior, imposto sobre o ganho na venda e a tributação no país de residência. Também há o efeito do câmbio: o lucro (ou prejuízo) é medido na sua moeda local, então a variação do dólar, euro ou iene entra na conta. Antes de investir, some todos os custos para saber o rendimento líquido.',
    analogy: 'É a diferença entre o preço da etiqueta e o preço final no caixa: só o valor depois de todos os descontos e taxas mostra o quanto sobrou.',
    illustration: ['💱 câmbio + IOF', '💸 taxas', '✂️ impostos', '💰 ganho líquido'],
    situation: 'Duas opções rendem 10% ao ano, mas uma tem mais custos e imposto na fonte. Qual rende mais no fim?',
    question: { q: 'Para comparar investimentos internacionais, o mais importante é olhar…', options: ['Só a rentabilidade bruta', 'O rendimento líquido depois de câmbio, taxas e impostos', 'O nome da corretora', 'Apenas a bandeira do país'], answer: 1, explanation: 'O que fica no bolso é o rendimento líquido: descontados custos, câmbio e impostos.' },
  },
  {
    id: 'tax-obrigacoes-riscos',
    title: 'Obrigações fiscais e riscos tributários',
    icon: '⚖️',
    explanation:
      'As principais obrigações são: declarar rendas e bens (incluindo os no exterior, quando acima dos limites da regra do país), pagar impostos nos prazos, guardar comprovantes por vários anos e usar canais oficiais para enviar e receber dinheiro. Os riscos aparecem quando há omissão, atraso ou erro: multas, juros e até problemas legais. Errou? Corrigir logo (retificar a declaração) costuma custar bem menos que ser descoberto depois. Em caso de dúvida, procure orientação profissional e as fontes oficiais.',
    analogy: 'É como a revisão do carro: fazer no prazo é barato e simples; ignorar até quebrar sai caro.',
    illustration: ['🧾 declarar', '⏰ prazo', '🗂️ comprovantes', '🛠️ corrigir cedo'],
    situation: 'Você percebeu que esqueceu de informar uma conta no exterior no ano passado. O que é mais sensato fazer?',
    question: { q: 'Ao perceber um erro na declaração, o melhor é…', options: ['Esperar ninguém notar', 'Corrigir e regularizar o quanto antes', 'Apagar os comprovantes', 'Mover o dinheiro para outra conta escondida'], answer: 1, explanation: 'Regularizar por conta própria costuma reduzir multas e riscos; esconder agrava o problema.' },
  },
];
