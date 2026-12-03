import type { TalkLine } from '../components/ArrivalTalk';

/**
 * Cidade do México: quando o avatar chega na porta de cada edifício, a Lina e o Lume conversam com ele,
 * ligam o ponto turístico ao tema e explicam, de forma natural, os quadros de aprendizado antes dos jogos.
 */
export const ARRIVALS: Record<string, Record<string, TalkLine[]>> = {
  'cidade-solmaya': {
    empresarial: [
      { who: 'lina', text: 'Vocês estão no Zócalo, a praça principal da Cidade do México! É daqui que tudo começa, e investir também começa com um primeiro passo.' },
      { who: 'lume', text: 'Lá dentro tem um celular na parede: vocês vão abrir uma conta numa corretora, trocar a primeira moeda e comprar uma ação estrangeira, tudo de mentirinha.' },
      { who: 'lina', text: 'E vejam a foto do Zócalo: ela conta um pouco da história da praça e do tema deste prédio. Vamos entrar?' },
    ],
    digital: [
      { who: 'lina', text: 'Vocês estão no Museu Frida Kahlo, a Casa Azul! Assim como a Frida, investir requer ser muito perseverante: ela pintou a vida inteira, mesmo nos dias mais difíceis.' },
      { who: 'lume', text: 'É isso aí, Lina! Lá dentro, antes do jogo, tem um quadro com quatro conceitos: cota, token, cotas tokenizadas e offshore. Leiam com calma, como quem observa uma pintura.' },
      { who: 'lina', text: 'Cota é um pedacinho de uma empresa, e token é o registro digital desse pedacinho. Depois, é só montar a cruzadinha na tela grande!' },
    ],
    conectada: [
      { who: 'lina', text: 'Chegamos ao Castelo de Chapultepec, lá no alto da colina! Do alto a gente enxerga longe, e quem investe também precisa olhar para o longo prazo.' },
      { who: 'lume', text: 'Aqui dentro tem o Tetris Financeiro. Cada bloco traz uma característica, e vocês decidem se ela é de uma ação ou de uma cota tokenizada.' },
      { who: 'lina', text: 'Leiam cada bloco com atenção antes de encaixar. Sem pressa: entender vale mais do que acertar rápido!' },
    ],
    global: [
      { who: 'lina', text: 'Este é o Palácio de Belas Artes, famoso pelos murais! Num mural cada detalhe conta, e nos investimentos cada custo e cada imposto também contam.' },
      { who: 'lume', text: 'Primeiro, olhem o quadro dos impostos: ele mostra quando se paga, qual imposto e quanto custa ao investir lá fora.' },
      { who: 'lina', text: 'Depois vem a Batalha Financeira: achem os cinco tesouros e respondam às perguntas. Bora?' },
    ],
    biblioteca: [
      { who: 'lina', text: 'Bem-vindos aos Canais de Xochimilco, com as trajineras, os barquinhos coloridos! Cada barco segue o seu canal, como cada investimento tem o seu registro.' },
      { who: 'lume', text: 'Lá dentro tem um quadro com quatro conceitos: blockchain, ação, carteira e custódia. Blockchain é como um caderno que todo mundo confere e ninguém apaga.' },
      { who: 'lina', text: 'Lendo o quadro, o fliperama fica bem mais fácil. Vamos jogar?' },
    ],
    financeiro: [
      { who: 'lina', text: 'Chegamos à BMV, a Bolsa Mexicana de Valores! É aqui que as ações das empresas do México são compradas e vendidas.' },
      { who: 'lume', text: 'Lá dentro vocês vão ver como os preços sobem e descem. Lembrem: na bolsa, paciência e informação valem ouro!' },
    ],
  },
};
