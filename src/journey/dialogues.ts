/** Conversas do Lume e da Lina: explicam o assunto de cada lugar em linguagem simples, antes de qualquer pergunta. */
export interface DuoLine { who: 'lina' | 'lume'; text: string }

export const SCENES: Record<string, { title?: string; lock?: boolean; done: string; lines: DuoLine[] }> = {
  aftertest: {
    done: 'Vamos lá!',
    lines: [
      { who: 'lina', text: 'Então, Lume... o que vem depois do teste?' },
      { who: 'lume', text: 'Primeiro você explora os prédios da cidade: cada um ensina um assunto, com conversas, painéis e atividades.' },
      { who: 'lina', text: 'E depois?' },
      { who: 'lume', text: 'Depois, você vai para a Rua dos Desafios! Lá, terá o Pac-Man dos Impostos, o Monstro do Câmbio, o Labirinto dos Impostos e a Torre da Grande Crise!' },
      { who: 'lina', text: 'Legal! E o teste final?' },
      { who: 'lume', text: 'Ele vem por último, depois da Wall Street, para ver o quanto você evoluiu. Siga a seta amarela!' },
    ],
  },
  blocked: {
    title: 'Rua dos Desafios',
    lock: true,
    done: 'Entendi!',
    lines: [
      { who: 'lina', text: 'Ui! A rua está bloqueada... O que preciso fazer?' },
      { who: 'lume', text: 'Complete as missões dos prédios da cidade para liberar a entrada na Rua dos Desafios! Quando terminar, é só voltar aqui e entrar no portal.' },
    ],
  },
  wallstreet: {
    title: 'Wall Street Scape',
    done: 'Bora jogar!',
    lines: [
      { who: 'lina', text: 'Uau, Lume! Atravessamos o portal... que rua é essa?' },
      { who: 'lume', text: 'A Rua Wall Street! É o coração financeiro do mundo. Aqui você usa tudo o que aprendeu nos prédios da cidade.' },
      { who: 'lina', text: 'E o que tem nesses quatro prédios?' },
      { who: 'lume', text: 'Quatro desafios: o Monstro do Câmbio (dólar, IOF e spread), o Labirinto dos Impostos (declaração e dividendos), a Torre da Grande Crise (manter a calma na queda) e o Pac-Man dos Impostos.' },
      { who: 'lina', text: 'Como eu entro?' },
      { who: 'lume', text: 'Clique na moeda com cifrão que flutua sobre a porta, ou ande até ela. Depois dos quatro, você faz o teste final!' },
    ],
  },
  complete: {
    title: 'Missão concluída!',
    done: 'Explorar a cidade',
    lines: [
      { who: 'lume', text: 'Parabéns! Você terminou a jornada: aprendeu sobre cotas, registro digital, risco, câmbio, bolsa e impostos.' },
      { who: 'lina', text: 'E ainda venceu a Wall Street! Agora você pode voltar a qualquer prédio quando quiser e treinar mais.' },
    ],
  },
};

