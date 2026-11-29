/**
 * Curso unificado: as aulas são divididas em módulos e TODO módulo tem os mesmos
 * seis conteúdos (um de cada), aplicados ao tema do módulo:
 * cotas, registro, blockchain, tokenização, carteira e offshore.
 */
export type LensKey = 'cotas' | 'registro' | 'blockchain' | 'tokenizacao' | 'carteira' | 'offshore';

export const LENSES: { key: LensKey; label: string; icon: string; color: string }[] = [
  { key: 'cotas', label: 'Cotas', icon: '🍕', color: '#f97316' },
  { key: 'registro', label: 'Registro', icon: '📜', color: '#0ea5e9' },
  { key: 'blockchain', label: 'Blockchain', icon: '🔗', color: '#6366f1' },
  { key: 'tokenizacao', label: 'Tokenização', icon: '🪙', color: '#eab308' },
  { key: 'carteira', label: 'Carteira', icon: '👛', color: '#22c55e' },
  { key: 'offshore', label: 'Offshore', icon: '🏝️', color: '#14b8a6' },
];

export interface CourseModule {
  id: string;
  title: string;
  icon: string;
  color: string;
  intro: string;
  lessons: string[]; // aulas (mini-aulas) do módulo
  topics: string[]; // leituras da Biblioteca
  lenses: Record<LensKey, string>;
}

