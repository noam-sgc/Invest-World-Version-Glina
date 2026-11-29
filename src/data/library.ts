// Biblioteca Financeira: cada conteúdo traz explicação simples, analogia,
// ilustração, situação prática e pergunta de compreensão (seção 3.3 do projeto).

export interface Question {
  q: string;
  options: string[];
  answer: number;
  explanation: string;
}

export interface Topic {
  id: string;
  title: string;
  icon: string;
  explanation: string;
  analogy: string;
  illustration: string[]; // sequência de emojis/legendas exibida como "quadrinho"
  situation: string;
  question: Question;
}

export interface LibraryModule {
  id: string;
  title: string;
  icon: string;
  color: string;
  topics: string[];
}

export const TOPICS: Topic[] = [
  // ---------------- Módulo 1 — Educação financeira ----------------
  {
    id: 'dinheiro-economia',
    title: 'Dinheiro e economia',
    icon: '💵',
    explanation:
      'Dinheiro é uma ferramenta de troca: ele facilita comprar e vender sem precisar trocar objetos diretamente. A economia é o conjunto de atividades de produzir, distribuir e consumir bens e serviços. Quando você compra pão, o dinheiro circula: vai para a padaria, que paga o padeiro, que compra farinha, e assim por diante.',
    analogy: 'O dinheiro é como o sangue da cidade: circula por todos os lugares levando energia (valor) de uma atividade para outra.',
    illustration: ['🌾 produção', '🏭 transformação', '🏪 venda', '🧑 consumo', '💵 dinheiro circula'],
    situation: 'Na Cidade do Dinheiro, observe: quando você compra no Mercado, parte do valor paga o fornecedor, parte paga funcionários e parte vira lucro do dono.',
    question: { q: 'O que significa dizer que o dinheiro "circula" na economia?', options: ['Ele some depois da compra', 'Ele passa de pessoa para pessoa e de empresa para empresa a cada troca', 'Ele só fica guardado no banco', 'Ele só existe em papel'], answer: 1, explanation: 'Cada compra transfere dinheiro para quem vende, que usa esse dinheiro para pagar outras pessoas e empresas.' },
  },
  {
    id: 'orcamento',
    title: 'Orçamento, receitas e despesas',
    icon: '📒',
    explanation:
      'Receita é todo dinheiro que entra (mesada, salário, vendas). Despesa é todo dinheiro que sai (contas, compras). O orçamento é o plano que organiza receitas e despesas para que você não gaste mais do que ganha. Despesas podem ser fixas (aluguel, internet) ou variáveis (lazer, lanches).',
    analogy: 'O orçamento é o mapa da sua viagem financeira: sem ele, você pode ficar sem combustível no meio do caminho.',
    illustration: ['⬆️ receitas', '⬇️ despesas fixas', '⬇️ despesas variáveis', '🐷 sobra = poupança'],
    situation: 'Você recebe IW$ 1.500 por mês. Aluguel custa 600, alimentação 400 e lazer 300. Quanto sobra para guardar? (Resposta: IW$ 200.)',
    question: { q: 'Qual destes itens é uma despesa FIXA?', options: ['Ir ao cinema', 'Aluguel mensal', 'Comprar um lanche', 'Presente de aniversário'], answer: 1, explanation: 'Despesas fixas se repetem com valor parecido todo mês, como aluguel e internet.' },
  },
  {
    id: 'consumo-metas',
    title: 'Consumo consciente, poupança e metas',
    icon: '🎯',
    explanation:
      'Consumo consciente é perguntar antes de comprar: "eu preciso disso? existe opção mais barata? cabe no orçamento?". Separar gastos necessários de supérfluos ajuda a poupar. Uma meta financeira tem nome, valor e prazo. A reserva de emergência é um dinheiro guardado para imprevistos, como um conserto ou uma doença.',
    analogy: 'Poupar é como plantar uma semente: um pouco por vez, com paciência, ela vira uma árvore que te protege nos dias de sol forte.',
    illustration: ['🛒 preciso?', '🔍 comparar', '🐷 guardar', '🎯 meta atingida'],
    situation: 'Você quer um fone de IW$ 240. Guardando IW$ 40 por semana, em quantas semanas chega lá? (6 semanas.) Comparando lojas, encontrou por 199: agora são 5.',
    question: { q: 'Para que serve a reserva de emergência?', options: ['Comprar o que estiver em promoção', 'Cobrir imprevistos sem precisar se endividar', 'Investir em ações arriscadas', 'Pagar o lazer do fim de semana'], answer: 1, explanation: 'A reserva protege você de imprevistos e costuma ficar em aplicações seguras e com liquidez.' },
  },
  {
    id: 'inflacao-juros',
    title: 'Inflação, juros e Selic',
    icon: '📈',
    explanation:
      'Inflação é o aumento geral dos preços: com o tempo, o mesmo dinheiro compra menos (perda de poder de compra). Juros são o "preço do dinheiro no tempo": quem empresta recebe juros; quem pega emprestado paga. Juros simples incidem só sobre o valor inicial; juros compostos incidem sobre o valor inicial + juros já acumulados ("juros sobre juros"). A Selic é a taxa básica de juros definida pelo Banco Central; ela influencia todas as outras taxas e é usada para controlar a inflação.',
    analogy: 'Juros compostos são como uma bola de neve descendo a montanha: quanto mais rola, mais neve junta e mais rápido cresce.',
    illustration: ['🛒 hoje: IW$ 100', '📈 inflação 10%', '🛒 ano que vem: IW$ 110', '❄️ juros compostos = bola de neve'],
    situation: 'IW$ 1.000 a 10% ao ano por 3 anos: juros simples = IW$ 1.300; juros compostos = IW$ 1.331. A diferença cresce muito com o tempo.',
    question: { q: 'Se a inflação foi de 6% no ano e seu dinheiro rendeu 4%, o que aconteceu?', options: ['Você ganhou poder de compra', 'Você perdeu poder de compra', 'Nada mudou', 'A Selic caiu para zero'], answer: 1, explanation: 'Seu dinheiro cresceu menos que os preços, então compra menos coisas do que antes.' },
  },
  // ---------------- Módulo 2 — Renda fixa ----------------
  {
    id: 'renda-fixa',
    title: 'O que é renda fixa',
    icon: '🏦',
    explanation:
      'Na renda fixa você empresta dinheiro para alguém (governo, banco ou empresa) e combina as regras de remuneração no momento da aplicação. Na renda variável (como ações), não há remuneração combinada: o valor sobe e desce com o mercado. Renda fixa pode ser prefixada (taxa definida, ex.: 11% a.a.), pós-fixada (acompanha um índice, ex.: 100% da Selic) ou híbrida (inflação + taxa fixa).',
    analogy: 'Renda fixa é como emprestar sua bicicleta combinando antes quanto vão te pagar pelo aluguel. Renda variável é como ser sócio de uma barraca: pode lucrar muito, pouco ou ter prejuízo.',
    illustration: ['🧑 você empresta', '🏛️ governo/banco', '📄 regras combinadas', '💰 devolução + juros'],
    situation: 'No Banco e Tesouro, compare um título prefixado de 11,8% a.a. com um pós-fixado de 100% da Selic. Se a Selic subir, qual rende mais?',
    question: { q: 'Em um título PÓS-fixado, a rentabilidade…', options: ['É sempre igual, aconteça o que acontecer', 'Acompanha um índice, como a Selic ou o CDI', 'Depende do preço das ações', 'É sempre maior que a inflação'], answer: 1, explanation: 'Pós-fixado acompanha um indexador; se ele sobe, o rendimento sobe junto.' },
  },
  {
    id: 'tesouro-cdb',
    title: 'Tesouro Direto, CDB, LCI e LCA',
    icon: '📜',
    explanation:
      'Títulos públicos (como o Tesouro Direto) são empréstimos ao governo. CDB é um empréstimo a um banco. LCI e LCA também são emitidas por bancos, mas o dinheiro financia os setores imobiliário (LCI) e agrícola (LCA) e, na regra real brasileira, para pessoas físicas costumam ser isentas de Imposto de Renda. CDB, LCI e LCA contam com a garantia do FGC até certo limite. No jogo, todos são fictícios.',
    analogy: 'É como escolher para quem emprestar: para a prefeitura da cidade (governo), para o banco da praça (CDB) ou para o banco que financia casas e fazendas (LCI/LCA).',
    illustration: ['🏛️ Tesouro → governo', '🏦 CDB → banco', '🏠 LCI → imóveis', '🚜 LCA → agro'],
    situation: 'Você tem IW$ 1.000 e pode precisar do dinheiro em 1 mês. Uma LCI com carência de 90 dias serve? (Não: o dinheiro ficaria preso.)',
    question: { q: 'Quem é o "devedor" quando você compra um título do Tesouro?', options: ['Uma empresa de tecnologia', 'O governo', 'Você mesmo', 'A bolsa de valores'], answer: 1, explanation: 'Títulos públicos são dívidas do governo com quem os compra.' },
  },
  {
    id: 'rentabilidade-liquidez',
    title: 'Rentabilidade, liquidez e vencimento',
    icon: '⏳',
    explanation:
      'Rentabilidade é quanto o investimento rende. Liquidez é a facilidade de transformar o investimento de volta em dinheiro sem perder valor. Vencimento é a data em que o título termina e o dinheiro volta. Carência é o período em que você não pode resgatar. Normalmente, quanto menor a liquidez ou maior o prazo, maior a rentabilidade oferecida.',
    analogy: 'Liquidez é como a distância até a porta de saída: um cofrinho na mesa tem saída rápida; um cofre trancado com timer demora para abrir.',
    illustration: ['💧 alta liquidez = resgate rápido', '🔒 carência = espera', '📅 vencimento = fim', '📊 rentabilidade = ganho'],
    situation: 'Para a reserva de emergência, você prefere liquidez diária ou um título que só paga no vencimento daqui a 4 anos?',
    question: { q: 'O que é LIQUIDEZ?', options: ['O quanto um investimento rende', 'A facilidade de transformar o investimento em dinheiro', 'O nome de um banco', 'A taxa de inflação'], answer: 1, explanation: 'Liquidez mede a rapidez e facilidade de converter em dinheiro sem grande perda.' },
  },
  {
    id: 'riscos-renda-fixa',
    title: 'Riscos e comparação de títulos',
    icon: '⚖️',
    explanation:
      'Renda fixa não é risco zero. Há risco de crédito (quem pegou o dinheiro não pagar), risco de mercado (títulos prefixados e IPCA+ podem valer menos se vendidos antes do vencimento quando os juros sobem) e risco de liquidez (não conseguir resgatar quando precisar). Comparar títulos é olhar taxa, prazo, liquidez, impostos e garantias juntos — não só a maior taxa.',
    analogy: 'Escolher um título só pela taxa é como escolher um tênis só pela cor: pode ficar bonito, mas apertar no pé.',
    illustration: ['📊 taxa', '📅 prazo', '💧 liquidez', '🧾 imposto', '🛡️ garantia'],
    situation: 'Um banco desconhecido oferece 150% do CDI, muito acima dos outros. O que essa taxa alta pode indicar? (Maior risco de crédito.)',
    question: { q: 'Uma taxa muito acima das outras geralmente indica…', options: ['Ganho garantido', 'Maior risco', 'Que o banco é do governo', 'Que não há imposto'], answer: 1, explanation: 'Quem oferece taxas muito altas normalmente precisa compensar um risco maior.' },
  },
  // ---------------- Módulo 3 — Bolsa e fundos ----------------
  {
    id: 'bolsa-b3',
    title: 'Bolsa de Valores',
    icon: '🏛️',
    explanation:
      'A Bolsa de Valores é um ambiente organizado onde se negociam ações e outros ativos. Cada país tem a sua: no jogo, a da República de Solara é a Bolsa de Solara. As empresas abrem capital para captar dinheiro; investidores compram e vendem essas ações por meio de corretoras. O preço muda pela oferta e demanda: se muita gente quer comprar, o preço sobe; se muita gente quer vender, cai.',
    analogy: 'A bolsa é como uma grande feira organizada: em vez de frutas, as barracas negociam pedacinhos de empresas, e o preço muda conforme a procura.',
    illustration: ['🏢 empresa abre capital', '🏛️ bolsa organiza', '🧑‍💼 corretora intermedeia', '🧑 investidor compra'],
    situation: 'No Centro Financeiro, observe as cotações mudando. Uma notícia boa sobre a TechNova faz mais pessoas quererem comprar — o preço sobe.',
    question: { q: 'O que faz o preço de uma ação subir no curto prazo?', options: ['Um decreto do jogador', 'Mais procura (demanda) do que oferta', 'A cor do logo', 'O horário do dia'], answer: 1, explanation: 'Preços na bolsa são formados pela oferta e demanda dos investidores.' },
  },
  {
    id: 'acoes-dividendos',
    title: 'Ações e dividendos',
    icon: '📊',
    explanation:
      'Uma ação é uma pequena parte do capital de uma empresa. Quem tem ações se torna sócio e participa dos resultados: se a empresa cresce, a ação pode valorizar; se vai mal, pode desvalorizar. Dividendos são parte do lucro distribuída aos acionistas. Ganhos passados não garantem ganhos futuros, e é possível perder parte do dinheiro investido.',
    analogy: 'Ter uma ação é como ter uma fatia de uma pizza-empresa: se a pizzaria vende muito, sua fatia vale mais e ainda pode render "pedaços extras" (dividendos).',
    illustration: ['🍕 empresa', '🔪 dividida em ações', '🧑 você tem fatias', '💸 dividendos'],
    situation: 'Você tem 10 ações da Energia Solar Solara a IW$ 34. Se ela pagar IW$ 0,50 por ação em dividendos, quanto você recebe? (IW$ 5.)',
    question: { q: 'Dividendos são…', options: ['Uma taxa que o investidor paga', 'Parte do lucro distribuída aos acionistas', 'O preço da ação', 'Um tipo de empréstimo'], answer: 1, explanation: 'Quando a empresa lucra, pode distribuir parte do lucro aos sócios.' },
  },
  {
    id: 'etfs-fiis',
    title: 'ETFs e FIIs',
    icon: '🧺',
    explanation:
      'Um fundo junta o dinheiro de muitos investidores, que recebem cotas do fundo. ETF é um fundo negociado na bolsa que replica um índice — com uma cota você tem um pedacinho de muitas empresas. FII (fundo imobiliário) investe em imóveis ou títulos do setor e costuma distribuir rendimentos vindos de aluguéis. Fundos têm taxas e também têm riscos.',
    analogy: 'Um ETF é como uma cesta de frutas pronta: em vez de comprar cada fruta separadamente, você leva um pouco de tudo de uma vez.',
    illustration: ['🧺 cesta = fundo', '🍎🍌🍇 várias empresas', '🏢 FII = imóveis', '💰 aluguéis distribuídos'],
    situation: 'Compare: comprar 1 ação da TechNova ou 1 cota do ETF Índice Solara. Qual depende de uma só empresa?',
    question: { q: 'Qual a principal característica de um ETF?', options: ['Garante lucro', 'Replica um índice com várias empresas', 'Só investe em imóveis', 'Não pode ser vendido'], answer: 1, explanation: 'ETFs acompanham índices, reunindo vários ativos em uma única cota.' },
  },
  {
    id: 'indices-diversificacao',
    title: 'Índices e diversificação',
    icon: '🧩',
    explanation:
      'Um índice (como o Ibovespa) mede o desempenho médio de um grupo de ativos — é um "termômetro" do mercado. Diversificar é distribuir o dinheiro entre ativos, setores, países e moedas diferentes, para que o problema de um não derrube tudo. Concentrar é colocar quase tudo em um único ativo. Diversificar reduz o risco específico, mas não elimina o risco do mercado como um todo.',
    analogy: '"Não coloque todos os ovos na mesma cesta": se a cesta cair, você não perde todos.',
    illustration: ['🥚🥚🥚 numa cesta = concentrado', '🧺🧺🧺 várias cestas = diversificado', '🌡️ índice = termômetro'],
    situation: 'Na Bolsa, compare uma carteira com 100% em uma ação e outra dividida entre 5 ativos. Qual oscila menos quando uma empresa tem problema?',
    question: { q: 'Diversificar uma carteira serve para…', options: ['Garantir que nunca haverá perdas', 'Reduzir o impacto de problemas em um único ativo', 'Aumentar sempre o lucro', 'Evitar pagar impostos'], answer: 1, explanation: 'Diversificação reduz o risco específico, mas não garante ganhos nem elimina todo risco.' },
  },
  // ---------------- Módulo 4 — Empreendedorismo ----------------
  {
    id: 'criacao-empresas',
    title: 'Criação de empresas',
    icon: '🏗️',
    explanation:
      'Empreender é identificar um problema ou desejo das pessoas e criar um produto ou serviço para resolvê-lo. Para começar uma empresa você define: nome e identidade, segmento (alimentação, tecnologia, moda…), público-alvo (para quem vende), localização e estrutura. Um bom planejamento inicial evita gastar dinheiro sem direção.',
    analogy: 'Abrir uma empresa é como montar uma barraca na feira: escolher o que vender, para quem, onde ficar e quanto investir na barraca.',
    illustration: ['💡 oportunidade', '🎯 público-alvo', '🏷️ nome e identidade', '🏪 loja aberta'],
    situation: 'No Distrito Empresarial, escolha um segmento e crie sua empresa fictícia. Pense: quem vai comprar seu produto?',
    question: { q: 'O que é público-alvo?', options: ['O nome da empresa', 'O grupo de pessoas para quem o produto é pensado', 'O dono da empresa', 'O preço do produto'], answer: 1, explanation: 'Público-alvo é quem a empresa quer atender.' },
  },
  {
    id: 'produtos-precos',
    title: 'Produtos, preços e público-alvo',
    icon: '🏷️',
    explanation:
      'O preço de venda precisa cobrir o custo do produto, as despesas da empresa e ainda gerar lucro — mas não pode ser tão alto que ninguém compre. Preço muito baixo vende muito mas pode dar prejuízo; preço muito alto lucra por unidade mas vende pouco. A margem é a diferença entre preço e custo.',
    analogy: 'Definir preço é como afinar um violão: nem frouxo demais, nem esticado demais.',
    illustration: ['💲 custo IW$ 4', '🏷️ preço IW$ 10', '➕ margem IW$ 6', '👥 clientes reagem'],
    situation: 'Seu brigadeiro custa IW$ 1,50 para fazer. Se vender por IW$ 1,40 e vender 100, você tem lucro ou prejuízo? (Prejuízo de IW$ 10.)',
    question: { q: 'Se o preço de venda for MENOR que o custo, a empresa…', options: ['Tem lucro garantido', 'Tem prejuízo em cada venda', 'Não paga impostos', 'Vende menos'], answer: 1, explanation: 'Vender abaixo do custo gera prejuízo em cada unidade vendida.' },
  },
  {
    id: 'custos-lucro',
    title: 'Custos, receitas e lucro',
    icon: '🧮',
    explanation:
      'Receita é o total das vendas. Custos variáveis mudam com a quantidade vendida (ingredientes, mercadorias). Despesas fixas existem mesmo sem vender (aluguel). Lucro = receita − custos − despesas; se der negativo, é prejuízo. Capital de giro é o dinheiro que mantém a empresa funcionando no dia a dia (comprar estoque, pagar contas). Reinvestir o lucro pode financiar melhorias e expansão.',
    analogy: 'Capital de giro é o combustível do carro-empresa: mesmo um carro ótimo para se o tanque esvaziar.',
    illustration: ['💰 receita', '➖ custos', '➖ despesas', '🟰 lucro ou prejuízo'],
    situation: 'Sua loja vendeu IW$ 500 no dia, gastou IW$ 200 em mercadoria e IW$ 80 de aluguel. Lucro = IW$ 220.',
    question: { q: 'Lucro é…', options: ['Tudo o que a empresa vendeu', 'Receita menos custos e despesas', 'O dinheiro do caixa no início', 'O preço de um produto'], answer: 1, explanation: 'O lucro é o que sobra depois de pagar custos e despesas.' },
  },
  {
    id: 'capital-social',
    title: 'Capital social e participação societária',
    icon: '🤝',
    explanation:
      'Capital social é o dinheiro (ou bens) que os sócios colocam na empresa para ela começar e crescer. Participação societária é quanto da empresa cada sócio possui. A empresa pode ser dividida em partes iguais (cotas ou ações): quem tem mais partes tem uma participação maior nos resultados, conforme as regras combinadas.',
    analogy: 'É como uma vaquinha para montar a barraca: quem colocou mais dinheiro fica com uma parte maior da barraca e dos resultados.',
    illustration: ['👩 sócia A: 60%', '👦 sócio B: 30%', '🧑 sócio C: 10%', '🏪 empresa = 100%'],
    situation: 'A Mundo Tech tem 100 cotas. Se você possui 10, qual é sua participação? (10%.)',
    question: { q: 'Uma empresa tem 200 cotas e você tem 50. Sua participação é…', options: ['50%', '25%', '20%', '10%'], answer: 1, explanation: '50 ÷ 200 = 0,25 = 25%.' },
  },
  // ---------------- Módulo 5 — Cotas tokenizadas e blockchain ----------------
  {
    id: 'o-que-e-cota',
    title: 'O que é uma cota',
    icon: '🍰',
    explanation:
      'Cota é uma parte de um conjunto. Em uma empresa limitada (Ltda), o capital é dividido em cotas: se ela tem 100 cotas, cada uma representa 1% do capital e dá direito à parte proporcional dos lucros (e das perdas). Os donos das cotas são os sócios, registrados no contrato social. Fundos de investimento também são divididos em cotas. Quem compra cotas passa a participar proporcionalmente dos resultados — tanto ganhos quanto perdas.',
    analogy: 'Uma cota é uma fatia de bolo: o bolo inteiro é a empresa; cada fatia é igual; quem tem mais fatias tem mais bolo.',
    illustration: ['🎂 empresa = 100 cotas', '🍰 1 cota = 1%', '👤 dono: 60 cotas', '🛒 mercado: 40 cotas'],
    situation: 'Mundo Tech: 100 cotas a IW$ 10. Dono mantém 60 e oferece 40. Você compra 10 → passa a representar 10%. Restam 30 disponíveis.',
    question: { q: 'Uma empresa dividida em 100 cotas. Quem tem 25 cotas possui…', options: ['2,5%', '25%', '75%', '100%'], answer: 1, explanation: 'Cada cota é 1% de 100; 25 cotas = 25%.' },
  },
  {
    id: 'tokenizacao',
    title: 'O que é tokenização',
    icon: '🪙',
    explanation:
      'Tokenizar é criar uma representação digital (token) de algo — uma cota, um ingresso, um ponto de fidelidade — registrada em um sistema digital, frequentemente uma blockchain. O token facilita registrar quem tem o quê e transferir essa informação. Mas o token só vale o que as regras por trás dele garantem: ele não cria valor, direitos ou lucro por si só.',
    analogy: 'Um token é como o ingresso digital de um show: ele representa seu lugar, mas se o show for cancelado, o ingresso sozinho não garante a música.',
    illustration: ['🍰 cota', '➡️ tokenização', '🪙 token digital', '📒 registro na rede'],
    situation: 'No Mundo Digital, acompanhe a criação de um token demonstrativo para uma cota da Mundo Tech e veja o que ele registra — e o que não garante.',
    question: { q: 'Tokenizar uma cota significa…', options: ['Garantir que ela vai valorizar', 'Criar uma representação digital dela em um sistema de registro', 'Transformá-la em dinheiro de verdade', 'Eliminar todos os riscos'], answer: 1, explanation: 'Tokenização é representação digital; não garante valorização nem elimina riscos.' },
  },
  {
    id: 'representacao-digital',
    title: 'Como funciona uma representação digital',
    icon: '📲',
    explanation:
      'Uma representação digital liga um registro (token) a algo do mundo real ou do jogo. Para funcionar, alguém precisa definir: o que o token representa, quem o emitiu, quais direitos ele dá e como ele é transferido. Se essa ligação não for clara ou não for respeitada, o token pode não representar nada de útil.',
    analogy: 'É como a etiqueta de bagagem no aeroporto: ela representa sua mala, mas só funciona se a companhia aérea respeitar o sistema de etiquetas.',
    illustration: ['🏷️ token', '🔗 ligação/regras', '🧳 ativo representado', '🏢 emissor responsável'],
    situation: 'Uma cota tokenizada da sua empresa representa uma parte dela registrada em blockchain: quem a tem participa dos resultados conforme as regras da oferta.',
    question: { q: 'O que torna um token útil como representação?', options: ['Ter um desenho bonito', 'Regras claras sobre o que ele representa e quais direitos dá', 'Ser muito caro', 'Estar na moda'], answer: 1, explanation: 'O valor de uma representação depende das regras e de quem as cumpre.' },
  },
  {
    id: 'blockchain-registros',
    title: 'Blockchain e registros',
    icon: '⛓️',
    explanation:
      'Blockchain é um tipo de registro digital organizado em blocos encadeados. Cada bloco guarda transações e um "hash" (uma impressão digital) do bloco anterior. Se alguém alterar um bloco antigo, as impressões digitais deixam de bater e a alteração fica evidente. Muitas cópias do registro podem existir em vários computadores. Isso dá transparência e dificulta fraudes no registro — mas não garante que a informação registrada seja verdadeira ou que o ativo tenha valor.',
    analogy: 'É como um caderno de turma em que cada página tem um carimbo que depende da página anterior: arrancar ou mudar uma página quebra a sequência de carimbos.',
    illustration: ['📦 bloco 1', '🔗 hash', '📦 bloco 2', '🔗 hash', '📦 bloco 3'],
    situation: 'No Mundo Digital, tente alterar um bloco antigo do registro de cotas e observe a cadeia "quebrar".',
    question: { q: 'Registrar algo em uma blockchain GARANTE que…', options: ['O ativo vai valorizar', 'Alterações no registro ficam evidentes, mas não que o ativo tenha valor', 'Você sempre conseguirá vender', 'Você recupera o dinheiro em caso de golpe'], answer: 1, explanation: 'O registro dificulta adulterações; propriedade, rentabilidade e liquidez dependem de outras coisas.' },
  },
  {
    id: 'acoes-cotas-tokens',
    title: 'Diferenças entre ações, cotas e tokens',
    icon: '🔀',
    explanation:
      'AÇÃO: parte do capital de uma sociedade anônima (S.A.). Se a companhia é aberta, as ações são negociadas na bolsa por meio de corretoras, seguindo regras da CVM; dão direito a dividendos e, nas ações ordinárias (ON), a voto. COTA: parte do capital de uma sociedade limitada (Ltda) — ou de um fundo de investimento. As cotas de uma Ltda não são negociadas na bolsa: para vender, é preciso alterar o contrato social, e os outros sócios costumam ter preferência, por isso a liquidez é menor. COTA TOKENIZADA: a mesma participação, registrada como um token em uma blockchain, o que facilita registrar e transferir. TOKEN GENÉRICO: unidade digital que pode representar diferentes coisas; seus direitos dependem de quem o emitiu e das regras do sistema.',
    analogy: 'Ação é como um ingresso de um grande evento, que pode ser revendido numa bilheteria oficial (a bolsa); cota de uma Ltda é como a parte de um time de amigos: para sair, você precisa combinar com os outros e mudar o contrato; o token é só a forma digital de registrar quem tem cada parte.',
    illustration: ['📄 ação = S.A., negociada na bolsa', '🤝 cota = Ltda ou fundo, por contrato', '🪙 token = forma digital de registrar'],
    situation: 'No Mercado de Cotas, use o comparador para ver lado a lado direitos, regulação, liquidez e riscos de cada tipo.',
    question: { q: 'O que define os direitos de um token genérico?', options: ['A blockchain sempre dá os mesmos direitos', 'O sistema e as regras em que ele existe', 'O preço dele', 'Nada; tokens não têm regras'], answer: 1, explanation: 'Um token pode representar qualquer coisa; o que ele significa depende do sistema e das regras.' },
  },
  {
    id: 'emissor-custodia',
    title: 'Emissor, custódia, rede e contratos inteligentes',
    icon: '🧩',
    explanation:
      'EMISSOR: quem cria a cota/token e é responsável pelo que ele representa (a empresa). CUSTÓDIA: quem guarda o ativo ou as chaves de acesso em nome do investidor. REDE: o sistema (ex.: blockchain) onde o registro acontece. CONTRATO INTELIGENTE: programa que executa regras automaticamente (ex.: transferir o token quando o pagamento é feito). Cada parte pode falhar: emissor quebrar, custodiante perder chaves, rede ficar lenta, contrato ter erro de programação.',
    analogy: 'Pense em um show: o emissor é o organizador, a custódia é quem guarda seu ingresso, a rede é o sistema de bilheteria e o contrato inteligente é a catraca automática.',
    illustration: ['🏢 emissor', '🔐 custódia', '🌐 rede', '🤖 contrato inteligente'],
    situation: 'Na jornada, associe cada papel à sua função e descubra que risco cada um traz.',
    question: { q: 'O contrato inteligente é…', options: ['Um advogado digital que garante lucros', 'Um programa que executa regras automaticamente', 'A empresa emissora', 'Um tipo de moeda'], answer: 1, explanation: 'Contratos inteligentes são códigos que executam regras; podem ter erros.' },
  },
  {
    id: 'direitos-riscos-tokens',
    title: 'Direitos, limitações e riscos',
    icon: '⚠️',
    explanation:
      'Antes de qualquer participação econômica, pergunte: que direitos eu tenho? Quem é o emissor e ele é regulado? Onde o ativo fica guardado? Consigo vender quando quiser (liquidez)? Quais são os custos? O que acontece se a empresa for mal? Ativos digitais têm riscos de mercado (preço cai), tecnológicos (falhas, hackers), operacionais (erros de processo) e da empresa emissora (prejuízo, falência). Promessas de ganho garantido são sinal de alerta.',
    analogy: 'Antes de entrar num barco, você pergunta quem é o capitão, onde estão os coletes e se o barco tem licença — não só para onde ele vai.',
    illustration: ['❓ direitos', '🏢 emissor', '🔐 custódia', '💧 liquidez', '🚩 promessas suspeitas'],
    situation: 'Alguém oferece "cotas tokenizadas com 50% de lucro garantido por mês". Quais perguntas você faria? Isso é um sinal de alerta!',
    question: { q: 'Qual destes é um SINAL DE ALERTA?', options: ['Explicação clara dos riscos', 'Promessa de lucro garantido e alto', 'Emissor identificado', 'Regras de resgate escritas'], answer: 1, explanation: 'Nenhum investimento com risco pode garantir lucro alto; isso é típico de golpes.' },
  },
  // ---------------- Módulo 6 — Moedas e câmbio ----------------
  {
    id: 'moedas',
    title: 'Moedas internacionais',
    icon: '🌍',
    explanation:
      'Cada país (ou grupo de países) tem sua moeda: real (Brasil), dólar (EUA), euro (zona do euro), libra (Reino Unido), iene (Japão). O dólar é muito usado no comércio internacional. O valor de uma moeda em relação a outra muda todos os dias, dependendo de juros, inflação, comércio e confiança na economia.',
    analogy: 'Moedas são como idiomas do dinheiro: para comprar algo em outro país, você precisa "traduzir" seu dinheiro.',
    illustration: ['🇧🇷 real', '🇺🇸 dólar', '🇪🇺 euro', '🇬🇧 libra', '🇯🇵 iene'],
    situation: 'No Centro de Câmbio, veja as cotações fictícias variarem ao longo dos dias.',
    question: { q: 'Por que o valor do dólar em reais muda?', options: ['Porque é sorteado', 'Por fatores como juros, inflação, comércio e confiança', 'Porque o jogador decide', 'Ele nunca muda'], answer: 1, explanation: 'O câmbio reflete muitos fatores econômicos e as expectativas das pessoas.' },
  },
  {
    id: 'cambio-conversao',
    title: 'Câmbio, cotação e conversão',
    icon: '💱',
    explanation:
      'Câmbio é a troca de uma moeda por outra. Cotação é o preço de uma moeda em outra (ex.: 1 dólar = 5,10 reais). Para converter: reais ÷ cotação = dólares. Quando o dólar sobe em relação ao real, dizemos que o real se desvalorizou: produtos importados ficam mais caros e exportadores ganham mais em reais.',
    analogy: 'A cotação é como a "taxa de tradução": quanto mais caro o dólar, mais reais você precisa para "dizer" a mesma coisa.',
    illustration: ['IW$ 510', '➗ 5,10', '🟰 US$ 100', '📈 dólar sobe → importados mais caros'],
    situation: 'Com o dólar a 5,10, um fone de US$ 50 custa IW$ 255. Se o dólar subir para 5,60, passa a custar IW$ 280.',
    question: { q: 'Se o dólar sobe em relação ao real, um produto importado…', options: ['Fica mais barato', 'Fica mais caro em reais', 'Não muda', 'Deixa de existir'], answer: 1, explanation: 'É preciso mais reais para pagar os mesmos dólares.' },
  },
  {
    id: 'spread-custos',
    title: 'Spread e custos de conversão',
    icon: '🧾',
    explanation:
      'Spread é a diferença entre o preço de compra e o de venda de uma moeda: a casa de câmbio compra mais barato e vende mais caro. Além disso, pode haver tarifas e impostos (como o IOF no Brasil real). Por isso, trocar dinheiro várias vezes faz você perder valor no caminho.',
    analogy: 'O spread é como o pedágio da ponte entre duas moedas: toda vez que você atravessa, paga um pouquinho.',
    illustration: ['🏦 compra: 5,05', '🏦 vende: 5,15', '↔️ spread', '💸 custo a cada troca'],
    situation: 'Converta IW$ 1.000 para dólar e de volta para real no Centro de Câmbio. Quanto sobrou? A diferença é o custo do spread.',
    question: { q: 'O spread cambial é…', options: ['Um investimento', 'A diferença entre preço de compra e venda da moeda', 'Uma moeda nova', 'O lucro garantido do investidor'], answer: 1, explanation: 'É a margem da casa de câmbio, que funciona como custo para quem troca.' },
  },
  {
    id: 'comercio-internacional',
    title: 'Comércio internacional',
    icon: '🚢',
    explanation:
      'Importar é comprar de outro país; exportar é vender para outro país. O câmbio afeta os dois: dólar alto favorece exportadores (recebem mais reais) e encarece importados; dólar baixo faz o contrário. Por isso, uma variação cambial mexe com preços no supermercado, com empresas e com a inflação.',
    analogy: 'É uma gangorra: quando o dólar sobe, quem exporta sobe junto, e quem depende de importar desce.',
    illustration: ['🚢 exportar → entra dólar', '📦 importar → sai dólar', '⚖️ gangorra cambial'],
    situation: 'A AgroVale exporta grãos. Se o dólar sobe, o que tende a acontecer com a receita dela em reais? (Aumenta.)',
    question: { q: 'Um dólar mais alto tende a beneficiar…', options: ['Quem importa', 'Quem exporta', 'Ninguém', 'Só os bancos'], answer: 1, explanation: 'Exportadores recebem em moeda estrangeira, que vale mais reais.' },
  },
  // ---------------- Módulo 7 — Economia e investimentos globais ----------------
  {
    id: 'economia-mundial',
    title: 'Economia mundial',
    icon: '🌐',
    explanation:
      'Os países estão conectados pelo comércio, pelos investimentos e pelas empresas multinacionais (que produzem e vendem em vários países). Uma crise, uma mudança de juros ou de inflação em uma grande economia pode afetar empresas e mercados do mundo todo, inclusive no Brasil.',
    analogy: 'A economia mundial é como uma teia de aranha: se você mexe em um fio, toda a teia balança.',
    illustration: ['🇺🇸 juros sobem', '💵 dólar se fortalece', '🇧🇷 importados encarecem', '🏭 empresas reagem'],
    situation: 'No Centro Global, acompanhe uma notícia e veja quais setores da cidade foram afetados.',
    question: { q: 'Empresa multinacional é…', options: ['Uma empresa que só atua em uma cidade', 'Uma empresa que atua em vários países', 'Um banco central', 'Um índice'], answer: 1, explanation: 'Multinacionais produzem e/ou vendem em vários países.' },
  },
  {
    id: 'bolsas-internacionais',
    title: 'Bolsas internacionais',
    icon: '🗽',
    explanation:
      'Além da Bolsa de Solara, cada país do jogo tem a sua: a Techvânia Exchange, a Bolsa Real de Valorum, a Bolsa de Ferrovale, a Bolsa Coral e a Bolsa de Neo Kaze. Elas funcionam em fusos horários e moedas diferentes. A Techvânia Exchange concentra muitas empresas de tecnologia.',
    analogy: 'São como grandes feiras em cidades diferentes do mundo: cada uma tem seu horário de funcionamento e suas barracas típicas.',
    illustration: ['🗽 Nova York', '💻 Nasdaq', '🎡 Londres', '🗼 Tóquio'],
    situation: 'No app IW Investimentos, alterne entre os mercados EUA, Europa e Ásia e compare as empresas fictícias.',
    question: { q: 'Qual bolsa é conhecida por concentrar empresas de tecnologia?', options: ['Nasdaq', 'Bolsa de Tóquio apenas', 'Nenhuma', 'Banco Central'], answer: 0, explanation: 'A Nasdaq reúne muitas grandes empresas de tecnologia.' },
  },
  {
    id: 'indices-estrangeiros',
    title: 'Índices estrangeiros',
    icon: '🌡️',
    explanation:
      'S&P 500: 500 grandes empresas dos EUA. Dow Jones: 30 empresas tradicionais americanas. Nasdaq Composite: empresas listadas na Nasdaq, com peso forte de tecnologia. Também existem índices como o Nikkei (Japão) e o FTSE (Reino Unido). No jogo, usamos índices fictícios inspirados neles (IW-500, IW-30, IW-TEC, IW-225).',
    analogy: 'Cada índice é um termômetro diferente: um mede a febre do mercado todo, outro só da turma da tecnologia.',
    illustration: ['🌡️ IW-500', '🌡️ IW-30', '🌡️ IW-TEC', '🌡️ IW-225'],
    situation: 'Compare no app IW Investimentos a variação do IW-TEC com a do IW-30 em um dia de notícias sobre tecnologia.',
    question: { q: 'O S&P 500 acompanha…', options: ['500 grandes empresas dos EUA', '30 empresas japonesas', 'Só bancos', 'O preço do ouro'], answer: 0, explanation: 'É um índice amplo de grandes empresas americanas.' },
  },
  {
    id: 'acoes-etfs-bdrs',
    title: 'Ações, ETFs, RSDRs e ADRs',
    icon: '🌎',
    explanation:
      'Para investir lá fora há caminhos: comprar ações ou ETFs estrangeiros diretamente (em uma conta no exterior, usando moeda estrangeira) ou usar RSDRs (DRs da República de Solara), que são recibos negociados na Bolsa de Solara, em IW$, que representam ações de empresas estrangeiras. ADRs são o caminho inverso: recibos negociados nos EUA que representam ações de empresas de fora dos EUA (inclusive solarenses). O RSDR varia com a ação lá fora E com o câmbio.',
    analogy: 'O RSDR (DR da República de Solara) é como um "vale" emitido em Solara que representa um produto guardado lá fora: você negocia o vale aqui, em IW$.',
    illustration: ['🇺🇸 ação lá fora', '🏦 custódia', '☀️ RSDR na Bolsa de Solara', '💱 câmbio influencia'],
    situation: 'Compare no app IW Investimentos: CloudMax (em US$*, na bolsa dos EUA) e o RSDR NUVM34 (em IW$, na Bolsa de Solara).',
    question: { q: 'Um RSDR é…', options: ['Uma moeda digital', 'Um recibo negociado em Solara que representa ações estrangeiras', 'Um título do governo', 'Um tipo de poupança'], answer: 1, explanation: 'RSDRs permitem acessar empresas estrangeiras pela Bolsa de Solara.' },
  },
  {
    id: 'titulos-fundos-imoveis',
    title: 'Títulos, fundos e imóveis internacionais',
    icon: '🏙️',
    explanation:
      'Outros países também têm renda fixa: títulos públicos (como os Treasuries dos EUA) e títulos de empresas (bonds). Há fundos internacionais, que investem em ativos de vários países, e investimentos imobiliários internacionais (como os REITs americanos, parecidos com os FIIs). Todos sofrem com os riscos do país e com a variação do câmbio.',
    analogy: 'É o mesmo cardápio de investimentos, mas em restaurantes de outros países — com outra moeda e outras regras.',
    illustration: ['📜 títulos EUA', '🧺 fundos globais', '🏢 imóveis (REITs)', '💱 câmbio'],
    situation: 'No Tesouro, veja o título fictício dos EUA: rende em dólar. Se o Real Solar se valorizar, o ganho em reais diminui.',
    question: { q: 'Um investimento em dólar pode render menos em reais quando…', options: ['O dólar sobe', 'O Real Solar se valoriza frente ao dólar (dólar cai)', 'A Selic sobe', 'Nunca'], answer: 1, explanation: 'Se o dólar cai, os mesmos dólares valem menos reais.' },
  },
  {
    id: 'riscos-internacionais',
    title: 'Riscos internacionais e cambiais',
    icon: '🌪️',
    explanation:
      'Investir no exterior traz riscos extras: risco cambial (a moeda pode variar contra você), risco-país (crises políticas e econômicas), diferenças de regras e impostos, custos de conversão e de corretagem e diferenças de horário. Por outro lado, ajuda a diversificar entre moedas, países e setores. Nada disso garante ganho.',
    analogy: 'Viajar abre novos caminhos, mas exige passaporte, câmbio e atenção às regras do lugar.',
    illustration: ['💱 risco cambial', '🏛️ risco-país', '🧾 regras e impostos', '🧩 diversificação'],
    situation: 'Na missão internacional, simule: o que acontece com sua carteira se o dólar cair 10% e a bolsa americana subir 5%?',
    question: { q: 'O "risco cambial" é…', options: ['O risco de a empresa falir', 'O risco de a variação da moeda reduzir seu resultado', 'O risco de esquecer a senha', 'Inexistente em investimentos internacionais'], answer: 1, explanation: 'A moeda estrangeira pode desvalorizar e reduzir o resultado em reais.' },
  },
  // ---------------- Módulo 8 — Segurança e decisões ----------------
  {
    id: 'perfil-risco',
    title: 'Perfil, objetivos e horizonte',
    icon: '🧭',
    explanation:
      'Antes de investir, entenda seu perfil: qual seu objetivo (reserva, viagem, aposentadoria)? Em quanto tempo vai precisar do dinheiro (horizonte)? Quanto de oscilação você aguenta sem se desesperar (tolerância a risco)? Perfis comuns: conservador, moderado e arrojado. Objetivos de curto prazo combinam mais com ativos de baixo risco e alta liquidez.',
    analogy: 'É como escolher um caminho para viajar: se você tem pressa e não pode se atrasar, pega a estrada segura, não a trilha cheia de aventura.',
    illustration: ['🎯 objetivo', '📅 horizonte', '🎢 tolerância a oscilação', '🧭 perfil'],
    situation: 'Na missão internacional, responda o questionário de perfil e veja quais combinações de ativos fazem sentido para ele.',
    question: { q: 'Para um objetivo de curto prazo (3 meses), faz mais sentido…', options: ['Ativos de alto risco', 'Ativos de baixo risco e alta liquidez', 'Investir tudo em uma única empresa', 'Comprar moeda estrangeira com tudo'], answer: 1, explanation: 'No curto prazo, você não tem tempo de esperar a recuperação de quedas.' },
  },
  {
    id: 'diversificacao-segura',
    title: 'Diversificação entre moedas e ativos',
    icon: '🧺',
    explanation:
      'Diversificar é combinar ativos que reagem de forma diferente aos acontecimentos: renda fixa e variável, Solara e exterior, real e outras moedas, vários setores. Isso não garante ganhos — reduz a chance de um único problema destruir todo o patrimônio.',
    analogy: 'Um time só de atacantes faz gols, mas toma muitos; um time equilibrado tem defesa, meio e ataque.',
    illustration: ['🛡️ renda fixa', '⚔️ ações', '🌍 exterior', '💱 moedas'],
    situation: 'Monte uma carteira internacional simulada e veja como ela reage a diferentes cenários.',
    question: { q: 'Diversificar entre moedas e países…', options: ['Garante lucro', 'Pode reduzir riscos concentrados, sem garantir ganhos', 'Aumenta sempre o risco', 'É proibido'], answer: 1, explanation: 'Diversificação ajuda a equilibrar riscos, mas não garante resultados.' },
  },
  {
    id: 'riscos-tipos',
    title: 'Risco de mercado, tecnológico e operacional',
    icon: '🚧',
    explanation:
      'RISCO DE MERCADO: os preços caem por causa da economia ou do humor dos investidores. RISCO DA EMPRESA: o emissor tem prejuízo, perde clientes ou quebra. RISCO TECNOLÓGICO: falhas de sistema, ataques hackers, erros em contratos inteligentes. RISCO OPERACIONAL: erros humanos ou de processo (ex.: enviar para o endereço errado). RISCO DE LIQUIDEZ: não haver comprador quando você quer vender.',
    analogy: 'É como andar de bicicleta: o clima (mercado), a bicicleta (tecnologia), quem a montou (empresa) e você mesmo (operação) podem causar um tombo.',
    illustration: ['📉 mercado', '🏢 empresa', '💻 tecnologia', '🧑‍🔧 operação', '💧 liquidez'],
    situation: 'Na jornada, a Mundo Tech perde seu principal contrato. Que tipo de risco é esse? (Risco da empresa emissora.)',
    question: { q: 'Um erro de programação em um contrato inteligente é um risco…', options: ['De mercado', 'Tecnológico', 'Cambial', 'De inflação'], answer: 1, explanation: 'Falhas de software são riscos tecnológicos.' },
  },
  {
    id: 'custodia-seguranca',
    title: 'Custódia e segurança digital',
    icon: '🔐',
    explanation:
      'Segurança digital protege seus acessos: use senhas fortes e diferentes, ative a verificação em duas etapas, nunca compartilhe senhas, códigos ou "frases secretas" (chaves privadas), desconfie de links e mensagens urgentes. Em ativos digitais, perder a chave pode significar perder o acesso para sempre; e transações em blockchain normalmente não podem ser desfeitas.',
    analogy: 'A chave privada é como a chave do seu cofre: quem tem a chave abre o cofre, e não há chaveiro para te ajudar se você a perder.',
    illustration: ['🔑 senha forte', '📱 2 etapas', '🚫 não compartilhe', '🎣 cuidado com golpes'],
    situation: 'Você recebe mensagem: "Seu prêmio expira em 10 min, envie sua frase secreta". O que fazer? (Ignorar e denunciar.)',
    question: { q: 'Alguém pede sua senha ou frase secreta "para liberar um prêmio". Você deve…', options: ['Enviar rapidamente', 'Nunca compartilhar e desconfiar', 'Enviar só metade', 'Postar nas redes'], answer: 1, explanation: 'Ninguém legítimo pede senhas ou frases secretas. É golpe.' },
  },
  {
    id: 'analise-informacoes',
    title: 'Análise de informações',
    icon: '🔎',
    explanation:
      'Boas decisões começam com boas informações. Verifique a fonte, compare várias opiniões, leia os documentos oficiais do investimento, desconfie de promessas exageradas e de "dicas quentes" em redes sociais. Separe fatos (números, regras) de opiniões. Uma notícia pode afetar setores de forma diferente.',
    analogy: 'É como ser detetive: junte pistas de várias fontes antes de chegar a uma conclusão.',
    illustration: ['📰 fonte confiável?', '⚖️ comparar', '📄 ler documentos', '🤔 fato ou opinião?'],
    situation: 'No app Notícias, identifique quais setores cada acontecimento pode afetar positiva ou negativamente.',
    question: { q: 'Uma "dica quente" de investimento em rede social deve ser…', options: ['Seguida imediatamente', 'Verificada em fontes confiáveis antes de qualquer decisão', 'Compartilhada com todos', 'Ignorada sempre, mesmo se for oficial'], answer: 1, explanation: 'Verifique sempre fonte, documentos e riscos.' },
  },
  {
    id: 'tributacao',
    title: 'Tributação e obrigações aplicáveis',
    icon: '🧾',
    explanation:
      'Na vida real, muitos investimentos pagam imposto sobre o ganho (Imposto de Renda), e alguns têm isenções específicas. Investimentos no exterior podem ter regras próprias de tributação e de declaração. As regras mudam com o tempo e dependem do produto — por isso, consulte fontes oficiais (como a Receita Federal) ou profissionais habilitados. No jogo, simplificamos os impostos para fins educativos.',
    analogy: 'Impostos são como as regras do condomínio: valem para todos, mudam de tempos em tempos e é preciso conhecê-las para não levar multa.',
    illustration: ['💰 ganho', '🧾 imposto', '📋 declaração', '🏛️ fontes oficiais'],
    situation: 'Ao comparar um CDB e uma LCI no jogo, note que a LCI aparece como "isenta". Na comparação, considere a rentabilidade líquida.',
    question: { q: 'Onde buscar regras atualizadas de tributação?', options: ['Em qualquer vídeo viral', 'Em fontes oficiais e profissionais habilitados', 'Em mensagens de desconhecidos', 'Não é preciso buscar'], answer: 1, explanation: 'Regras tributárias mudam e devem ser consultadas em fontes oficiais.' },
  },
];

