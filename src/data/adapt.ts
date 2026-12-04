/**
 * Explicações adaptadas: quando a pessoa erra, a Lina explica o mesmo conceito de outro jeito.
 * Cada conceito tem duas versões: a geral (todas as idades) e a do Modo Escola (adolescentes),
 * com exemplos do dia a dia deles (mesada, celular, games, lanche, escola).
 */
export interface AltText { nome: string; geral: string; escola: string; topic: string }

export const ALT: Record<string, AltText> = {
  cota: {
    nome: 'Cotas', topic: 'o-que-e-cota',
    geral: 'Pense numa pizza dividida em 100 fatias. Cada fatia é uma cota. Quem tem 10 fatias tem 10% da pizza: se a pizza valorizar, as fatias valem mais; se estragar, valem menos.',
    escola: 'Imagina que a sala inteira juntou dinheiro para comprar um videogame para o grêmio, e cada aluno tem uma parte. Cada parte é uma cota. Quem colocou mais tem mais cotas, e se o grêmio vender o videogame por mais, cada cota vale mais.',
  },
  acao: {
    nome: 'Ações', topic: 'acoes-dividendos',
    geral: 'Uma ação é um pedacinho de uma empresa grande negociado na Bolsa. Se a empresa vai bem, o pedacinho tende a valer mais e pode pagar dividendos; se vai mal, pode valer menos.',
    escola: 'Sabe a marca do seu tênis ou do seu celular? Muitas delas vendem pedacinhos na Bolsa, as ações. Ter uma ação é ser um "mini-dono" da marca: se ela bomba, sua ação pode subir; se ela flopa, pode cair.',
  },
  tokenizacao: {
    nome: 'Tokenização', topic: 'tokenizacao',
    geral: 'Tokenizar é criar um registro digital que representa um bem, como uma cota. É como trocar o papel do contrato por um registro na internet: muda a forma, mas não garante que o bem vai valorizar.',
    escola: 'Pensa numa skin de game: ela é um registro digital que mostra que o item é seu. Tokenizar uma cota é parecido: vira um "item digital" que prova que você tem aquela parte. Mas a skin não fica mais rara só por ser digital, e a cota também não fica mais valiosa só por ser token.',
  },
  registro: {
    nome: 'Blockchain e registro', topic: 'blockchain-registros',
    geral: 'O blockchain funciona como um caderno de registros copiado em muitos computadores: se alguém tentar apagar ou mudar uma linha, todo mundo percebe. Ele protege o histórico, mas não protege contra prejuízo.',
    escola: 'É como o grupo da turma onde todo mundo tem o print da conversa: se alguém editar uma mensagem, os outros têm a versão original e percebem. O blockchain guarda o histórico assim. Mas ele não devolve o dinheiro se o investimento der errado.',
  },
  carteira: {
    nome: 'Carteira', topic: 'carteira-investimentos',
    geral: 'A carteira de investimentos é o lugar onde você enxerga tudo o que tem: quanto comprou, quanto vale hoje e se ganhou ou perdeu. Ela não escolhe por você nem garante rendimento.',
    escola: 'Sabe o inventário do game, onde aparecem todos os seus itens e moedas? A carteira é o inventário dos investimentos: mostra o que você tem e quanto vale. Ela só mostra; quem decide o que fazer é você.',
  },
  risco: {
    nome: 'Riscos', topic: 'riscos-tipos',
    geral: 'Risco é a chance de o resultado ser diferente do esperado, inclusive perder dinheiro. O preço pode cair, a empresa pode ir mal, a moeda pode mudar. Por isso não existe investimento com lucro garantido.',
    escola: 'Risco é tipo apostar que seu time vai ganhar: pode dar certo, mas pode dar ruim. No investimento é igual: o valor pode subir ou cair. Quem promete "lucro garantido" está prometendo o que ninguém pode cumprir.',
  },
  golpes: {
    nome: 'Golpes e segurança', topic: 'custodia-seguranca',
    geral: 'Promessa de ganho alto, rápido e garantido é o sinal clássico de golpe. Desconfie de pressa, segredo e pedido de senha. Nenhuma empresa séria pede sua senha.',
    escola: 'Lembra daquele "ganhe skins grátis, é só passar sua senha"? Golpe de investimento é a mesma coisa: promete muito, rápido e fácil. Se alguém pedir sua senha ou disser "é garantido", sai fora e conta para um adulto.',
  },
  diversificacao: {
    nome: 'Diversificação', topic: 'diversificacao-segura',
    geral: 'Diversificar é não colocar todos os ovos na mesma cesta. Dividir o dinheiro entre tipos de investimento, empresas e moedas reduz o estrago se uma delas for mal. Não garante lucro, mas diminui o risco concentrado.',
    escola: 'No game você não monta o time só com um tipo de personagem, né? Se o inimigo for forte contra ele, você perde tudo. Diversificar é montar um time variado com o seu dinheiro: um pouco em cada lugar, para um tropeço não derrubar tudo.',
  },
  cambio: {
    nome: 'Câmbio', topic: 'cambio-conversao',
    geral: 'Câmbio é o preço de uma moeda em outra. Se o dólar sobe, quem tem dólar ganha em reais; se o dólar cai, perde em reais, mesmo que o investimento lá fora não tenha mudado.',
    escola: 'Sabe quando o jogo que você quer comprar em dólar fica mais caro de um mês para o outro, sem o preço do jogo mudar? É o câmbio: o dólar ficou mais caro em reais. Quem tem dinheiro em dólar sente isso ao contrário.',
  },
  juros: {
    nome: 'Juros compostos', topic: 'juros-compostos-dia',
    geral: 'Nos juros compostos, o rendimento também rende. É uma bola de neve: começa pequena, mas cresce cada vez mais rápido com o tempo. Por isso começar cedo faz tanta diferença.',
    escola: 'É como subir de nível no game: no começo o XP sobe devagar, mas depois cada nível te dá bônus que te ajuda a ganhar mais XP. Com dinheiro guardado é igual: o rendimento rende de novo, e quem começa cedo chega mais longe.',
  },
  inflacao: {
    nome: 'Inflação', topic: 'inflacao-juros',
    geral: 'Inflação é a subida geral dos preços. Com o tempo, a mesma nota compra menos coisas. Dinheiro parado perde poder de compra; por isso é bom que ele renda pelo menos a inflação.',
    escola: 'Lembra quando o lanche da cantina custava menos? Os preços sobem com o tempo: isso é inflação. Se você guarda a mesada embaixo do colchão, daqui a um tempo ela compra menos lanches.',
  },
  rendafixa: {
    nome: 'Renda fixa', topic: 'renda-fixa',
    geral: 'Na renda fixa você empresta dinheiro (ao governo, a um banco ou a uma empresa) e recebe juros combinados. Costuma oscilar menos que a Bolsa, mas também tem riscos e regras de prazo.',
    escola: 'É como emprestar dinheiro para alguém de confiança combinando: "me devolve com um pouco a mais daqui a um tempo". Na renda fixa você empresta para o governo ou um banco e recebe juros combinados.',
  },
  orcamento: {
    nome: 'Orçamento', topic: 'orcamento',
    geral: 'Orçamento é planejar quanto entra e quanto sai de dinheiro. Separar primeiro uma parte para guardar ajuda a não gastar tudo e a chegar nos objetivos.',
    escola: 'Recebeu a mesada? Antes de gastar com lanche e jogo, separa uma parte para o seu objetivo (um fone, um tênis, uma viagem). Planejar isso é fazer orçamento.',
  },
  perfil: {
    nome: 'Perfil de investidor', topic: 'perfil-risco',
    geral: 'O perfil de investidor mostra quanto risco você aceita, por quanto tempo pode deixar o dinheiro e qual é o seu objetivo. Ele muda com a idade, a renda e os planos.',
    escola: 'Tem gente que só vai no brinquedo calmo do parque e gente que vai direto na montanha-russa. O perfil de investidor é isso: quanto "frio na barriga" você aguenta com o seu dinheiro e por quanto tempo pode esperar.',
  },
  internacional: {
    nome: 'Investir lá fora', topic: 'intl-primeiros-passos',
    geral: 'Investir no exterior é comprar ativos de outros países, como ações e fundos. Ajuda a diversificar, mas traz câmbio, custos, impostos e regras diferentes.',
    escola: 'Sabe aquelas marcas gringas que você usa todo dia? Investir lá fora é poder ter um pedacinho delas. É legal para diversificar, mas o dólar sobe e desce e tem taxas e impostos no caminho.',
  },
  impostos: {
    nome: 'Impostos', topic: 'tributacao',
    geral: 'Quando um investimento dá lucro, normalmente parte dele vai para o governo como imposto. Cada tipo de investimento e cada país têm suas regras.',
    escola: 'Ganhou lucro? Uma parte vai para o governo, que usa para escola, hospital, rua. É o imposto. Cada tipo de investimento tem uma regra diferente.',
  },
};

