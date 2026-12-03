import type { TalkLine } from '../components/ArrivalTalk';

/**
 * Cidade do México: quando o avatar chega na porta de cada edifício, a Lina e o Lume conversam com ele,
 * ligam o ponto turístico a uma lição sobre investir (sem contar o que tem dentro do prédio).
 */
export const ARRIVALS: Record<string, Record<string, TalkLine[]>> = {
  'cidade-solmaya': {
    empresarial: [
      { who: 'lina', text: 'Vocês estão no Zócalo, a praça principal da Cidade do México! É daqui que tudo começa, e investir também começa com um primeiro passo.' },
      { who: 'lume', text: 'É isso aí, Lina! Esta praça já viu muita história acontecer. Toda grande jornada começa com coragem para dar o primeiro passo.' },
    ],
    digital: [
      { who: 'lina', text: 'Vocês estão no Museu Frida Kahlo, a Casa Azul! Assim como a Frida, investir requer ser muito perseverante: ela pintou a vida inteira, mesmo nos dias mais difíceis.' },
      { who: 'lume', text: 'É isso aí, Lina! A Frida não desistia, e quem investe também não desiste no primeiro tropeço. Paciência e constância fazem toda a diferença.' },
    ],
    conectada: [
      { who: 'lina', text: 'Chegamos ao Castelo de Chapultepec, lá no alto da colina! Do alto a gente enxerga longe, e quem investe também precisa olhar para o longo prazo.' },
      { who: 'lume', text: 'Verdade, Lina! Lá de cima dá para ver a cidade inteira. Investir é assim: olhar o caminho todo, e não só o próximo passo.' },
    ],
    global: [
      { who: 'lina', text: 'Este é o Palácio de Belas Artes, famoso pelos murais! Num mural cada detalhe conta, e nos investimentos cada custo e cada imposto também contam.' },
      { who: 'lume', text: 'Que lugar lindo, Lina! Um detalhe pequeno muda o quadro inteiro, e no dinheiro também: prestar atenção nos detalhes é o segredo.' },
    ],
    biblioteca: [
      { who: 'lina', text: 'Bem-vindos aos Canais de Xochimilco, com as trajineras, os barquinhos coloridos! Cada barco segue o seu canal, como cada investimento tem o seu registro.' },
      { who: 'lume', text: 'Olha quanto barquinho, Lina! Cada um no seu caminho, sem se perder. Organização é meio caminho andado para investir bem.' },
    ],
    financeiro: [
      { who: 'lina', text: 'Chegamos à BMV, a Bolsa Mexicana de Valores! É aqui que as ações das empresas do México são compradas e vendidas.' },
      { who: 'lume', text: 'É o coração do dinheiro da cidade, Lina! Na bolsa, paciência e informação valem ouro.' },
    ],
  },
};