export const TOPIC_MAP: Record<string, Topic> = Object.fromEntries(TOPICS.map((t) => [t.id, t]));

export const MODULES: LibraryModule[] = [
  { id: 'm1', title: 'Educação financeira', icon: '💵', color: '#22c55e', topics: ['dinheiro-economia', 'orcamento', 'consumo-metas', 'inflacao-juros'] },
  { id: 'm2', title: 'Renda fixa', icon: '🏦', color: '#3b82f6', topics: ['renda-fixa', 'tesouro-cdb', 'rentabilidade-liquidez', 'riscos-renda-fixa'] },
  { id: 'm3', title: 'Bolsa e fundos', icon: '📊', color: '#a855f7', topics: ['bolsa-b3', 'acoes-dividendos', 'etfs-fiis', 'indices-diversificacao'] },
  { id: 'm4', title: 'Empreendedorismo', icon: '🏗️', color: '#f97316', topics: ['criacao-empresas', 'produtos-precos', 'custos-lucro', 'capital-social'] },
  { id: 'm5', title: 'Cotas tokenizadas e blockchain', icon: '🪙', color: '#06b6d4', topics: ['o-que-e-cota', 'tokenizacao', 'representacao-digital', 'blockchain-registros', 'acoes-cotas-tokens', 'emissor-custodia', 'direitos-riscos-tokens'] },
  { id: 'm6', title: 'Moedas e câmbio', icon: '💱', color: '#eab308', topics: ['moedas', 'cambio-conversao', 'spread-custos', 'comercio-internacional'] },
  { id: 'm7', title: 'Economia e investimentos globais', icon: '🌐', color: '#14b8a6', topics: ['economia-mundial', 'bolsas-internacionais', 'indices-estrangeiros', 'acoes-etfs-bdrs', 'titulos-fundos-imoveis', 'riscos-internacionais'] },
  { id: 'm8', title: 'Segurança e decisões', icon: '🔐', color: '#ef4444', topics: ['perfil-risco', 'diversificacao-segura', 'riscos-tipos', 'custodia-seguranca', 'analise-informacoes', 'tributacao'] },
];

