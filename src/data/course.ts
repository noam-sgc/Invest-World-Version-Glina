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

export type CourseId = 'nacional' | 'internacional';

export const COURSES: { id: CourseId; title: string; icon: string; color: string; intro: string }[] = [
  { id: 'nacional', title: 'Curso de Investimento Nacional', icon: '🏠', color: '#2563eb', intro: 'Do orçamento à empresa própria: tudo o que dá para fazer e investir no seu país, na sua moeda.' },
  { id: 'internacional', title: 'Curso de Investimento Internacional', icon: '🌍', color: '#0d9488', intro: 'Comece pelo Básico para Investimento Internacional e depois aprofunde: câmbio, economia mundial, bolsas e ativos de outros países e offshore.' },
];

export interface CourseModule {
  id: string;
  course: CourseId;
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
    course: 'nacional',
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
    course: 'nacional',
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
    course: 'nacional',
    title: 'Renda fixa e Tesouro',
    icon: '🏦',
    color: '#3b82f6',
    intro: 'O panorama do investimento nacional e a base da carteira: Tesouro, CDB, LCI, LCA e debêntures, com taxa, prazo, liquidez e garantia.',
    lessons: ['a2'],
    topics: ['investimento-nacional', 'renda-fixa', 'tesouro-cdb', 'rentabilidade-liquidez', 'riscos-renda-fixa'],
    lenses: {
      cotas: 'Fundos de renda fixa são divididos em cotas: o valor da cota sobe com os juros dos títulos que o fundo tem.',
      registro: 'Títulos públicos e privados ficam registrados em seu nome na custódia (no Tesouro Direto, na Bolsa de Solara); a corretora só intermedeia.',
      blockchain: 'O Banco Central testa registrar títulos e pagamentos em redes do tipo blockchain (projeto Drex) para liquidar operações mais rápido.',
      tokenizacao: 'Já existem títulos de renda fixa tokenizados (como recebíveis e debêntures) em plataformas autorizadas pela CVM.',
      carteira: 'Renda fixa com liquidez diária é o lugar da reserva de emergência, a primeira parte da carteira.',
      offshore: 'Também existe renda fixa no exterior (títulos de outros governos), mas aí entram câmbio e regras de declaração.',
    },
  },
  {
    id: 'm3b',
    course: 'nacional',
    title: 'Bolsa e ações',
    icon: '📈',
    color: '#7c3aed',
    intro: 'Como funciona a Bolsa do seu país, o que é uma ação, dividendos, o pregão e as taxas de negociação.',
    lessons: ['a3'],
    topics: ['bolsa-b3', 'acoes-dividendos'],
    lenses: {
      cotas: 'Ação é a “cota” de uma S.A.: uma parte do capital que dá direito a dividendos e, nas ações ON, a voto.',
      registro: 'Suas ações ficam registradas em seu nome na depositária central da bolsa, separadas do patrimônio da corretora.',
      blockchain: 'Algumas bolsas testam negociar e liquidar ativos tokenizados em blockchain, mas a regulação continua valendo.',
      tokenizacao: 'Uma ação tokenizada é a mesma participação com outro registro; confira quem guarda a ação de verdade.',
      carteira: 'Ações são a parte de longo prazo da carteira: oscilam muito no curto prazo, por isso combinam com objetivos distantes.',
      offshore: 'Empresas nacionais grandes muitas vezes têm subsidiárias offshore para operar no mundo; isso aparece nos balanços.',
    },
  },
  {
    id: 'm3c',
    course: 'nacional',
    title: 'Fundos, ETFs e FIIs',
    icon: '🧺',
    color: '#a855f7',
    intro: 'Investir em cestas: fundos de investimento, ETFs que seguem índices e fundos imobiliários que distribuem aluguéis.',
    lessons: ['a4'],
    topics: ['etfs-fiis', 'indices-diversificacao'],
    lenses: {
      cotas: 'Todo fundo é dividido em cotas: ao comprar uma cota de ETF ou FII, você participa de toda a cesta.',
      registro: 'O administrador do fundo registra quantas cotas cada cotista tem; ETFs e FIIs ficam na custódia da bolsa.',
      blockchain: 'Já existem fundos que registram suas cotas em blockchain para facilitar a transferência entre investidores.',
      tokenizacao: 'Imóveis podem ser tokenizados em frações, parecido com um FII, mas com regras e liquidez diferentes.',
      carteira: 'Um ETF de índice dá diversificação instantânea; FIIs trazem renda de aluguéis para a carteira.',
      offshore: 'Fundos que investem no exterior permitem diversificar sem abrir conta lá fora, mas carregam o risco do câmbio.',
    },
  },
  {
    id: 'm4',
    course: 'nacional',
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
    course: 'nacional',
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
    course: 'nacional',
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
    course: 'nacional',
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
    id: 'm10d',
    course: 'internacional',
    title: 'Básico para Investimento Internacional',
    icon: '🌍',
    color: '#0369a1',
    intro: 'Comece por aqui: tudo o que você precisa para dar o primeiro passo no exterior (moeda da casa e câmbio, corretora e custódia, bolsas mundiais, cotas internacionais, risco, custos e impostos), praticado no celular. Os demais módulos complementam este.',
    lessons: ['a20', 'a21'],
    topics: ['intl-primeiros-passos', 'intl-cambio-basico', 'intl-corretora-custodia', 'intl-bolsas-cotas', 'intl-risco-diversificacao', 'intl-custos-impostos', 'intl-checklist-pratico'],
    lenses: {
      cotas: 'Cotas internacionais são de empresas fechadas de outros países, pagas em moeda estrangeira: o risco é a empresa e a moeda, e a liquidez é menor.',
      registro: 'Seus ativos de fora ficam registrados em seu nome na custódia da corretora ou da bolsa do país de origem; confira onde.',
      blockchain: 'Tokens e cotas registrados em blockchain podem ser comprados de qualquer lugar, mas cada país tem regras próprias para eles.',
      tokenizacao: 'Tokenizar uma empresa estrangeira facilita dividir e negociar, mas não elimina o risco do negócio nem do câmbio.',
      carteira: 'Veja o patrimônio em várias moedas: na moeda da casa ele é fixo; nas outras, muda com o câmbio.',
      offshore: 'Conta ou empresa no exterior é legal se declarada; é um jeito de organizar investimentos lá fora, com custos e obrigações.',
    },
  },
  {
    id: 'm8',
    course: 'internacional',
    title: 'Moedas e câmbio',
    icon: '💱',
    color: '#eab308',
    intro: 'Complementa o Básico: como as moedas se comparam, o que move o câmbio, quanto custa trocar dinheiro e como isso afeta preços e empresas.',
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
    course: 'internacional',
    title: 'Economia mundial e cenários',
    icon: '📡',
    color: '#db2777',
    intro: 'Complementa o Básico: como notícias, juros, crises e empresas multinacionais mexem com os preços, e como decidir com calma.',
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
    course: 'internacional',
    title: 'Bolsas e índices internacionais',
    icon: '🌐',
    color: '#14b8a6',
    intro: 'Complementa o Básico: as bolsas de outros países, seus horários e moedas, e os índices que medem esses mercados.',
    lessons: ['a11'],
    topics: ['bolsas-internacionais', 'indices-estrangeiros'],
    lenses: {
      cotas: 'ETFs internacionais dividem em cotas cestas de empresas de outros países e seguem índices de lá.',
      registro: 'Ativos comprados lá fora ficam registrados em custodiantes do outro país; guarde os extratos para a declaração.',
      blockchain: 'Mercados de tokens funcionam 24 horas e sem fronteiras, mas cada país tem regras próprias para ofertas.',
      tokenizacao: 'Índices e ações estrangeiras tokenizadas existem em algumas plataformas; confira quem é o emissor.',
      carteira: 'Bolsas de outros países reagem a economias diferentes: isso ajuda a diversificar a carteira.',
      offshore: 'Para comprar direto nas bolsas de fora, é preciso uma conta no exterior, que precisa ser declarada.',
    },
  },
  {
    id: 'm10b',
    course: 'internacional',
    title: 'Ativos internacionais',
    icon: '🧭',
    color: '#0d9488',
    intro: 'Complementa o Básico: os caminhos para investir lá fora: RSDRs, ETFs globais, títulos e imóveis de outros países, e como montar uma carteira internacional.',
    lessons: ['a12', 'a13'],
    topics: ['acoes-etfs-bdrs', 'titulos-fundos-imoveis', 'riscos-internacionais', 'perfil-risco'],
    lenses: {
      cotas: 'Fundos globais e ETFs internacionais vendem cotas que representam empresas, títulos ou imóveis de vários países.',
      registro: 'Um RSDR é registrado na bolsa local e lastreado em ações guardadas por um custodiante no exterior.',
      blockchain: 'Transferências internacionais de tokens são rápidas, mas não dispensam as regras de câmbio e impostos.',
      tokenizacao: 'Tokens de ativos estrangeiros precisam deixar claro qual ativo real está por trás e quem o guarda.',
      carteira: 'Uma fatia internacional diversifica país e moeda; some o risco do ativo ao risco do câmbio.',
      offshore: 'Investir direto lá fora (sem RSDR ou fundo local) significa ter bens no exterior, que precisam ser declarados.',
    },
  },
  {
    id: 'm10c',
    course: 'internacional',
    title: 'Offshore e impostos',
    icon: '🏝️',
    color: '#0891b2',
    intro: 'Complementa o Básico: contas, investimentos e empresas fora do país: o que é legal, como declarar e como funcionam os impostos.',
    lessons: ['a19'],
    topics: ['offshore', 'tributacao'],
    lenses: {
      cotas: 'Cotas de uma empresa offshore pertencem a você e precisam ser declaradas como bens no exterior.',
      registro: 'A offshore é registrada no país onde foi aberta; no seu país, ela aparece na declaração de bens.',
      blockchain: 'Ativos digitais guardados em plataformas de fora também contam como bens no exterior.',
      tokenizacao: 'Tokens emitidos por empresas de outros países seguem as leis de lá; verifique a regulação antes de comprar.',
      carteira: 'A offshore é uma “gaveta” da carteira em outro país: útil para diversificar, mas com custos e obrigações.',
      offshore: 'Ter é legal; esconder não é. No Solara, desde 2024, os rendimentos são tributados todo ano (em geral 15%).',
    },
  },
];

export const COURSE_MAP = Object.fromEntries(COURSE.map((m) => [m.id, m])) as Record<string, CourseModule>;
export const moduleOfLesson = (lessonId: string) => COURSE.find((m) => m.lessons.includes(lessonId));