export const COURSE: CourseModule[] = [
  {
    id: 'm1',
    title: 'Dinheiro e orçamento',
    icon: '💵',
    color: '#22c55e',
    intro: 'O ponto de partida: saber quanto entra, quanto sai, separar necessidades de desejos e ter metas.',
    lessons: ['a1'],
    topics: ['dinheiro-economia', 'orcamento', 'consumo-metas'],
    lenses: {
      cotas: 'Até o orçamento pode ser dividido em “cotas”: 50% necessidades, 30% desejos e 20% para o futuro. Cada parte é uma fatia do todo.',
      registro: 'Anotar cada gasto é o seu registro pessoal: sem registro, você não sabe para onde o dinheiro foi.',
      blockchain: 'Uma blockchain é um caderno de registros que ninguém consegue apagar escondido. Seu extrato também deveria ser assim: completo e conferível.',
      tokenizacao: 'Vale-refeição, pontos e créditos de jogos são “tokens” do dia a dia: representam valor só dentro de um sistema e com regras.',
      carteira: 'A carteira começa aqui: o que sobra do orçamento vira a reserva de emergência, a primeira parte de qualquer carteira.',
      offshore: 'Comprar em lojas de outros países já é usar dinheiro “lá fora”: entram câmbio, IOF e frete no custo total.',
    },
  },
  {
    id: 'm2',
    title: 'Juros e inflação',
    icon: '❄️',
    color: '#0ea5e9',
    intro: 'Juros compostos fazem o dinheiro crescer (ou a dívida explodir) e a inflação corrói o poder de compra.',
    lessons: ['a15'],
    topics: ['inflacao-juros', 'juros-compostos-dia'],
    lenses: {
      cotas: 'Fundos de renda fixa são divididos em cotas: o valor da cota sobe com os juros que o fundo recebe.',
      registro: 'Todo empréstimo e toda aplicação ficam registrados com taxa, prazo e índice (CDI, IPCA, prefixado) — é esse registro que define quanto você recebe ou paga.',
      blockchain: 'Em blockchain, contratos inteligentes podem calcular e pagar juros automaticamente, mas um erro no código também se repete automaticamente.',
      tokenizacao: 'Já existem títulos de dívida tokenizados: o token representa o direito de receber o valor e os juros combinados.',
      carteira: 'Na carteira, o que importa é o ganho real: rendimento acima da inflação.',
      offshore: 'Cada país tem seus juros e sua inflação: investir lá fora em uma moeda com juros baixos pode render menos, mesmo em uma economia forte.',
    },
  },
  {
    id: 'm3',
    title: 'Investimento Nacional',
    icon: '🏠',
    color: '#3b82f6',
    intro: 'Tudo o que dá para investir no próprio país e na própria moeda: Tesouro, CDB, LCI/LCA, ações, ETFs e fundos imobiliários.',
    lessons: ['a2', 'a3', 'a4'],
    topics: ['investimento-nacional', 'renda-fixa', 'tesouro-cdb', 'rentabilidade-liquidez', 'riscos-renda-fixa', 'bolsa-b3', 'acoes-dividendos', 'etfs-fiis'],
    lenses: {
      cotas: 'Fundos de investimento, ETFs e FIIs são divididos em cotas; ao comprar uma cota, você participa de toda a cesta do fundo.',
      registro: 'Seus títulos, ações e cotas ficam registrados em seu nome na custódia (como a depositária central da bolsa), e não na corretora.',
      blockchain: 'Bancos centrais testam registrar ativos e pagamentos em redes do tipo blockchain (no Brasil, o projeto Drex), para liquidar operações mais rápido.',
      tokenizacao: 'Recebíveis, imóveis e até títulos de renda fixa nacionais já são oferecidos tokenizados em plataformas autorizadas pela CVM.',
      carteira: 'Investimento nacional costuma ser a base da carteira: reserva em renda fixa com liquidez, e uma parte em ações e fundos para o longo prazo.',
      offshore: 'Antes de pensar em offshore, conheça o investimento nacional: sem câmbio e com regras que você já entende.',
    },
  },
  {
    id: 'm4',
    title: 'Carteira e diversificação',
    icon: '👛',
    color: '#16a34a',
    intro: 'Como juntar tudo em uma carteira que combine com seus objetivos, prazos e perfil de risco.',
    lessons: ['a18'],
    topics: ['carteira-investimentos', 'indices-diversificacao', 'diversificacao-segura', 'perfil-risco'],
    lenses: {
      cotas: 'Ter cotas de várias empresas e fundos espalha o risco: se uma vai mal, as outras seguram a carteira.',
      registro: 'O extrato da custódia e o histórico da carteira são o registro oficial do que você tem; confira-os periodicamente.',
      blockchain: 'Carteiras digitais (wallets) guardam as chaves de ativos em blockchain: perder a chave pode significar perder o acesso.',
      tokenizacao: 'Ativos tokenizados podem entrar na carteira em pequenas frações, mas contam como parte arriscada e com pouca liquidez.',
      carteira: 'Reserva primeiro, objetivos depois, e então a divisão entre classes, com rebalanceamento de tempos em tempos.',
      offshore: 'Uma parte da carteira no exterior diversifica moeda e país, mas traz o risco do câmbio e regras de declaração.',
    },
  },
  {
    id: 'm5',
    title: 'Empresas, cotas e sociedades',
    icon: '🏗️',
    color: '#f97316',
    intro: 'Criar e gerir uma empresa: preço, custo, lucro, capital social e a diferença entre Ltda (cotas) e S.A. (ações).',
    lessons: ['a5', 'a6', 'a16'],
    topics: ['criacao-empresas', 'produtos-precos', 'custos-lucro', 'capital-social', 'sociedades-ltda-sa'],
    lenses: {
      cotas: 'Em uma Ltda, o capital social é dividido em cotas entre os sócios; quem tem mais cotas tem mais participação nos lucros.',
      registro: 'O contrato social, registrado na Junta Comercial, diz quem são os sócios e quantas cotas cada um tem.',
      blockchain: 'Uma empresa pode registrar suas cotas em blockchain para facilitar transferências, mas o contrato e a lei continuam valendo.',
      tokenizacao: 'Tokenizar as cotas da empresa permite vender frações a mais pessoas (em ofertas reguladas), como no Mercado de Cotas do jogo.',
      carteira: 'Para o empreendedor, a empresa costuma ser a maior parte da carteira: por isso vale diversificar o restante.',
      offshore: 'Algumas empresas abrem uma holding offshore para operar em vários países; é legal se tudo for declarado e os impostos forem pagos.',
    },
  },
  {
    id: 'm6',
    title: 'Cotas, registro e tokenização',
    icon: '🪙',
    color: '#06b6d4',
    intro: 'O que é uma cota, onde se registra quem é dono e o que muda quando a cota vira um token.',
    lessons: ['a7', 'a17'],
    topics: ['o-que-e-cota', 'registro-propriedade', 'tokenizacao', 'representacao-digital', 'emissor-custodia', 'direitos-riscos-tokens'],
    lenses: {
      cotas: 'Uma cota é uma fatia de um todo: 10 de 100 cotas = 10% de participação nos resultados, para o bem e para o mal.',
      registro: 'Cada tipo de ativo tem seu registro: cartório para imóveis, Junta Comercial para cotas de Ltda, custódia para ações e blockchain para tokens.',
      blockchain: 'Na blockchain, cada transferência de cota tokenizada vira um bloco ligado ao anterior; adulterar o histórico fica evidente.',
      tokenizacao: 'Tokenizar é criar a representação digital da cota. Os direitos continuam vindo do contrato e da oferta, não do token.',
      carteira: 'Cotas tokenizadas aparecem na carteira com quantidade, porcentagem e valor; lembre que a liquidez costuma ser baixa.',
      offshore: 'Plataformas de tokens de outros países podem não seguir as regras do seu país: verifique quem regula a oferta.',
    },
  },
  {
    id: 'm7',
    title: 'Blockchain e ativos digitais',
    icon: '🔗',
    color: '#6366f1',
    intro: 'Como funciona o registro em blocos, o que ele garante (e não garante) e como comparar ações, cotas e tokens.',
    lessons: ['a8'],
    topics: ['blockchain-registros', 'acoes-cotas-tokens', 'custodia-seguranca'],
    lenses: {
      cotas: 'Uma cota registrada em blockchain continua sendo uma cota: o risco do negócio por trás não muda.',
      registro: 'Blockchain é um registro compartilhado: várias cópias, cada bloco com o hash do anterior.',
      blockchain: 'Ela garante que alterações fiquem evidentes; não garante lucro, liquidez nem devolução de dinheiro.',
      tokenizacao: 'Tokens nascem em blockchains: o emissor define o que representam e quais direitos dão.',
      carteira: 'Ativos digitais ficam em carteiras digitais protegidas por chaves; segurança (senha, autenticação, cuidado com golpes) é parte da carteira.',
      offshore: 'Corretoras de cripto de outros países podem estar fora da proteção das regras locais: atenção redobrada.',
    },
  },
  {
    id: 'm8',
    title: 'Moedas e câmbio',
    icon: '💱',
    color: '#eab308',
    intro: 'Como as moedas se comparam, o que move o câmbio, quanto custa trocar dinheiro e como isso afeta preços e empresas.',
    lessons: ['a9'],
    topics: ['moedas', 'cambio-conversao', 'spread-custos', 'comercio-internacional'],
    lenses: {
      cotas: 'Fundos cambiais e ETFs de moedas são divididos em cotas que acompanham a variação de uma moeda.',
      registro: 'Toda operação de câmbio fica registrada com a taxa usada; guarde os comprovantes para a declaração.',
      blockchain: 'Moedas digitais estáveis (stablecoins) circulam em blockchains e tentam acompanhar uma moeda, mas dependem de quem as emite.',
      tokenizacao: 'Uma stablecoin é um token que representa uma moeda; o risco está nas reservas e na confiança no emissor.',
      carteira: 'Ter uma parte da carteira em outra moeda protege contra a desvalorização da sua, mas o câmbio também pode jogar contra.',
      offshore: 'Manter conta em moeda estrangeira lá fora é uma forma de offshore: precisa ser declarada.',
    },
  },
  {
    id: 'm9',
    title: 'Economia mundial e cenários',
    icon: '📡',
    color: '#db2777',
    intro: 'Como notícias, juros, crises e empresas multinacionais mexem com os preços, e como decidir com calma.',
    lessons: ['a10', 'a14'],
    topics: ['economia-mundial', 'riscos-tipos', 'analise-informacoes', 'tributacao'],
    lenses: {
      cotas: 'Em crises, as cotas de fundos e empresas podem cair juntas: diversificar entre classes ajuda.',
      registro: 'Notícias confiáveis, balanços e comunicados oficiais são o registro dos fatos; boatos não são.',
      blockchain: 'Mercados de tokens funcionam 24 horas e reagem rápido às notícias, por isso são mais voláteis.',
      tokenizacao: 'Projetos de tokenização dependem de regras: uma mudança de lei pode mudar o valor de um token.',
      carteira: 'Diante de uma notícia, olhe a carteira inteira e seus objetivos antes de vender por impulso.',
      offshore: 'Paraísos fiscais e offshores aparecem no noticiário; o importante é saber que ter é legal e esconder não é.',
    },
  },
  {
    id: 'm10',
    title: 'Investimento Internacional',
    icon: '🌍',
    color: '#14b8a6',
    intro: 'Bolsas e índices de outros países, RSDRs, ETFs globais, offshore e o básico para sair do país.',
    lessons: ['a11', 'a12', 'a13', 'a19', 'a20'],
    topics: ['bolsas-internacionais', 'indices-estrangeiros', 'acoes-etfs-bdrs', 'titulos-fundos-imoveis', 'riscos-internacionais', 'offshore', 'sair-documentos', 'sair-dinheiro', 'sair-residencia-fiscal'],
    lenses: {
      cotas: 'ETFs internacionais e fundos globais são divididos em cotas que representam cestas de empresas de outros países.',
      registro: 'Investimentos no exterior ficam registrados em custodiantes de lá; você declara tudo no Imposto de Renda do seu país.',
      blockchain: 'Tokens podem circular entre países em segundos, mas cada país tem suas regras para ofertas e impostos.',
      tokenizacao: 'Ações estrangeiras tokenizadas existem em algumas plataformas; confira quem é o emissor e quem guarda as ações de verdade.',
      carteira: 'Uma fatia internacional diversifica países e moedas; some o risco do ativo ao risco do câmbio.',
      offshore: 'Offshore é ter conta, investimento ou empresa fora do país: legal se declarada, com imposto anual sobre os rendimentos (no Brasil, em geral 15%).',
    },
  },
];

export const COURSE_MAP = Object.fromEntries(COURSE.map((m) => [m.id, m])) as Record<string, CourseModule>;
export const moduleOfLesson = (lessonId: string) => COURSE.find((m) => m.lessons.includes(lessonId));