export const GLOSSARY: { term: string; def: string }[] = [
  { term: 'Ação', def: 'Pequena parte do capital de uma empresa negociada em bolsa; dá participação nos resultados conforme as regras aplicáveis.' },
  { term: 'ADR', def: 'Recibo negociado nos EUA que representa ações de empresas de fora dos EUA.' },
  { term: 'Ativo', def: 'Qualquer bem ou direito com valor econômico: dinheiro, ações, imóveis, títulos.' },
  { term: 'Banco Central', def: 'Instituição que cuida da moeda do país, controla a inflação e define a taxa Selic.' },
  { term: 'RSDR', def: 'DR da República de Solara: recibo negociado na Bolsa de Solara, em IW$ (Real Solar), que representa ações de empresas estrangeiras.' },
  { term: 'Blockchain', def: 'Registro digital em blocos encadeados por hashes; alterações em blocos antigos ficam evidentes.' },
  { term: 'Câmbio', def: 'Troca de uma moeda por outra e o preço dessa troca.' },
  { term: 'Capital de giro', def: 'Dinheiro necessário para manter a empresa funcionando no dia a dia.' },
  { term: 'Capital social', def: 'Recursos que os sócios colocam na empresa.' },
  { term: 'Carência', def: 'Período em que não se pode resgatar uma aplicação.' },
  { term: 'Carteira', def: 'Conjunto de ativos e participações de um investidor; no jogo, o app Minha Carteira.' },
  { term: 'CDB', def: 'Certificado de Depósito Bancário: empréstimo que você faz a um banco.' },
  { term: 'CDI', def: 'Taxa de referência dos empréstimos entre bancos, muito próxima da Selic.' },
  { term: 'Contrato inteligente', def: 'Programa que executa regras automaticamente em uma rede digital; pode ter erros.' },
  { term: 'Cota', def: 'Parte de um conjunto: de um fundo, de uma empresa ou de uma participação.' },
  { term: 'Cota tokenizada', def: 'Cota (parte do capital de uma empresa ou de um fundo) registrada como token em uma blockchain. Muda a forma de registro, não os riscos.' },
  { term: 'Ação', def: 'Parte do capital de uma sociedade anônima (S.A.). Em companhias abertas, é negociada na bolsa.' },
  { term: 'Sociedade limitada (Ltda)', def: 'Tipo de empresa cujo capital é dividido em cotas entre os sócios, registradas no contrato social.' },
  { term: 'Cotação', def: 'Preço de um ativo ou moeda em determinado momento.' },
  { term: 'Custódia', def: 'Guarda de ativos (ou de suas chaves de acesso) por uma instituição em nome do investidor.' },
  { term: 'Diversificação', def: 'Distribuir recursos entre diferentes ativos para reduzir riscos concentrados.' },
  { term: 'Dividendos', def: 'Parte do lucro de uma empresa distribuída aos sócios.' },
  { term: 'Emissor', def: 'Quem cria e é responsável por um título, ação, cota ou token.' },
  { term: 'ETF', def: 'Fundo negociado em bolsa que replica um índice.' },
  { term: 'FGC', def: 'Fundo Garantidor de Créditos: garante certos investimentos bancários até um limite, na vida real.' },
  { term: 'FII', def: 'Fundo de investimento imobiliário; investe em imóveis e distribui rendimentos.' },
  { term: 'Hash', def: '"Impressão digital" de um conjunto de dados; muda completamente se os dados mudarem.' },
  { term: 'Índice', def: 'Indicador que mede o desempenho médio de um grupo de ativos (ex.: Ibovespa, S&P 500).' },
  { term: 'Inflação', def: 'Aumento generalizado dos preços, que reduz o poder de compra.' },
  { term: 'IPCA', def: 'Índice oficial de inflação do Brasil.' },
  { term: 'Juros compostos', def: 'Juros calculados sobre o valor inicial mais os juros acumulados.' },
  { term: 'Juros simples', def: 'Juros calculados só sobre o valor inicial.' },
  { term: 'LCI / LCA', def: 'Letras de crédito imobiliário/agrícola emitidas por bancos; na regra real, costumam ser isentas de IR para pessoa física.' },
  { term: 'Liquidez', def: 'Facilidade de transformar um ativo em dinheiro sem perder valor.' },
  { term: 'Lucro', def: 'Receitas menos custos e despesas.' },
  { term: 'Oferta e demanda', def: 'Relação entre quanto há para vender e quanto se quer comprar; forma os preços.' },
  { term: 'Orçamento', def: 'Plano que organiza receitas e despesas.' },
  { term: 'Prefixado', def: 'Título com taxa definida no momento da aplicação.' },
  { term: 'Pós-fixado', def: 'Título cujo rendimento acompanha um indexador (Selic, CDI).' },
  { term: 'Registro', def: 'Informação armazenada em um sistema; pode ser centralizado ou distribuído (blockchain).' },
  { term: 'Renda fixa', def: 'Investimento com regras de remuneração definidas na aplicação.' },
  { term: 'Renda variável', def: 'Investimento cujo retorno não é conhecido previamente (ações, ETFs).' },
  { term: 'Rentabilidade', def: 'Quanto um investimento rendeu em determinado período.' },
  { term: 'Risco', def: 'Possibilidade de perdas ou de resultados diferentes dos esperados.' },
  { term: 'Selic', def: 'Taxa básica de juros da economia brasileira, definida pelo Banco Central.' },
  { term: 'Spread', def: 'Diferença entre preço de compra e de venda; custo para quem negocia.' },
  { term: 'Token', def: 'Unidade digital que pode representar diferentes coisas, conforme o sistema em que existe.' },
  { term: 'Tokenização', def: 'Processo de criar uma representação digital (token) de um ativo ou direito.' },
  { term: 'Tesouro Direto', def: 'Programa para pessoas comprarem títulos públicos federais pela internet.' },
  { term: 'Vencimento', def: 'Data em que um título termina e o dinheiro é devolvido.' },
];