const RX: [RegExp, string][] = [
  [/golpe|fraude|senha|phishing|pirâmide|garantid/i, 'golpes'],
  [/token/i, 'tokenizacao'],
  [/blockchain|registro|hash|bloco/i, 'registro'],
  [/diversific|cesta|ovos/i, 'diversificacao'],
  [/câmbio|cambio|dólar|dolar|moeda|spread/i, 'cambio'],
  [/infla/i, 'inflacao'],
  [/juros compostos|bola de neve|juros/i, 'juros'],
  [/renda fixa|tesouro|cdb|título|titulo/i, 'rendafixa'],
  [/orçamento|orcamento|mesada|gasto|despesa/i, 'orcamento'],
  [/imposto|tribut|ir\b/i, 'impostos'],
  [/perfil/i, 'perfil'],
  [/carteira/i, 'carteira'],
  [/\bcota|cotas/i, 'cota'],
  [/ação|ações|acao|acoes|bolsa|dividend/i, 'acao'],
  [/exterior|internacional|offshore|global|lá fora/i, 'internacional'],
  [/risco|perder|cair|oscila/i, 'risco'],
];

/** descobre o conceito de um texto (título do tópico, pergunta, explicação) */
export function conceptOf(...texts: (string | undefined)[]): string | null {
  const t = texts.filter(Boolean).join(' ');
  for (const [rx, c] of RX) if (rx.test(t)) return c;
  return null;
}

/** a explicação "de outro jeito" para um conceito, na versão geral ou do Modo Escola */
export function altFor(concept: string | null, escola: boolean): string | null {
  const a = concept ? ALT[concept] : null;
  return a ? (escola ? a.escola : a.geral) : null;
}

/** conceitos do banco do Lume que caem no mesmo reforço */
export const CONCEPT_ALIAS: Record<string, string> = { papeis: 'registro', fundos: 'diversificacao', bolsa: 'acao', intlbasico: 'internacional', offshore: 'internacional', nacional: 'acao', credito: 'orcamento', empreender: 'cota' };
export const altKey = (c: string) => (ALT[c] ? c : CONCEPT_ALIAS[c] ?? c);