/** Conversa de abertura de cada prédio (a primeira vez que você entra). */
export const BUILDING_DIALOGUES: Record<string, { lines: DuoLine[] }> = {
  financeiro: { lines: [
    { who: 'lina', text: 'Lume, o que é uma bolsa de valores? Parece um lugar bem sério!' },
    { who: 'lume', text: 'É um mercado organizado onde as pessoas compram e vendem pedacinhos de empresas, chamados ações. Quem compra vira sócio, mesmo que de um pedacinho bem pequeno.' },
    { who: 'lina', text: 'E o preço? Quem decide?' },
    { who: 'lume', text: 'Todo mundo! Se muita gente quer comprar, o preço sobe. Se muita gente quer vender, ele cai. É a oferta e a procura.' },
    { who: 'lina', text: 'Então, para investir, eu preciso de quê?' },
    { who: 'lume', text: 'De uma conta numa corretora, de saldo e de escolher a empresa e a quantidade. Olhe o painel de cotações: ele mostra preço, variação do dia e oportunidades. Depois converse com a corretora do prédio!' },
  ] },
  empresarial: { lines: [
    { who: 'lina', text: 'Lume, o que é uma cota? Já ouvi falar, mas nunca entendi!' },
    { who: 'lume', text: 'Imagine uma pizza cortada em fatias iguais. Cada fatia é uma cota de uma empresa. Quem tem fatias recebe uma parte dos lucros... e também das perdas.' },
    { who: 'lina', text: 'Então, quanto mais fatias, mais eu ganho?' },
    { who: 'lume', text: 'Ganha mais se a empresa for bem, mas também assume mais risco. E atenção: as cotas do jogo são fictícias, servem para aprender. Não são ações reais.' },
    { who: 'lina', text: 'E o que é cota tokenizada?' },
    { who: 'lume', text: 'É a cota registrada em formato digital. No prédio do registro digital você vai ver como isso funciona!' },
  ] },
  digital: { lines: [
    { who: 'lina', text: 'Lume, como eu sei que a minha compra foi registrada direitinho?' },
    { who: 'lume', text: 'Cada compra vira um bloco num caderno digital que todos podem conferir: o registro. Cada bloco guarda a impressão digital, o hash, do bloco anterior.' },
    { who: 'lina', text: 'E se alguém tentar mudar um bloco?' },
    { who: 'lume', text: 'A impressão digital muda e a fraude aparece! Por isso o registro é tão difícil de falsificar. Tente mexer num bloco no painel e veja o que acontece.' },
    { who: 'lina', text: 'E guardar tudo digital é seguro?' },
    { who: 'lume', text: 'É, se você protege suas senhas e desconfia de promessas fáceis. Converse com o guarda do prédio para aprender as dicas.' },
  ] },
  conectada: { lines: [
    { who: 'lina', text: 'Lume, por que o preço das coisas muda tanto?' },
    { who: 'lume', text: 'Por causa das notícias! Uma crise, uma descoberta, uma decisão de governo: tudo mexe com empresas e moedas.' },
    { who: 'lina', text: 'E isso é o tal do risco?' },
    { who: 'lume', text: 'Isso! Risco é a chance de o valor cair. Não dá para eliminar, mas dá para diminuir espalhando o dinheiro em ativos diferentes: é a diversificação.' },
    { who: 'lina', text: 'Como não colocar todos os ovos na mesma cesta!' },
    { who: 'lume', text: 'Exatamente. Leia o telão de notícias e veja quem ganha e quem perde em cada cenário.' },
  ] },
  global: { lines: [
    { who: 'lina', text: 'Lume, posso investir em empresas de outros países?' },
    { who: 'lume', text: 'Pode! Mas cada país tem a sua moeda. O câmbio mostra quanto uma moeda vale em outra.' },
    { who: 'lina', text: 'E esse valor muda?' },
    { who: 'lume', text: 'Todo dia! Se a moeda de fora sobe, seu investimento lá vale mais na sua moeda, e o contrário também acontece. Além disso, existem taxas e impostos.' },
    { who: 'lina', text: 'Então preciso olhar tudo isso antes de investir!' },
    { who: 'lume', text: 'Isso mesmo. Converta um pouquinho no Câmbio e depois explore o terminal internacional.' },
  ] },
  biblioteca: { lines: [
    { who: 'lina', text: 'Nossa, quanta coisa para ler!' },
    { who: 'lume', text: 'Mas está tudo explicado com exemplos e quadrinhos. Escolha um tema e leia no seu ritmo.' },
    { who: 'lina', text: 'E se eu esquecer depois?' },
    { who: 'lume', text: 'Volte quando quiser. Aprender é repetir com calma. E a bibliotecária pode te indicar por onde começar!' },
  ] },
};

