import type { Topic } from './library';

/** Temas novos da Biblioteca: juros no dia a dia, carteira, Ltda × S.A., registro, offshore, investimento nacional e básico para investimento internacional. */
export const EXTRA_TOPICS: Topic[] = [
  {
    id: 'juros-compostos-dia',
    title: 'Juros compostos no dia a dia',
    icon: '❄️',
    explanation:
      'Juros compostos são juros sobre juros: o rendimento de cada período passa a render também. Por isso o tempo é o ingrediente mais forte de um investimento. O mesmo efeito funciona contra você nas dívidas: no cartão de crédito rotativo, a dívida pode dobrar em poucos meses. Regra prática: a 1% ao mês, o dinheiro dobra em cerca de 6 anos; a 10% ao mês (juros de dívidas caras), dobra em cerca de 7 meses.',
    analogy: 'É uma bola de neve descendo o morro: começa pequena, mas cada volta junta mais neve — para o bem (investimento) ou para o mal (dívida).',
    illustration: ['💵 começo', '➕ juros', '➕ juros sobre juros', '❄️ bola de neve'],
    situation: 'Use o simulador de juros compostos da Biblioteca: compare guardar SR$ 100 por mês por 5 e por 20 anos.',
    question: { q: 'Por que começar a investir cedo faz tanta diferença?', options: ['Porque os juros compostos têm mais tempo para trabalhar', 'Porque jovens pagam menos imposto', 'Porque o banco dá bônus', 'Porque não há risco'], answer: 0, explanation: 'Quanto mais tempo, maior o efeito dos juros sobre juros.' },
  },
  {
    id: 'carteira-investimentos',
    title: 'Montando uma carteira de investimentos',
    icon: '👛',
    explanation:
      'Carteira é o conjunto de tudo o que você investe. Uma boa carteira começa pela reserva de emergência (segura e com liquidez), depois separa o dinheiro por objetivos e prazos e só então distribui entre classes (renda fixa, ações, fundos, exterior, cotas). Acompanhar a carteira é ver o peso de cada parte, o resultado e se ela ainda combina com seus objetivos — e rebalancear de tempos em tempos.',
    analogy: 'A carteira é como um prato equilibrado: arroz e feijão (reserva e renda fixa), proteína (ações e fundos) e uma pitada de tempero (ativos mais arriscados).',
    illustration: ['🛟 reserva', '🎯 objetivos', '🧺 classes', '⚖️ rebalancear'],
    situation: 'Abra o app Minha Carteira e veja quanto do seu patrimônio está em cada classe. Algum item passou de 30%?',
    question: { q: 'Qual deve ser a primeira parte de uma carteira?', options: ['A reserva de emergência', 'Ações de uma startup', 'Criptomoedas', 'Imóveis no exterior'], answer: 0, explanation: 'Antes de arriscar, garanta dinheiro seguro e disponível para imprevistos.' },
  },
  {
    id: 'sociedades-ltda-sa',
    title: 'Ltda × S.A.: cotas e ações',
    icon: '🏛️',
    explanation:
      'Uma empresa pode ser uma sociedade limitada (Ltda), cujo capital é dividido em COTAS entre os sócios, registradas no contrato social na Junta Comercial, ou uma sociedade anônima (S.A.), cujo capital é dividido em AÇÕES. S.A. de capital aberto negocia ações na bolsa, segue regras da CVM e publica balanços. Cotas de Ltda mudam de dono por alteração do contrato, por isso são mais difíceis de vender.',
    analogy: 'Ltda é como um time de amigos com um contrato: para entrar ou sair, todos assinam. S.A. aberta é como um clube com ingressos vendidos na bilheteria oficial (a bolsa).',
    illustration: ['🤝 Ltda = cotas', '📜 contrato social', '🏛️ S.A. = ações', '📈 bolsa (se aberta)'],
    situation: 'No app Minha Empresa, sua empresa começa como Ltda (dividida em cotas). Ao abrir capital na aba “Ações na Bolsa”, ela passa a ter ações negociadas.',
    question: { q: 'O capital de uma sociedade limitada (Ltda) é dividido em:', options: ['Cotas', 'Ações negociadas na bolsa', 'Títulos públicos', 'Tokens obrigatórios'], answer: 0, explanation: 'Ltda = cotas; S.A. = ações.' },
  },
  {
    id: 'registro-propriedade',
    title: 'Registro: como se prova quem é dono',
    icon: '📜',
    explanation:
      'Todo ativo precisa de um registro que diga quem é o dono: imóveis no cartório de registro de imóveis, cotas de Ltda no contrato social na Junta Comercial, ações e títulos em escrituradores e na custódia (depositária central da bolsa), dinheiro no banco. A blockchain é mais uma forma de registro: digital, compartilhada e difícil de alterar. O registro protege a posse, mas não garante que o ativo vá valorizar.',
    analogy: 'O registro é a “certidão de nascimento” do ativo: diz de quem ele é e conta sua história.',
    illustration: ['🏠 cartório', '🤝 Junta Comercial', '🏛️ custódia', '🔗 blockchain'],
    situation: 'No Mundo Digital, veja a Parede do registro: cada operação sua virou um bloco ligado ao anterior.',
    question: { q: 'Onde fica registrada a posse das ações de uma empresa aberta?', options: ['Na custódia/escrituração de instituições autorizadas', 'Só na memória do corretor', 'Em um caderno da empresa', 'Em lugar nenhum'], answer: 0, explanation: 'Ações ficam registradas em nome do investidor na custódia.' },
  },
  {
    id: 'investimento-nacional',
    title: 'Investimento nacional: o que existe no seu país',
    icon: '🏠',
    explanation:
      'Investir no próprio país é o primeiro passo de muita gente: tudo na sua moeda, sem câmbio e com regras conhecidas. As principais opções são: títulos públicos (Tesouro), CDB, LCI e LCA (renda fixa bancária, com proteção do FGC até o limite), debêntures (dívida de empresas), ações e ETFs da bolsa local, fundos imobiliários (FIIs) e cotas de empresas e cooperativas. Cada uma tem rentabilidade, liquidez, risco e impostos diferentes.',
    analogy: 'É como fazer compras no bairro antes de ir para outra cidade: você conhece as lojas, a moeda e as regras.',
    illustration: ['🏛️ Tesouro', '🏦 CDB/LCI/LCA', '📈 ações e ETFs locais', '🏢 FIIs e cotas'],
    situation: 'No Banco e Tesouro, compare um título público e um CDB do jogo: taxa, prazo, liquidez e garantia.',
    question: { q: 'Qual vantagem do investimento nacional para quem está começando?', options: ['Tudo na própria moeda, sem risco de câmbio', 'Lucro garantido', 'Nenhum imposto', 'Não precisa de corretora nem banco'], answer: 0, explanation: 'Sem câmbio e com regras conhecidas, é mais simples de entender.' },
  },
  {
    id: 'offshore',
    title: 'Offshore: investir e ter empresas fora do país',
    icon: '🏝️',
    explanation:
      'Offshore é tudo o que fica “fora da costa”: contas, investimentos ou empresas mantidos em outro país. Ter offshore é legal; o que é ilegal é esconder. No Brasil (vida real), desde 2024, os rendimentos de aplicações no exterior e de empresas offshore de pessoas físicas são tributados, em geral a 15% ao ano, e tudo precisa ser declarado no Imposto de Renda; quem tem mais de SR$ 1 milhão lá fora também informa o Banco Central (declaração CBE). Usos legítimos: diversificar em moedas, investir globalmente e organizar patrimônio.',
    analogy: 'Uma offshore é como guardar parte das suas coisas na casa de um parente em outra cidade: pode ser útil, mas a família toda precisa saber o que está lá (declarar).',
    illustration: ['🌊 fora da costa', '🏦 conta/empresa lá fora', '🧾 declarar', '⚖️ legal se transparente'],
    situation: 'Em Singapura (Cidade-Estado de impostos baixos), muitas empresas fictícias têm sede. Por que um país atrai offshores? Quais riscos e regras isso traz?',
    question: { q: 'Ter uma conta ou empresa offshore é:', options: ['Legal, desde que declarada e com os impostos pagos', 'Sempre crime', 'Um jeito garantido de não pagar impostos', 'Proibido para qualquer pessoa'], answer: 0, explanation: 'A ilegalidade está em esconder, não em ter.' },
  },
  {
    id: 'intl-primeiros-passos',
    title: 'Investimento internacional: o que é e como começar',
    icon: '🌍',
    explanation:
      'Investir no exterior é comprar ativos de outros países (ações, ETFs, títulos, cotas de empresas) em outra moeda. O resultado soma duas coisas: o que o ativo faz (sobe ou desce) e o que a moeda faz (se valoriza ou não frente à sua). Primeiros passos: 1) tenha uma reserva de emergência no seu país; 2) defina objetivo, prazo e quanto risco aceita; 3) entenda o risco cambial; 4) escolha uma corretora regulada; 5) troque a sua moeda pela do ativo (câmbio); 6) compre aos poucos e diversifique; 7) acompanhe custos, impostos e a carteira em várias moedas.',
    analogy: 'É como abrir uma segunda loja em outra cidade: você ganha novos clientes e novas chances, mas também enfrenta outra moeda, outras regras e custos extras.',
    illustration: ['🏠 reserva no seu país', '💱 câmbio', '🌐 corretora e bolsa mundial', '📊 carteira em várias moedas'],
    situation: 'No celular, abra o Câmbio, troque uma parte pequena do seu saldo por outra moeda e compre 1 ação na Bolsa Mundial. Depois veja, na Carteira, o patrimônio em várias moedas.',
    question: { q: 'Ao investir em um ativo de outro país, o seu resultado depende de:', options: ['Do ativo E da variação da moeda', 'Só do ativo', 'Só da moeda', 'De nada, é garantido'], answer: 0, explanation: 'O risco cambial soma-se ao risco do ativo.' },
  },
  {
    id: 'intl-corretora-custodia',
    title: 'Corretora, conta e custódia para investir fora',
    icon: '🏦',
    explanation:
      'Há dois caminhos: (1) usar a corretora do seu país que dá acesso a bolsas de fora (mais simples: você paga em moeda local e a corretora cuida do câmbio e da custódia) ou (2) abrir uma conta direto no exterior (mais opções, mais burocracia, mais obrigações de declaração). Em qualquer caso confira se a corretora é regulada, onde ficam guardados os seus ativos (custódia, em seu nome) e quais as taxas. Opções de produto: ações diretas, ETFs que acompanham índices estrangeiros, recibos negociados no seu país (RSDRs), títulos e cotas de empresas fechadas. Desconfie de promessas de lucro garantido.',
    analogy: 'A corretora é a agência de viagens: leva você até a bolsa. A custódia é o cofre onde o ativo fica guardado no seu nome.',
    illustration: ['🏦 corretora regulada', '🗄️ custódia em seu nome', '🌐 bolsa mundial', '🧾 taxas e contrato'],
    situation: 'Compare no jogo: IW Investimentos (mercado local) e Bolsa Mundial (bolsas dos Estados Unidos, França e Japão). O que muda na moeda, nos custos e no risco?',
    question: { q: 'O que é custódia?', options: ['A guarda dos ativos registrada em nome do investidor', 'Uma taxa de câmbio', 'Um tipo de ação', 'Um imposto'], answer: 0, explanation: 'A corretora intermedia; a custódia registra quem é o dono.' },
  },
  {
    id: 'intl-custos-impostos',
    title: 'Custos e impostos de investir no exterior',
    icon: '🧾',
    explanation:
      'Custos: spread do câmbio (diferença entre comprar e vender a moeda), taxas de negociação da bolsa e da corretora, tarifas de custódia e remessa. Trocar a moeda ida e volta paga o spread duas vezes. Impostos: o ganho ao vender costuma ser tributado, dividendos de ativos estrangeiros podem ter retenção na fonte no país de origem, e é preciso declarar patrimônio e rendimentos no exterior. Acordos contra a bitributação evitam pagar imposto duas vezes sobre a mesma renda. Some todas as partes antes de decidir e consulte as regras do seu país.',
    analogy: 'É como importar um produto: além do preço, entram frete, taxas e impostos. O custo real é a soma de tudo.',
    illustration: ['💱 spread', '🧾 taxas da bolsa', '📑 declaração', '🤝 acordos contra bitributação'],
    situation: 'No Câmbio do jogo, converta uma quantia e depois reconverta na hora: quanto sobrou? Esse é o custo do spread ida e volta.',
    question: { q: 'Para comparar duas formas de investir fora, o que somar?', options: ['Câmbio, spread, taxas e impostos', 'Só o preço do ativo', 'Só a taxa da corretora', 'Nada'], answer: 0, explanation: 'O custo real soma várias partes.' },
  },
  {
    id: 'intl-cambio-basico',
    title: 'Moeda da casa e câmbio: o primeiro passo',
    icon: '💱',
    explanation:
      'Câmbio é trocar uma moeda por outra, e a cotação é o preço de uma moeda em outra (muda todo dia). A sua moeda da casa é a da cidade onde você está: o seu saldo e o seu patrimônio nela não mudam com a cotação; o que muda é o valor das outras moedas que você tem. Para comprar qualquer coisa em outra moeda (um ativo de fora, por exemplo) você troca antes. Toda troca tem spread: você compra um pouco mais caro e vende um pouco mais barato. Trocar ida e volta paga duas vezes. Se a moeda estrangeira sobe, o que você tem nela vale mais na sua moeda; se desce, vale menos (risco cambial).',
    analogy: 'É como trocar fichas de um parque de diversões por fichas de outro: a casa de câmbio fica com uma pequena diferença em cada troca, e o valor das fichas muda de dia para dia.',
    illustration: ['🏠 moeda da casa (fixa)', '💱 cotação do dia', '📉 spread', '🌍 moedas estrangeiras'],
    situation: 'No celular, abra o Câmbio: troque uma parte pequena do saldo por outra moeda, depois reconverta e veja quanto o spread custou.',
    question: { q: 'Por que antes de comprar uma ação estrangeira você troca a sua moeda?', options: ['Porque a ação é paga na moeda da bolsa dela', 'Porque é obrigatório pagar imposto', 'Porque a ação só existe em dinheiro vivo', 'Não precisa trocar'], answer: 0, explanation: 'Cada bolsa negocia na sua própria moeda.' },
  },
  {
    id: 'intl-bolsas-cotas',
    title: 'Bolsas mundiais e cotas internacionais',
    icon: '🏛️',
    explanation:
      'Uma bolsa é o mercado organizado onde compradores e vendedores se encontram. Na bolsa de tecnologia dos Estados Unidos (BTT), parecida com as grandes bolsas eletrônicas de empresas de tecnologia, as negociações são 100% eletrônicas e há muitas empresas jovens. Na NYSE — Bolsa de Nova York (BCN), parecida com as bolsas tradicionais de grandes empresas, há um especialista por ativo e empresas consolidadas. Há ainda a bolsa da França e a de Tóquio. Uma empresa entra na bolsa por uma oferta inicial (IPO), tem preço dado pelo livro de ofertas, e os ativos ficam guardados em custódia em nome do investidor. Já o Mercado de Cotas Mundial negocia cotas de empresas fechadas de outros países, com menos liquidez e menos informação.',
    analogy: 'A bolsa é uma grande feira organizada: cada uma tem suas regras, horário e moeda. O mercado de cotas é a feirinha do bairro, com menos gente e menos garantias.',
    illustration: ['🏛️ BTT e BCN', '📖 livro de ofertas', '🔔 IPO', '🌐 cotas mundiais'],
    situation: 'Abra a Bolsa Mundial, compare um ativo da BTT com um da BCN e depois uma cota no Mercado de Cotas Mundial: o que muda em preço, moeda e risco?',
    question: { q: 'O que é o livro de ofertas?', options: ['A lista de quem quer comprar e vender e por quanto', 'Um livro de receitas', 'O contrato da corretora', 'Um imposto'], answer: 0, explanation: 'O negócio acontece quando os preços de compra e venda se encontram.' },
  },
  {
    id: 'intl-risco-diversificacao',
    title: 'Risco cambial, diversificação e quanto investir fora',
    icon: '⚖️',
    explanation:
      'Investir fora traz riscos extras: o cambial (a moeda pode se desvalorizar), o político e econômico do outro país e o de liquidez. Também traz vantagens: diversificar países e moedas reduz o risco de depender de uma só economia. Comece pequeno, defina um teto da carteira para o exterior de acordo com o seu perfil, compre aos poucos (preço médio) e mantenha a reserva de emergência no seu país e na sua moeda. Quem precisa do dinheiro em pouco tempo deve evitar ativos que oscilam muito.',
    analogy: 'É como plantar em dois terrenos: se chover demais em um, o outro pode salvar a colheita, mas você precisa cuidar dos dois.',
    illustration: ['⚠️ risco cambial', '🧺 diversificação', '📏 teto para o exterior', '🛟 reserva no seu país'],
    situation: 'Na Carteira, veja o patrimônio em várias moedas e responda: se a moeda estrangeira cair 10%, quanto você perde na sua moeda?',
    question: { q: 'Qual medida ajuda a diversificar com segurança ao investir fora?', options: ['Começar pequeno e definir um teto para o exterior', 'Colocar tudo em um só país', 'Usar a reserva de emergência', 'Apostar em promessas de lucro garantido'], answer: 0, explanation: 'Diversificar não é concentrar: aos poucos e com limite.' },
  },
  {
    id: 'intl-checklist-pratico',
    title: 'Checklist prático: do saldo ao patrimônio em várias moedas',
    icon: '✅',
    explanation:
      'Passo a passo no celular: 1) Banco: tenha saldo. 2) Câmbio: compre a moeda do ativo. 3) Bolsa Mundial: abra a aba Como funciona, escolha uma ação ou ETF e compre 1 unidade. 4) Cotas Mundiais: compre 1 cota de uma empresa fechada. 5) Carteira: veja o patrimônio em várias moedas. 6) Para trazer o dinheiro de volta, venda o ativo e reconverta no Câmbio. 7) Se tiver empresa, você pode listar as ações dela numa bolsa estrangeira. Em cada passo confira custos (spread e taxas) e lembre que nada é garantido.',
    analogy: 'É a receita do bolo: cada passo prepara o próximo, e pular um passo (como o câmbio) faz o bolo desandar.',
    illustration: ['🏦 saldo', '💱 câmbio', '🌐 bolsa mundial', '🧾 custos'],
    situation: 'Siga o Guia do Lume no celular: cada passo se completa sozinho quando você faz a ação.',
    question: { q: 'Qual é a ordem correta para comprar uma ação estrangeira?', options: ['Ter saldo, trocar a moeda no Câmbio e então comprar', 'Comprar primeiro e trocar depois', 'Só comprar, a bolsa converte de graça', 'Vender antes de comprar'], answer: 0, explanation: 'O ativo é pago na moeda dele: o câmbio vem antes.' },
  },
  {
    id: 'intl-acoes-bolsa-mundial',
    title: 'Ações e bolsas pelo mundo',
    icon: '📈',
    explanation:
      'Uma ação é um pedacinho de uma empresa; a bolsa é o mercado organizado onde ela é negociada. No Planeta Lume há bolsas eletrônicas de tecnologia (como a BTT dos Estados Unidos), bolsas tradicionais de grandes empresas (como a BCN de Nova York) e bolsas regionais (França, Tóquio). Cada bolsa tem a sua moeda, horário e regras. Quem compra vira sócio(a): recebe dividendos se a empresa distribuir e sofre se o preço cair. O preço nasce do encontro entre ofertas de compra e de venda e reage a resultados e notícias. Na Bolsa Mundial você compra ações estrangeiras pagando na moeda da bolsa; o resultado soma o que a ação faz e o que a moeda faz.',
    analogy: 'A bolsa é uma feira de pedacinhos de empresas: cada feira tem seu horário, sua moeda e seu estilo.',
    illustration: ['📈 ações', '🏛️ BTT e BCN', '💱 moeda da bolsa', '💰 dividendos'],
    situation: 'Na Bolsa Mundial, compare uma ação da BTT (tecnologia) com uma da BCN (grande empresa tradicional): preço, oscilação e moeda.',
    question: { q: 'Ao comprar uma ação cotada em outra moeda, o seu resultado depende de:', options: ['Da ação e da moeda', 'Só da ação', 'Só da moeda', 'De nada'], answer: 0, explanation: 'O câmbio soma-se ao risco da ação.' },
  },
  {
    id: 'intl-blockchain-global',
    title: 'Blockchain: registro sem fronteiras',
    icon: '⛓️',
    explanation:
      'Blockchain é um livro de registros em blocos encadeados por hash: alterar um bloco antigo quebra a cadeia, então fraudes ficam evidentes. Por não depender de um único país ou cartório, o registro funciona de qualquer lugar: serve para provar quem é dono de um token ou cota e para transferir ativos entre países com rapidez. Mas rapidez não dispensa regras: câmbio, impostos e a lei de cada país continuam valendo, e o registro prova a posse digital, não a qualidade do ativo. Guarde bem a chave privada: quem a perde pode perder o acesso.',
    analogy: 'É um caderno que todo mundo no mundo pode conferir, onde páginas antigas não podem ser rasgadas sem que alguém perceba.',
    illustration: ['⛓️ blocos', '🔐 hash', '🌍 acesso global', '🗝️ chave privada'],
    situation: 'Veja no jogo o registro de uma compra de cota mundial e pense: quem confere que ele é verdadeiro? O que ele NÃO garante?',
    question: { q: 'O que a blockchain garante sobre um registro?', options: ['Que ele não foi alterado sem deixar rastros', 'Que o ativo vai valorizar', 'Que o dono nunca perde a chave', 'Que não há impostos'], answer: 0, explanation: 'Ela protege a integridade do registro, não o valor do ativo.' },
  },
  {
    id: 'intl-cotas-tokenizadas',
    title: 'Cotas tokenizadas de empresas do mundo',
    icon: '🪙',
    explanation:
      'Cota tokenizada é uma fatia de uma empresa representada por um token em blockchain. Em empresas de outros países, o preço é na moeda delas, a empresa segue as leis do país de origem e a liquidez costuma ser menor do que a de uma bolsa. O Mercado de Cotas Mundial permite comprar essas fatias: antes você troca a sua moeda no Câmbio. Você vira sócio(a) na proporção das cotas e acompanha o risco duplo: a empresa e a moeda. Confira quem emite, quantas cotas existem, quantas ficam com o dono e as regras para vender.',
    analogy: 'É comprar uma fatia da padaria de outra cidade: você participa dos lucros, mas é mais difícil revender e você depende do que acontece lá.',
    illustration: ['🪙 cota', '🌐 empresa de fora', '💱 moeda', '⚠️ liquidez menor'],
    situation: 'Compre 1 cota de uma empresa nas Cotas Mundiais e compare com uma ação da Bolsa Mundial: liquidez, informação e risco.',
    question: { q: 'Qual o risco extra de uma cota de empresa estrangeira?', options: ['A moeda pode se desvalorizar além do risco da empresa', 'Não há risco nenhum', 'Ela é igual a uma poupança', 'O token impede perdas'], answer: 0, explanation: 'O risco cambial soma-se ao da empresa.' },
  },
  {
    id: 'intl-fundos-etfs-globais',
    title: 'Fundos, ETFs e FIIs globais',
    icon: '🧺',
    explanation:
      'Fundos reúnem o dinheiro de muitas pessoas para investir em vários ativos; você compra cotas do fundo. ETFs são fundos negociados em bolsa, em geral acompanhando um índice (por exemplo, o Índice 500 dos Estados Unidos). FIIs são fundos que investem em imóveis e distribuem aluguéis. Lá fora, um ETF global dá acesso a centenas de empresas de vários países numa só compra, com diversificação imediata, custo baixo e a moeda do fundo. Compare taxa de administração, o que o fundo possui, a moeda e a liquidez. Índices são termômetros: não se compra o índice, mas dá para comprar o ETF que o replica.',
    analogy: 'Um ETF é uma cesta de compras pronta: em vez de escolher cada fruta, você leva a cesta com várias frutas.',
    illustration: ['🧺 cesta de ativos', '📊 índices', '🏢 FIIs', '💶 moeda do fundo'],
    situation: 'Na Bolsa Mundial, abra a aba ETFs/FIIs e a aba Índices: qual ETF acompanha qual índice?',
    question: { q: 'Qual a principal vantagem de um ETF global?', options: ['Diversificar vários ativos e países numa só compra', 'Garantir lucro', 'Eliminar o risco cambial', 'Não ter custos'], answer: 0, explanation: 'Diversificação não elimina riscos, mas os reduz.' },
  },
  {
    id: 'intl-carteira-multimoeda',
    title: 'Carteira e diversificação em várias moedas',
    icon: '👛',
    explanation:
      'Carteira é o conjunto de tudo o que você tem investido. Diversificar é não concentrar: reparta por tipos de ativo, setores, países e moedas, de acordo com o seu perfil de risco e prazo. No Investimento Internacional a carteira mostra o patrimônio em várias moedas: na moeda da casa ele é fixo; nas outras muda com o câmbio. Defina um teto para o exterior, rebalanceie de tempos em tempos e mantenha a reserva de emergência na sua moeda. Olhe o conjunto, não cada ativo isolado.',
    analogy: 'É não colocar todos os ovos na mesma cesta, e ter cestas em lugares diferentes.',
    illustration: ['👛 carteira', '🧺 diversificar', '🌍 várias moedas', '📏 teto para o exterior'],
    situation: 'Na Carteira do celular, veja a distribuição e o patrimônio em outras moedas: o que acontece se uma moeda cair 10%?',
    question: { q: 'Para reduzir risco cambial na carteira, o melhor é:', options: ['Diversificar moedas e limitar a fatia no exterior', 'Concentrar tudo numa moeda', 'Usar a reserva de emergência', 'Ignorar o câmbio'], answer: 0, explanation: 'Diversificar e limitar reduz a dependência de uma só moeda.' },
  },
  {
    id: 'intl-empresa-exterior',
    title: 'Empresas e sociedades: do bairro à bolsa mundial',
    icon: '🏢',
    explanation:
      'Empresa é um negócio com capital, sócios e regras. Em uma sociedade limitada o capital é dividido em cotas; numa sociedade anônima, em ações, que podem ser negociadas em bolsa se a empresa abrir capital (IPO). Na modalidade Internacional a sua empresa pode listar ações numa bolsa estrangeira, com preço em moeda estrangeira: atrai investidores de fora, paga taxas de listagem e passa a depender do câmbio. Quem abre capital divide o controle e presta contas aos acionistas. Planeje: quanto vender, a que preço, a que custo e em qual moeda.',
    analogy: 'É abrir uma segunda filial em outro país: você alcança mais clientes e sócios, mas passa a seguir outras regras e a lidar com outra moeda.',
    illustration: ['🏢 empresa', '🤝 sócios', '📈 IPO', '🌐 bolsa estrangeira'],
    situation: 'Em Minha Empresa, abra o capital escolhendo uma bolsa estrangeira e veja o preço da ação em moeda estrangeira e o valor na sua moeda.',
    question: { q: 'O que muda ao listar a empresa numa bolsa estrangeira?', options: ['O preço da ação passa a depender também do câmbio', 'Nada muda', 'A empresa deixa de pagar taxas', 'O controle fica garantido'], answer: 0, explanation: 'A moeda da listagem influencia o valor.' },
  },
  {
    id: 'intl-tokenizacao-global',
    title: 'Tokenização e registro de ativos pelo mundo',
    icon: '🧩',
    explanation:
      'Tokenizar é representar um ativo (uma empresa, um imóvel, um título) por tokens digitais em blockchain. Ganhos possíveis: dividir em frações pequenas, negociar sem fronteiras e registrar a posse de forma transparente. Cuidados: o token precisa ter lastro claro (qual ativo real está por trás e quem o guarda), o emissor precisa ser confiável, e a lei do país do ativo continua valendo. Em ativos internacionais, confira regras de câmbio, impostos e quem responde se algo der errado. Registro digital não é garantia de valor.',
    analogy: 'É picar uma pizza em fatias digitais que qualquer pessoa pode comprar, desde que a pizza exista de verdade e alguém a guarde.',
    illustration: ['🧩 frações', '🔗 lastro', '🔐 registro', '⚖️ regras de cada país'],
    situation: 'Compare no jogo uma ação, uma cota e um token: quem é o emissor, onde fica o registro e o que cada um garante?',
    question: { q: 'O que é o lastro de um token?', options: ['O ativo real que ele representa', 'A cor do token', 'O preço do dia', 'A taxa da corretora'], answer: 0, explanation: 'Sem lastro claro, o token é só um número.' },
  },
];
