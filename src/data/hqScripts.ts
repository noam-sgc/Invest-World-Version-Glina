import type { HqScene } from '../components/HqVideo';

/** Roteiros das HQs (vídeos em quadrinhos) da Lina e do Lume que explicam os conceitos dentro dos edifícios. */
export interface HqScript { title: string; scenes: HqScene[]; library: string[] }

export const HQ: Record<string, HqScript> = {
  'explica-cotas': {
    title: 'Cota, token, cotas tokenizadas e offshore',
    library: ['o-que-e-cota', 'tokenizacao', 'intl-cotas-tokenizadas', 'offshore'],
    scenes: [
      { who: 'lina', art: '📚', caption: 'Edifício 2 · Conceitos importantes', text: 'Lume, hoje vamos descobrir quatro palavras que todo investidor precisa conhecer!' },
      { who: 'lume', art: '❓', sfx: 'OBA!', text: 'Oba! Quais são, Lina? Fala logo, estou curioso!' },
      { who: 'lina', art: '🍕', caption: '1 · Cota', text: 'A primeira é cota. Imagine uma pizza inteira: cada fatia é uma cota!' },
      { who: 'lume', art: '🍕', sfx: 'NHAC!', text: 'Então, quando eu compro uma cota, viro dono de um pedacinho de tudo o que o fundo de investimento tem?' },
      { who: 'lina', art: '🧺', text: 'Isso mesmo! A cota é um pedacinho de um fundo. Quanto mais cotas, maior a sua fatia.' },
      { who: 'lume', art: '🔖', caption: '2 · Token', text: 'E token, Lina? É aquela moedinha de fliperama?' },
      { who: 'lina', art: '📜', text: 'Quase! Token é um registro digital de algo do mundo real. Funciona como um certificado digital que prova o que é seu.' },
      { who: 'lina', art: '🪙', caption: '3 · Cotas tokenizadas', text: 'Agora junte as duas ideias: cotas tokenizadas são cotas representadas por um token, um certificado digital.' },
      { who: 'lume', art: '⚡', sfx: 'ZUUM!', text: 'Aí dá para comprar e vender pedacinhos pela internet, bem mais rápido e com valores menores!' },
      { who: 'lume', art: '🏝️', caption: '4 · Offshore', sfx: '?!', text: 'E offshore? Parece nome de ilha com coqueiro!' },
      { who: 'lina', art: '🌍', text: 'Hehe! Na prática, offshore é só uma conta bancária ou uma empresa aberta em outro país, para guardar ou investir dinheiro, de forma legal.' },
      { who: 'lume', art: '✅', text: 'Legal e dentro das regras. Entendi tudinho!' },
      { who: 'lina', art: '⭐', caption: 'Recapitulando', text: 'Cota é uma fatia, token é um certificado digital, cotas tokenizadas são fatias digitais e offshore é investir a partir de outro país.' },
      { who: 'lume', art: '🧩', text: 'Agora é com você: monte a cruzadinha na tela grande!' },
    ],
  },
  'explica-ativos': {
    title: 'Blockchain, ação, carteira e custódia',
    library: ['blockchain-registros', 'acoes-dividendos', 'carteira-investimentos', 'custodia-seguranca'],
    scenes: [
      { who: 'lume', art: '🕹️', caption: 'Edifício 5 · Conceitos importantes', text: 'Lina, antes de jogar o fliperama, me explica umas palavras difíceis?' },
      { who: 'lina', art: '😄', text: 'Claro, Lume! São quatro: blockchain, ação, carteira e custódia.' },
      { who: 'lina', art: '⛓️', caption: '1 · Blockchain', text: 'Blockchain quer dizer corrente de blocos. É um grande livro de registros digital, público e super seguro.' },
      { who: 'lume', art: '🔒', sfx: 'CLIC!', text: 'E como os blocos estão ligados, ninguém consegue apagar nada escondido!' },
      { who: 'lume', art: '📈', caption: '2 · Ação', text: 'E ação? É quando alguém faz alguma coisa?' },
      { who: 'lina', art: '🏢', text: 'Aqui não! Ação é o menor pedaço de uma empresa que dá para comprar. Quem compra vira sócio, um acionista.' },
      { who: 'lume', art: '🎉', sfx: 'UAU!', text: 'Eu, sócio de uma empresa? Que demais!' },
      { who: 'lina', art: '👛', caption: '3 · Carteira', text: 'Carteira é o lugar onde ficam reunidos todos os seus investimentos, para você acompanhar tudo de uma vez.' },
      { who: 'lume', art: '🧺', text: 'E uma carteira bem dividida, com coisas diferentes, corre menos risco!' },
      { who: 'lume', art: '🔐', caption: '4 · Custódia', text: 'Falta a última: custódia. É um cofre?' },
      { who: 'lina', art: '🛡️', text: 'Quase isso! Custódia é a guarda dos seus ativos: uma instituição autorizada protege o que é seu.' },
      { who: 'lina', art: '⭐', caption: 'Recapitulando', text: 'Blockchain registra, a ação faz você sócio, a carteira reúne tudo e a custódia protege.' },
      { who: 'lume', art: '🕹️', text: 'Agora sim! Bora jogar o fliperama Blockchain, O Desafio!' },
    ],
  },
  impostos: {
    title: 'Quais impostos eu pago?',
    library: ['intl-custos-impostos', 'tax-investimento-internacional', 'tributacao'],
    scenes: [
      { who: 'lina', art: '🧾', caption: 'Edifício 4 · Impostos', text: 'Lume, investir lá fora tem custos. Vamos ver os três momentos em que aparece imposto?' },
      { who: 'lume', art: '✈️', caption: 'Momento 1 · Enviar o dinheiro', text: 'Primeiro: mandar o dinheiro para investir em outro país. O que acontece?' },
      { who: 'lina', art: '💸', text: 'Aí entra o IOF do câmbio: 0,38% sobre o valor enviado. Em mil reais, são três reais e oitenta.' },
      { who: 'lume', art: '📈', caption: 'Momento 2 · Vender com lucro', text: 'Segundo: vender uma ação ou uma cota que subiu. Tem imposto?' },
      { who: 'lina', art: '🧮', text: 'Tem: Imposto de Renda no Brasil, de 15%. Mas só sobre o lucro, e não sobre o valor todo!' },
      { who: 'lume', art: '💵', caption: 'Momento 3 · Receber dividendos', text: 'E quando uma empresa dos Estados Unidos me paga dividendos?' },
      { who: 'lina', art: '🇺🇸', sfx: 'ZÁS!', text: 'Lá fora já descontam 30% automaticamente. É o imposto retido nos Estados Unidos.' },
      { who: 'lina', art: '⚠️', text: 'Lembre: esses são valores de referência da simulação. Na vida real, confira sempre as regras atuais.' },
      { who: 'lume', art: '🧠', text: 'Prestar atenção nos impostos também é investir bem!' },
    ],
  },
};