/** Conversa com a pessoa que trabalha no prédio: o jogador escolhe o que quer saber (sem certo ou errado). */
export const NPC_TALK: Record<string, { name: string; role: string; icon: string; topics: { q: string; a: string }[] }> = {
  financeiro: { name: 'Dora', role: 'Corretora', icon: '👩‍💼', topics: [
    { q: 'O que é uma ação?', a: 'É um pedacinho de uma empresa. Quem tem ações é sócio da empresa e pode receber parte do lucro, os dividendos.' },
    { q: 'O que é um índice?', a: 'É uma "nota média" de várias empresas juntas. Se o índice sobe, a maioria das empresas do grupo subiu.' },
    { q: 'Como escolho uma empresa?', a: 'Veja o que ela vende, se dá lucro e como o preço andou. E nunca coloque todo o dinheiro em uma só.' },
    { q: 'O que são dividendos?', a: 'É a parte do lucro que a empresa reparte com os sócios. Nem toda empresa paga, e o valor pode mudar.' },
  ] },
  empresarial: { name: 'Beto', role: 'Sócio da empresa', icon: '🧑‍💼', topics: [
    { q: 'O que é capital social?', a: 'É o dinheiro que os sócios colocam para a empresa começar. Ele é dividido em cotas.' },
    { q: 'Cota ou ação?', a: 'As duas são pedacinhos de empresa. Ações são de empresas grandes na bolsa; cotas são de empresas menores, com regras mais simples.' },
    { q: 'Posso perder dinheiro com cotas?', a: 'Pode. Se a empresa vai mal, a cota vale menos. Por isso é bom conhecer a empresa e não apostar tudo nela.' },
  ] },
  digital: { name: 'Zé', role: 'Guarda do registro', icon: '💂', topics: [
    { q: 'O que é blockchain?', a: 'É um caderno digital em blocos ligados uns aos outros. Mudar um bloco quebra a ligação e todo mundo percebe.' },
    { q: 'O que é um token?', a: 'É um registro digital que representa algo, como uma cota. O token não garante valor: quem garante é o que ele representa.' },
    { q: 'Como evito golpes?', a: 'Desconfie de lucro garantido, nunca passe sua senha e confira quem está oferecendo o investimento.' },
  ] },
  conectada: { name: 'Ana', role: 'Repórter', icon: '🎙️', topics: [
    { q: 'Por que as notícias mexem no preço?', a: 'Porque mudam o que as pessoas esperam do futuro. Se a notícia é boa para uma empresa, mais gente quer comprar.' },
    { q: 'O que é inflação?', a: 'É o aumento geral dos preços. Com inflação, o mesmo dinheiro compra menos coisas.' },
    { q: 'O que é diversificar?', a: 'É espalhar o dinheiro em ativos diferentes, para que a queda de um seja compensada pelos outros.' },
  ] },
  global: { name: 'Leo', role: 'Cambista', icon: '🧑‍✈️', topics: [
    { q: 'O que é câmbio?', a: 'É a troca de uma moeda por outra. O preço de cada moeda muda todo dia.' },
    { q: 'O que é spread?', a: 'É a diferença entre o preço de compra e de venda de uma moeda. É o ganho da casa de câmbio e um custo para você.' },
    { q: 'E o imposto de investir fora?', a: 'Pode haver imposto no país de lá e também no seu país, além de declarar os bens no exterior. Regras mudam: sempre confira a fonte oficial.' },
  ] },
  biblioteca: { name: 'Lia', role: 'Bibliotecária', icon: '👩‍🏫', topics: [
    { q: 'Por onde começo?', a: 'Comece por cotas e registro digital, depois câmbio e bolsa, e deixe os impostos por último.' },
    { q: 'O que são cotas tokenizadas?', a: 'São cotas de empresas registradas em formato digital. No jogo são fictícias, só para aprender.' },
    { q: 'O que é offshore?', a: 'É ter conta ou investimento fora do país. É legal quando declarado e com os impostos em dia.' },
  ] },
};
