import { localize } from '../utils';
import type { Currency, Market, NewsEffect, NewsItem } from '../types';

export type NewsTemplate = Omit<NewsItem, 'id' | 'day'> & { key: string };

/**
 * Acontecimentos fictícios que alteram a simulação (seção 4.7).
 * Formato compacto de efeito:
 *   s:Setor±x  → choque no preço do setor   | m:MERCADO±x → choque no mercado
 *   fx:MOEDA±x → variação cambial           | selic±pp, inf±pp, dem±x (demanda das empresas)
 *   cota:*±x   → todas as cotas tokenizadas | cota:id±x  → empresa específica do Mercado de Cotas
 * O jogo sorteia notícias ainda não usadas na partida para evitar repetições.
 */
type Row = [title: string, body: string, effect: string, lesson?: string];

const ROWS: Row[] = [
  // ----------------------- Juros e Banco Central -----------------------
  ['Banco Central do jogo sobe a Selic em 0,5 p.p.', 'Para conter a inflação, a taxa básica sobe. Títulos pós-fixados passam a render mais; varejo e imóveis podem sofrer.', 'selic+0.5;s:Varejo-0.04;s:Financeiro+0.02;s:Imobiliário-0.03;dem-0.05', 'inflacao-juros'],
  ['Banco Central do jogo corta a Selic em 0,5 p.p.', 'Com a inflação mais controlada, os juros caem. Crédito fica mais barato e o consumo tende a crescer.', 'selic-0.5;s:Varejo+0.04;s:Imobiliário+0.04;s:Tecnologia+0.03;dem+0.05', 'inflacao-juros'],
  ['Selic sobe 1 ponto em decisão surpresa', 'O mercado esperava estabilidade. A alta forte de juros derruba ações e valoriza títulos pós-fixados.', 'selic+1;m:BR-0.04;s:Imobiliário-0.04;dem-0.08', 'riscos-renda-fixa'],
  ['Banco Central mantém a Selic estável', 'A decisão já era esperada. Sem surpresas, os mercados reagem pouco.', 'm:BR+0.005', 'inflacao-juros'],
  ['Ata do Banco Central sinaliza cortes futuros', 'O documento indica que os juros podem cair nos próximos meses. Ações de crescimento sobem.', 'selic-0.25;s:Tecnologia+0.03;s:Varejo+0.03', 'analise-informacoes'],
  ['Banco Central alerta para inflação persistente', 'O comunicado indica juros altos por mais tempo. Prefixados longos perdem valor de mercado.', 'selic+0.25;m:BR-0.02;s:Imobiliário-0.02', 'riscos-renda-fixa'],
  ['Juros dos títulos prefixados disparam', 'Investidores pedem taxas maiores para emprestar ao governo do jogo. Quem vende prefixado antes do vencimento pode ter perda.', 'selic+0.3;m:BR-0.02', 'riscos-renda-fixa'],
  ['Governo do jogo anuncia corte de gastos', 'O mercado vê as contas públicas mais equilibradas. O Real Solario se valoriza e os juros futuros caem.', 'fx:USD-0.03;m:BR+0.03;selic-0.2', 'economia-mundial'],
  ['Dúvidas sobre as contas públicas assustam investidores', 'Gastos acima do previsto aumentam a desconfiança. Dólar Siliciano sobe e bolsa cai.', 'fx:USD+0.04;m:BR-0.04;selic+0.2', 'economia-mundial'],
  ['Poupança perde para a inflação no ano', 'Com juros baixos e preços subindo, a poupança fictícia rendeu menos que a inflação: perda de poder de compra.', 'inf+0.2', 'inflacao-juros'],
  // ----------------------- Inflação e consumo -----------------------
  ['Inflação acima do esperado', 'Os preços subiram mais que o previsto. O poder de compra cai e o mercado espera juros mais altos.', 'inf+0.8;s:Varejo-0.04;s:Consumo-0.02;dem-0.06', 'inflacao-juros'],
  ['Inflação desacelera pelo terceiro mês', 'Alimentos e combustíveis ficaram mais baratos. As famílias respiram e o comércio vende mais.', 'inf-0.5;s:Varejo+0.03;dem+0.05', 'inflacao-juros'],
  ['Preço dos alimentos sobe com seca', 'A falta de chuva reduz colheitas fictícias. Mercado e restaurantes ficam mais caros.', 'inf+0.5;s:Agronegócio-0.03;dem-0.04', 'consumo-metas'],
  ['Conta de luz fica mais barata', 'Reservatórios cheios reduzem o custo de energia. Empresas economizam e a inflação cede.', 'inf-0.3;s:Energia-0.02;dem+0.03', 'orcamento'],
  ['Combustível sobe 8% nos postos do jogo', 'O frete fica mais caro e o aumento se espalha pelos preços de vários produtos.', 'inf+0.4;s:Varejo-0.02;s:Automotivo-0.03;dem-0.03', 'inflacao-juros'],
  ['Confiança do consumidor atinge recorde', 'As famílias estão otimistas com emprego e renda. Lojas esperam vendas fortes.', 'dem+0.1;s:Varejo+0.04;s:Consumo+0.03', 'dinheiro-economia'],
  ['Desemprego sobe no trimestre', 'Com menos renda, as pessoas cortam gastos supérfluos. Varejo e shoppings sentem.', 'dem-0.1;s:Varejo-0.04;s:Imobiliário-0.02', 'dinheiro-economia'],
  ['Endividamento das famílias preocupa', 'Muitas famílias comprometem grande parte da renda com dívidas. Bancos ficam mais cautelosos.', 'dem-0.05;s:Financeiro-0.02;s:Varejo-0.03', 'orcamento'],
  ['Black Friday do jogo bate recorde de vendas', 'Promoções levam multidões às lojas. Cuidado: desconto só é vantagem se a compra é necessária!', 'dem+0.12;s:Varejo+0.05', 'consumo-metas'],
  ['Consumo cresce no fim de ano', 'As famílias compram mais nas festas. Lojas, restaurantes e shoppings vendem mais.', 'dem+0.12;s:Varejo+0.05;s:Consumo+0.04;s:Imobiliário+0.02', 'custos-lucro'],
  ['Salário mínimo fictício tem reajuste acima da inflação', 'Mais renda para milhões de pessoas aquece o consumo — e aumenta custos para algumas empresas.', 'dem+0.06;s:Varejo+0.03;inf+0.2', 'dinheiro-economia'],
  ['Pesquisa: metade dos jovens não tem reserva de emergência', 'Especialistas fictícios lembram: a reserva evita dívidas caras em imprevistos.', 'dem-0.01', 'consumo-metas'],
  ['Cartão de crédito: juros do rotativo seguem altíssimos', 'Atrasar a fatura pode multiplicar a dívida rapidamente — é o efeito dos juros compostos contra você.', 'dem-0.02;s:Financeiro+0.01', 'inflacao-juros'],
  ['Feira de produtores locais derruba preço das frutas', 'A concorrência e a oferta grande fazem os preços caírem no bairro.', 'inf-0.1;dem+0.02', 'dinheiro-economia'],
  // ----------------------- Câmbio -----------------------
  ['Dólar Siliciano dispara após crise política fictícia', 'Investidores buscam segurança e o dólar siliciano sobe. Importados encarecem; exportadores ganham mais em reais solarios.', 'fx:USD+0.07;fx:EUR+0.05;fx:GBP+0.05;s:Agronegócio+0.05;s:Mineração+0.05;s:Varejo-0.03;m:BR-0.03', 'comercio-internacional'],
  ['Real Solario se valoriza com entrada de investidores estrangeiros', 'O dólar siliciano cai frente ao real solario. Importados e viagens ficam mais baratos; investimentos em dólar siliciano valem menos em reais solarios.', 'fx:USD-0.05;fx:EUR-0.04;fx:GBP-0.04;fx:JPY-0.03;m:BR+0.03;s:Agronegócio-0.03', 'cambio-conversao'],
  ['Euro Valoriano atinge maior valor do ano', 'A economia valorense fictícia surpreende e a moeda se fortalece.', 'fx:EUR+0.04;m:EUROPA+0.02', 'moedas'],
  ['Libra Boreal cai após eleição apertada no Reino de Aurora fictício', 'A incerteza política derruba a libra boreal e as ações de Fiordelux.', 'fx:GBP-0.05;m:EUROPA-0.02', 'riscos-internacionais'],
  ['Iene Zefírio se fortalece como moeda de proteção', 'Em momentos de medo, investidores fictícios compram iene zefírio.', 'fx:JPY+0.04;m:ASIA-0.02', 'moedas'],
  ['Turistas solarenses gastam recorde no exterior', 'Com o real forte, mais pessoas viajam. A procura por moeda estrangeira aumenta nas casas de câmbio.', 'fx:USD+0.01;fx:EUR+0.01', 'spread-custos'],
  ['Casas de câmbio aumentam o spread', 'Com a volatilidade, a diferença entre compra e venda de moedas cresce. Trocar dinheiro fica mais caro.', 'fx:USD+0.01', 'spread-custos'],
  ['Exportações batem recorde e entram mais dólares silicianos', 'A balança comercial positiva traz dólares silicianos para o país e o Real Solario se valoriza.', 'fx:USD-0.03;s:Agronegócio+0.03;s:Mineração+0.02', 'comercio-internacional'],
  ['Importados ficam mais caros nas lojas', 'Com o dólar siliciano alto, eletrônicos e peças importadas sobem de preço.', 'fx:USD+0.03;inf+0.3;s:Varejo-0.03', 'comercio-internacional'],
  ['Moeda de país vizinho fictício desaba', 'Investidores ficam receosos com mercados emergentes. O real também perde valor.', 'fx:USD+0.03;m:BR-0.02', 'riscos-internacionais'],
  // ----------------------- Tecnologia -----------------------
  ['Avanço em inteligência artificial anima empresas de tecnologia', 'Empresas fictícias de tecnologia anunciam novos produtos. O índice de tecnologia de Techvânia sobe forte.', 's:Tecnologia+0.08;m:EUA+0.02', 'indices-estrangeiros'],
  ['CloudMax anuncia lucro recorde', 'A empresa fictícia de nuvem superou as previsões. Ação e RSDR sobem.', 's:Tecnologia+0.04;m:EUA+0.01', 'acoes-etfs-bdrs'],
  ['TechNova perde grande contrato', 'A empresa fictícia solarense perdeu seu principal cliente. Ações recuam forte.', 's:Tecnologia-0.06', 'riscos-tipos'],
  ['Ataque hacker atinge rede de lojas fictícia', 'Dados de clientes foram expostos. Empresas correm para reforçar a segurança digital.', 's:Tecnologia-0.03;s:Varejo-0.02', 'custodia-seguranca'],
  ['Falha de segurança atinge plataforma de tokens fictícia', 'Uma plataforma digital sofreu ataque hacker. Investidores desconfiam de ativos digitais e as cotas tokenizadas caem.', 's:Tecnologia-0.05;cota:*-0.08', 'riscos-tipos'],
  ['Erro em contrato inteligente congela tokens de projeto fictício', 'Um bug no código impediu transferências por dias. Lembrete: contratos inteligentes também podem falhar.', 'cota:*-0.05;s:Tecnologia-0.02', 'emissor-custodia'],
  ['Falta de chips atrasa produção de eletrônicos', 'Fábricas zefírias fictícias não dão conta da demanda. Preços sobem e montadoras sofrem.', 's:Tecnologia-0.03;s:Automotivo-0.04;m:ASIA-0.02;inf+0.2', 'economia-mundial'],
  ['Lótus Robotics fecha parceria com montadoras valorenses', 'A fabricante zefíria fictícia de robôs vai automatizar fábricas em Valorum.', 's:Tecnologia+0.03;m:ASIA+0.02', 'economia-mundial'],
  ['Regulação de apps de entrega é aprovada', 'Novas regras aumentam custos de plataformas digitais fictícias.', 's:Tecnologia-0.02;cota:ecobike-0.06', 'analise-informacoes'],
  ['Startups de games recebem investimento recorde', 'Fundos fictícios apostam em jogos independentes.', 's:Tecnologia+0.02;cota:pixelgames+0.1', 'o-que-e-cota'],
  ['Pixel Games Studio adia lançamento principal', 'O jogo mais esperado do estúdio fictício só sai no ano que vem. Cotas recuam.', 'cota:pixelgames-0.12', 'riscos-tipos'],
  ['Mundo Tech lança app para pequenos comércios', 'O aplicativo da startup fictícia teve 10 mil downloads na primeira semana.', 'cota:mundotech+0.08', 'o-que-e-cota'],
  ['Golpe de "token garantido" faz vítimas na cidade', 'Golpistas prometiam 50% ao mês. Autoridades do jogo lembram: promessa de lucro garantido é sinal de alerta.', 'cota:*-0.03', 'direitos-riscos-tokens'],
  ['Bolsa fictícia lança plataforma de registro digital de cotas', 'O novo sistema facilita registrar transferências, mas não muda os riscos das empresas.', 'cota:*+0.03', 'tokenizacao'],
  ['Pane em sistema de pagamentos deixa lojas sem vender', 'Por algumas horas, cartões e transferências pararam. Risco operacional em ação.', 'dem-0.03;s:Financeiro-0.02', 'riscos-tipos'],
  ['Empresa fictícia perde chaves de acesso de sua carteira digital', 'Sem as chaves, os ativos ficaram inacessíveis. Custódia e segurança importam!', 'cota:*-0.04', 'custodia-seguranca'],
  // ----------------------- Energia, agro, mineração -----------------------
  ['Safra recorde no campo', 'A produção agrícola fictícia bate recorde e as exportações crescem.', 's:Agronegócio+0.06;fx:USD-0.02', 'comercio-internacional'],
  ['Geada atinge plantações do sul', 'Perdas na colheita reduzem a oferta de alimentos e elevam preços.', 's:Agronegócio-0.05;inf+0.3', 'comercio-internacional'],
  ['Nova lei de energia limpa aprovada', 'Incentivos fictícios para energia renovável animam o setor em Solara e em Valorum.', 's:Energia+0.06;m:EUROPA+0.01', 'economia-mundial'],
  ['Petróleo dispara no mercado internacional', 'Tensões em países produtores fictícios elevam o preço. Combustíveis sobem.', 's:Energia+0.04;s:Automotivo-0.03;inf+0.4', 'economia-mundial'],
  ['Petróleo cai com aumento da produção', 'Mais oferta derruba o preço. Transportes ficam mais baratos.', 's:Energia-0.03;inf-0.2;dem+0.02', 'economia-mundial'],
  ['Minério de ferro sobe com obras em Zefíria', 'A demanda fictícia esteparia por aço aumenta e a mineradora solarense se valoriza.', 's:Mineração+0.06;m:ASIA+0.02', 'comercio-internacional'],
  ['Economia zefíria desacelera', 'A demanda por minério e produtos industriais cai. Mineradoras e bolsas zefírias recuam.', 's:Mineração-0.07;s:Automotivo-0.03;m:ASIA-0.04;fx:JPY-0.02', 'economia-mundial'],
  ['Acidente ambiental em mina fictícia', 'A Mineração Serra Azul terá de pagar multas e reparar danos. Ações despencam.', 's:Mineração-0.09', 'riscos-tipos'],
  ['Energia Solar Solara inaugura maior usina do país', 'A capacidade da empresa fictícia cresce 30%.', 's:Energia+0.05', 'acoes-dividendos'],
  ['GreenWind sofre com ventos fracos no trimestre', 'Os parques eólicos fictícios geraram menos energia que o previsto.', 's:Energia-0.03;m:EUROPA-0.01', 'riscos-tipos'],
  ['Estepária fictícia compra mais soja solarense', 'O acordo comercial impulsiona o agronegócio e traz dólares silicianos ao país.', 's:Agronegócio+0.05;fx:USD-0.02', 'comercio-internacional'],
  ['Barreira comercial contra carne solarense', 'Um país importador fictício suspende compras. Exportadoras recuam.', 's:Agronegócio-0.05;fx:USD+0.02', 'comercio-internacional'],
  ['Chuvas fortes alagam rodovias', 'Entregas atrasam e o custo do frete sobe por algumas semanas.', 'dem-0.03;inf+0.1;s:Varejo-0.02', 'custos-lucro'],
  // ----------------------- Varejo, saúde, imobiliário, financeiro -----------------------
  ['Varejo Popular anuncia fechamento de 30 lojas', 'A rede fictícia vai reduzir custos após prejuízos seguidos.', 's:Varejo-0.07', 'custos-lucro'],
  ['Varejo Popular surpreende com lucro', 'Cortes de custos e vendas online melhoraram o resultado da empresa fictícia.', 's:Varejo+0.06', 'custos-lucro'],
  ['Saúde Viva compra rede de laboratórios', 'A aquisição amplia a presença da empresa fictícia em 5 estados.', 's:Saúde+0.04', 'acoes-dividendos'],
  ['Novo remédio aprovado anima o setor de saúde', 'O lançamento fictício deve ampliar receitas das clínicas e laboratórios.', 's:Saúde+0.03', 'bolsa-b3'],
  ['Vacância de galpões logísticos cai a mínima histórica', 'Com o comércio online crescendo, os galpões do FII fictício estão todos alugados.', 's:Imobiliário+0.04', 'etfs-fiis'],
  ['Shoppings registram queda no movimento', 'Mais compras online e menos visitas reduzem receitas de aluguel dos FIIs de shopping.', 's:Imobiliário-0.04', 'etfs-fiis'],
  ['Banco Horizonte anuncia dividendos extraordinários', 'O banco fictício lucrou mais que o previsto e vai distribuir parte aos acionistas.', 's:Financeiro+0.04', 'acoes-dividendos'],
  ['Inadimplência sobe e preocupa bancos', 'Mais clientes atrasando pagamentos reduzem o lucro esperado dos bancos.', 's:Financeiro-0.05', 'riscos-renda-fixa'],
  ['Pequeno banco fictício quebra; garantia cobre clientes', 'Quem tinha CDB até o limite da garantia fictícia receberá o dinheiro. Taxas altas demais eram um sinal de risco.', 's:Financeiro-0.02', 'riscos-renda-fixa'],
  ['Programa habitacional fictício amplia financiamentos', 'Mais famílias poderão comprar a casa própria. Construtoras e LCIs ganham força.', 's:Imobiliário+0.04;dem+0.02', 'tesouro-cdb'],
  ['Aluguéis sobem acima da inflação', 'Bom para FIIs; pesado para o orçamento de quem paga aluguel.', 's:Imobiliário+0.02;dem-0.02', 'orcamento'],
  ['Restaurantes sofrem com alta de ingredientes', 'Custos sobem mais rápido que os preços do cardápio e as margens caem.', 'dem-0.03;cota:paodemel-0.04', 'produtos-precos'],
  ['Padaria Pão de Mel ganha prêmio regional', 'O reconhecimento atrai novos clientes para a empresa fictícia.', 'cota:paodemel+0.06', 'o-que-e-cota'],
  ['EcoBike fecha contrato com a prefeitura', 'As entregas sustentáveis vão atender órgãos públicos da cidade fictícia.', 'cota:ecobike+0.1', 'o-que-e-cota'],
  ['EcoBike registra prejuízo e precisa de capital', 'A empresa fictícia cresceu rápido demais e o caixa apertou: risco do emissor.', 'cota:ecobike-0.1', 'riscos-tipos'],
  ['Startups locais atraem investidores', 'Pequenas empresas do Distrito Empresarial ganham destaque. As cotas tokenizadas do jogo valorizam.', 'cota:*+0.07;dem+0.05', 'o-que-e-cota'],
  ['Feira de empreendedorismo lota o Distrito Empresarial', 'Milhares de visitantes conhecem negócios locais. Bom momento para quem tem produto e estoque!', 'dem+0.08;cota:*+0.03', 'criacao-empresas'],
  ['Novo concorrente abre ao lado das lojas do Distrito', 'Mais concorrência pressiona preços. Diferenciação e bom atendimento contam.', 'dem-0.06', 'produtos-precos'],
  ['Aluguel comercial sobe no Shopping Invest', 'Lojistas do shopping vão pagar mais caro. Margens mais apertadas.', 'dem-0.02', 'custos-lucro'],
  ['Influenciadora elogia lojas locais nas redes', 'Publicações viralizam e levam clientes ao Distrito Empresarial.', 'dem+0.07', 'criacao-empresas'],
  // ----------------------- Techvânia -----------------------
  ['Juros sobem nos EUA', 'O banco central techvaniano fictício sobe juros. O dólar siliciano se fortalece e ações de crescimento caem.', 'fx:USD+0.04;m:EUA-0.03;m:BR-0.02;s:Tecnologia-0.04', 'economia-mundial'],
  ['Juros caem nos EUA', 'O banco central techvaniano fictício corta juros. Dinheiro flui para mercados emergentes.', 'fx:USD-0.03;m:EUA+0.03;m:BR+0.03', 'economia-mundial'],
  ['Emprego forte em Techvânia surpreende', 'A economia techvaniana fictícia criou mais vagas que o previsto. Bom para empresas, mas pode significar juros altos por mais tempo.', 'm:EUA+0.01;fx:USD+0.01', 'economia-mundial'],
  ['Índice 500 (Techvânia) bate recorde', 'O índice fictício inspirado no Índice 500 de Techvânia atinge sua máxima histórica.', 'm:EUA+0.03', 'indices-estrangeiros'],
  ['Índice 30 Industriais recua com resultados fracos', 'Empresas tradicionais techvanianas fictícias decepcionam.', 'm:EUA-0.02', 'indices-estrangeiros'],
  ['Burger Planet expande para 10 novos países', 'A multinacional fictícia de lanchonetes acelera o crescimento.', 's:Consumo+0.04;m:EUA+0.01', 'economia-mundial'],
  ['Volta Motors faz recall de 200 mil carros', 'O problema na bateria custará caro à montadora fictícia techvaniana.', 's:Automotivo-0.07', 'riscos-tipos'],
  ['Volta Motors bate meta de entregas', 'A montadora fictícia de elétricos superou as expectativas.', 's:Automotivo+0.06', 'acoes-etfs-bdrs'],
  ['Tesouro techvaniano fictício paga juros mais altos', 'Títulos em dólar siliciano ficam mais atrativos, atraindo dinheiro do mundo todo.', 'fx:USD+0.02;m:BR-0.01', 'titulos-fundos-imoveis'],
  ['Eleição em Techvânia aumenta a volatilidade', 'Incertezas sobre políticas econômicas deixam os mercados nervosos.', 'm:EUA-0.02;fx:USD+0.01', 'riscos-internacionais'],
  // ----------------------- Valorum -----------------------
  ['Valorum entra em recessão leve', 'O PIB valorense fictício cai por dois trimestres. Ações valorenses recuam e o euro valoriano perde força.', 'm:EUROPA-0.05;fx:EUR-0.03;fx:GBP-0.02', 'economia-mundial'],
  ['Banco Central Europeu fictício corta juros', 'Juros menores animam as bolsas valorenses.', 'm:EUROPA+0.03;fx:EUR-0.02', 'economia-mundial'],
  ['Maison Lumière tem vendas recordes em Zefíria', 'A grife fictícia valorense cresce com consumidores zefírios.', 's:Consumo+0.04;m:EUROPA+0.01', 'economia-mundial'],
  ['Crise energética no inverno valorense', 'O gás fica caro e indústrias reduzem produção.', 'm:EUROPA-0.03;s:Energia+0.03;inf+0.2', 'economia-mundial'],
  ['Fiorde Bank passa em teste de estresse', 'O banco fictício londrino mostrou que aguentaria uma crise severa.', 's:Financeiro+0.02;m:EUROPA+0.01', 'bolsas-internacionais'],
  ['Acordo comercial Valorum–América do Sul é assinado', 'Tarifas menores devem ampliar exportações e importações entre os blocos fictícios.', 'm:EUROPA+0.02;m:BR+0.02;s:Agronegócio+0.04', 'comercio-internacional'],
  ['Greve geral paralisa transportes em Valorum fictícia', 'Fábricas e lojas são afetadas por uma semana.', 'm:EUROPA-0.02', 'riscos-internacionais'],
  // ----------------------- Zefíria -----------------------
  ['Bolsa de Neo Zéfiro sobe com exportações fortes', 'O iene zefírio mais fraco ajudou exportadoras japonesas fictícias.', 'm:ASIA+0.03;fx:JPY-0.02', 'bolsas-internacionais'],
  ['Zéfiro Motors lança carro híbrido popular', 'A montadora fictícia zefíria espera vender 1 milhão de unidades.', 's:Automotivo+0.05;m:ASIA+0.01', 'economia-mundial'],
  ['Terremoto fictício interrompe fábricas no Zefíria', 'Linhas de produção param por alguns dias; cadeias globais sentem.', 'm:ASIA-0.04;s:Tecnologia-0.02;s:Automotivo-0.03', 'riscos-internacionais'],
  ['Banco do Zefíria fictício muda política de juros', 'Pela primeira vez em anos, juros sobem no Zefíria. O iene zefírio se fortalece.', 'fx:JPY+0.05;m:ASIA-0.02', 'moedas'],
  ['Zefíria investe pesado em infraestrutura', 'Obras gigantes aumentam a demanda por minério e aço.', 'm:ASIA+0.03;s:Mineração+0.05', 'economia-mundial'],
  ['Tensões comerciais entre Techvânia e Zefíria fictícios', 'Novas tarifas preocupam empresas que dependem do comércio global.', 'm:ASIA-0.03;m:EUA-0.02;s:Tecnologia-0.03', 'comercio-internacional'],
  ['Trégua comercial anima mercados globais', 'EUA e Zefíria fictícios suspendem tarifas. Bolsas sobem no mundo todo.', 'm:ASIA+0.03;m:EUA+0.02;m:BR+0.02', 'comercio-internacional'],
  // ----------------------- Globais / mercado -----------------------
  ['Pandemia fictícia leve fecha comércio por duas semanas', 'O consumo despenca temporariamente; empresas com reserva atravessam melhor.', 'dem-0.15;m:BR-0.05;m:EUA-0.04;s:Saúde+0.04', 'consumo-metas'],
  ['Mercados globais têm dia de pânico', 'Uma onda de vendas derruba bolsas no mundo inteiro. Diversificação reduz, mas não elimina, o impacto.', 'm:BR-0.05;m:EUA-0.04;m:EUROPA-0.04;m:ASIA-0.04;fx:USD+0.03', 'indices-diversificacao'],
  ['Bolsas globais se recuperam após semana difícil', 'Investidores voltam às compras e os índices sobem.', 'm:BR+0.04;m:EUA+0.03;m:EUROPA+0.03;m:ASIA+0.03', 'indices-diversificacao'],
  ['Ouro atinge recorde como proteção', 'Em tempos incertos, investidores fictícios buscam ativos considerados reservas de valor.', 'm:EUA-0.01;fx:USD+0.01', 'diversificacao-segura'],
  ['FMI fictício revisa para cima o crescimento mundial', 'A economia global deve crescer mais do que o previsto.', 'm:BR+0.02;m:EUA+0.02;m:EUROPA+0.02;m:ASIA+0.02', 'economia-mundial'],
  ['FMI fictício alerta para desaceleração global', 'O crescimento mundial deve ser menor no próximo ano.', 'm:BR-0.02;m:EUA-0.02;m:EUROPA-0.02;m:ASIA-0.02', 'economia-mundial'],
  ['República de Solara recebe nota melhor de agência de risco', 'O país é considerado melhor pagador. Juros caem e investidores estrangeiros chegam.', 'm:BR+0.04;fx:USD-0.03;selic-0.2', 'riscos-internacionais'],
  ['Agência de risco rebaixa nota da República de Solara', 'O país passa a ser visto como mais arriscado. Dólar Siliciano sobe e bolsa cai.', 'm:BR-0.04;fx:USD+0.04;selic+0.2', 'riscos-internacionais'],
  ['Índice Invest Solara passa por rebalanceamento', 'Algumas empresas entram e outras saem da carteira do índice fictício. ETFs ajustam suas posições.', 'm:BR+0.005', 'etfs-fiis'],
  ['Empresa estrangeira fictícia lança RSDRs em Solara', 'Mais opções para investidores acessarem empresas de fora pela bolsa local.', 'm:BR+0.01', 'acoes-etfs-bdrs'],
  ['ETFs internacionais atraem recorde de investidores solarenses', 'Muitos buscam diversificar em outras moedas e países — lembrando que câmbio também é risco.', 'm:EUA+0.01;fx:USD+0.01', 'diversificacao-segura'],
  ['Rumor falso derruba ação e depois é desmentido', 'Uma postagem sem fonte fez a TechNova cair 5% antes do desmentido oficial. Verifique sempre a fonte!', 's:Tecnologia-0.02', 'analise-informacoes'],
  ['Empresa é multada por divulgar informação enganosa', 'A comissão de valores fictícia pune propaganda que prometia retorno garantido.', 'cota:*-0.02', 'direitos-riscos-tokens'],
  ['Nova regra exige mais transparência de emissores de tokens', 'Empresas fictícias terão de explicar direitos, riscos e custódia dos tokens que emitem.', 'cota:*+0.04', 'emissor-custodia'],
  ['Custodiante digital fictício passa por auditoria', 'A auditoria confirma que os ativos dos clientes estão guardados corretamente.', 'cota:*+0.02', 'emissor-custodia'],
  ['Rede blockchain fictícia fica congestionada', 'Transferências demoram horas e as taxas sobem. Risco tecnológico e de liquidez.', 'cota:*-0.03', 'blockchain-registros'],
  ['Dia de baixa liquidez no Mercado de Cotas', 'Poucos compradores aparecem; quem precisou vender aceitou preços menores.', 'cota:*-0.04', 'rentabilidade-liquidez'],
  ['Estudo mostra que diversificar reduziu perdas em crises', 'Carteiras com vários tipos de ativos caíram menos nas últimas crises fictícias.', 'm:BR+0.005', 'indices-diversificacao'],
  ['Comissão fictícia alerta: investimento sem registro é risco', 'Antes de investir, confira se a empresa e o produto são autorizados.', 'cota:*-0.01', 'direitos-riscos-tokens'],
  ['Mercado reage a dados fortes do varejo', 'As vendas no comércio cresceram 3% no mês fictício.', 's:Varejo+0.03;dem+0.04', 'dinheiro-economia'],
  ['Indústria fictícia tem pior mês do ano', 'A produção caiu e as fábricas demitiram.', 'm:BR-0.02;dem-0.04', 'dinheiro-economia'],
  ['PIB da República de Solara cresce acima do esperado', 'A economia cresceu 1,2% no trimestre. Empresas e empregos se beneficiam.', 'm:BR+0.03;dem+0.05', 'dinheiro-economia'],
  ['PIB da República de Solara encolhe no trimestre', 'A economia recuou. Empresas vendem menos e o desemprego pode subir.', 'm:BR-0.03;dem-0.06', 'dinheiro-economia'],
  ['Tesouro do jogo bate recorde de investidores', 'Cada vez mais pessoas usam títulos públicos para a reserva de emergência.', 's:Financeiro+0.01', 'tesouro-cdb'],
  ['Fundos imobiliários pagam rendimentos acima da média', 'Os aluguéis reajustados aumentaram a distribuição dos FIIs fictícios.', 's:Imobiliário+0.03', 'etfs-fiis'],
  ['Turismo internacional cresce na República de Solara', 'Mais visitantes estrangeiros trazem dólares silicianos e movimentam hotéis e restaurantes.', 'fx:USD-0.02;dem+0.04', 'comercio-internacional'],
  ['Copa do Mundo fictícia aquece vendas de TVs e lanches', 'Eventos esportivos mudam o consumo por algumas semanas.', 'dem+0.06;s:Varejo+0.03;s:Consumo+0.02', 'consumo-metas'],
  ['Onda de calor aumenta vendas de bebidas e ventiladores', 'O clima também mexe com a economia.', 'dem+0.04;s:Energia+0.02', 'dinheiro-economia'],
  ['Prefeitura fictícia reduz impostos para pequenos negócios', 'Empreendedores do Distrito Empresarial pagarão menos taxas.', 'dem+0.05;cota:*+0.03', 'criacao-empresas'],
  ['Cidade ganha nova linha de metrô', 'O acesso ao centro melhora e o comércio local se anima.', 'dem+0.05;s:Imobiliário+0.02', 'dinheiro-economia'],
  // ----------------------- Mais acontecimentos -----------------------
  ['AgroVale investe em irrigação inteligente', 'A empresa fictícia espera colheitas maiores mesmo em anos secos.', 's:Agronegócio+0.03', 'acoes-dividendos'],
  ['AgroVale enfrenta praga nas lavouras', 'Uma praga fictícia reduz a produtividade de soja e milho.', 's:Agronegócio-0.04', 'riscos-tipos'],
  ['Banco Horizonte lança conta digital gratuita', 'Mais clientes, mas a concorrência com bancos digitais fictícios aumenta.', 's:Financeiro+0.02', 'tesouro-cdb'],
  ['Bancos digitais fictícios ganham milhões de clientes', 'A competição pressiona tarifas e lucros dos bancos tradicionais.', 's:Financeiro-0.03;s:Tecnologia+0.02', 'economia-mundial'],
  ['Saúde Viva é investigada por cobranças indevidas', 'A empresa fictícia pode ter de devolver valores a clientes.', 's:Saúde-0.05', 'analise-informacoes'],
  ['Plano de saúde fictício reajusta mensalidades', 'Bom para as empresas do setor; pesa no orçamento das famílias.', 's:Saúde+0.02;dem-0.02', 'orcamento'],
  ['Energia Solar Solara corta dividendos para investir', 'A empresa fictícia vai usar o lucro para construir novas usinas.', 's:Energia-0.03', 'acoes-dividendos'],
  ['Mineração Serra Azul aumenta dividendos', 'Com o minério valorizado, a mineradora fictícia distribui mais lucro.', 's:Mineração+0.04', 'acoes-dividendos'],
  ['TechNova é escolhida para projeto do governo', 'O contrato fictício de digitalização de serviços públicos anima os investidores.', 's:Tecnologia+0.05', 'bolsa-b3'],
  ['CloudMax enfrenta processo antitruste', 'Autoridades fictícias investigam se a empresa abusou do seu tamanho.', 's:Tecnologia-0.04;m:EUA-0.01', 'riscos-tipos'],
  ['Burger Planet sofre boicote nas redes', 'Uma campanha fictícia reduz as vendas por algumas semanas.', 's:Consumo-0.04', 'riscos-tipos'],
  ['Maison Lumière abre loja na República de Solara', 'A grife valorense aposta no consumidor solarense.', 's:Consumo+0.02;m:EUROPA+0.01', 'economia-mundial'],
  ['GreenWind recebe subsídio do governo valorense', 'O apoio fictício garante novos parques eólicos.', 's:Energia+0.04;m:EUROPA+0.01', 'economia-mundial'],
  ['Fiorde Bank é multado por falhas de controle', 'Problemas operacionais custam caro ao banco fictício londrino.', 's:Financeiro-0.03;m:EUROPA-0.01', 'riscos-tipos'],
  ['Lótus Robotics perde cliente importante', 'Uma montadora fictícia cancelou a compra de robôs.', 's:Tecnologia-0.03;m:ASIA-0.01', 'riscos-tipos'],
  ['Zéfiro Motors sofre com falta de peças', 'Fornecedores atrasados obrigam a montadora fictícia a reduzir a produção.', 's:Automotivo-0.04', 'economia-mundial'],
  ['Vendas de carros elétricos dobram no mundo', 'Montadoras fictícias de elétricos e empresas de energia se beneficiam.', 's:Automotivo+0.05;s:Energia+0.02', 'economia-mundial'],
  ['Preço do frete marítimo dispara', 'Contêineres ficam caros e importar sai mais caro.', 'inf+0.3;s:Varejo-0.02;m:ASIA-0.01', 'comercio-internacional'],
  ['Canal marítimo fictício é bloqueado por navio encalhado', 'Por uma semana, o comércio entre Zefíria e Valorum fica travado.', 'm:EUROPA-0.02;m:ASIA-0.02;inf+0.2', 'comercio-internacional'],
  ['República de Solara fecha acordo para exportar aviões', 'O contrato bilionário traz dólares silicianos e anima a indústria.', 'fx:USD-0.02;m:BR+0.02', 'comercio-internacional'],
  ['Dólar Siliciano opera estável em dia sem notícias relevantes', 'Os mercados ficam calmos: nem toda variação tem um grande motivo.', 'fx:USD+0.002', 'cambio-conversao'],
  ['Investidores estrangeiros retiram dinheiro da República de Solara', 'A saída de recursos pressiona o real e a bolsa.', 'fx:USD+0.03;m:BR-0.03', 'riscos-internacionais'],
  ['Copom fictício divulga novas projeções de inflação', 'A expectativa de inflação para o ano que vem caiu.', 'inf-0.2;selic-0.1;m:BR+0.01', 'inflacao-juros'],
  ['Inflação de serviços preocupa economistas', 'Cabeleireiros, escolas e aluguéis sobem acima da média.', 'inf+0.3;dem-0.02', 'inflacao-juros'],
  ['Programa de educação financeira chega às escolas', 'Mais jovens aprendem orçamento, poupança e riscos — e evitam dívidas caras.', 'dem+0.01', 'consumo-metas'],
  ['Feirão de renegociação de dívidas ajuda famílias', 'Descontos fictícios em dívidas atrasadas aliviam o orçamento de milhões.', 'dem+0.04;s:Financeiro-0.01', 'orcamento'],
  ['Golpe do falso suporte técnico se espalha', 'Criminosos se passam por atendentes e pedem senhas. Nenhuma empresa séria pede sua senha!', 's:Financeiro-0.01', 'custodia-seguranca'],
  ['Pirâmide financeira fictícia desmorona', 'O esquema pagava "lucros" a antigos participantes com o dinheiro dos novos. Milhares perderam dinheiro.', 'cota:*-0.04', 'direitos-riscos-tokens'],
  ['Empresa de tokens fictícia some com dinheiro dos clientes', 'Sem emissor identificado nem custódia confiável, os investidores ficaram sem saída.', 'cota:*-0.06;s:Tecnologia-0.01', 'emissor-custodia'],
  ['Mundo Tech recebe prêmio de inovação', 'O reconhecimento traz novos clientes para a startup fictícia.', 'cota:mundotech+0.07', 'o-que-e-cota'],
  ['Mundo Tech enfrenta saída de sócio-fundador', 'Mudanças na liderança trazem incerteza para a startup fictícia.', 'cota:mundotech-0.06', 'riscos-tipos'],
  ['Padaria Pão de Mel abre segunda unidade', 'A expansão fictícia foi financiada com o lucro reinvestido.', 'cota:paodemel+0.05', 'custos-lucro'],
  ['Pixel Games Studio lança jogo de sucesso', 'O novo título fictício vendeu 500 mil cópias no primeiro mês.', 'cota:pixelgames+0.15', 'o-que-e-cota'],
  ['EcoBike ganha investimento de fundo sustentável', 'O aporte fictício reforça o caixa da empresa de entregas.', 'cota:ecobike+0.08', 'capital-social'],
  ['Chuva de granizo danifica lojas no centro', 'Comerciantes precisam usar reservas para reparos. Imprevistos acontecem!', 'dem-0.04', 'consumo-metas'],
  ['Festival de música lota hotéis e restaurantes', 'O evento fictício movimenta a economia local por um fim de semana.', 'dem+0.06;s:Consumo+0.02', 'dinheiro-economia'],
  ['Volta às aulas aquece vendas de material escolar', 'Papelarias e lojas de uniformes vendem mais — compare preços!', 'dem+0.04;s:Varejo+0.02', 'consumo-metas'],
  ['Índice Tecnologia (Techvânia) tem a maior queda do mês', 'Investidores realizam lucros após altas fortes em tecnologia.', 's:Tecnologia-0.05;m:EUA-0.02', 'indices-estrangeiros'],
  ['Índice Zéfiro 225 sobe pelo quinto dia seguido', 'A bolsa zefíria fictícia vive uma sequência de altas.', 'm:ASIA+0.03', 'indices-estrangeiros'],
  ['ETF Valorum 50 recebe aportes recordes', 'Investidores buscam diversificação fora de Techvânia.', 'm:EUROPA+0.02', 'etfs-fiis'],
];

const parseEffect = (code: string): NewsEffect => {
  const e: NewsEffect = {};
  for (const part of code.split(';').map((p) => p.trim()).filter(Boolean)) {
    const m = part.match(/^([a-z]+)(?::([^+-]+))?([+-][\d.]+)$/i);
    if (!m) continue;
    const [, kind, target, valStr] = m;
    const v = parseFloat(valStr);
    switch (kind) {
      case 's':
        (e.sectors ??= {})[target!] = v;
        break;
      case 'm':
        (e.markets ??= {})[target as Market] = v;
        break;
      case 'fx':
        (e.fx ??= {})[target as Currency] = v;
        break;
      case 'cota':
        (e.cotaCompanies ??= {})[target!] = v;
        break;
      case 'selic':
        e.selic = v;
        break;
      case 'inf':
        e.inflation = v;
        break;
      case 'dem':
        e.demand = v;
        break;
    }
  }
  return e;
};

const toneOf = (e: NewsEffect): NewsItem['tone'] => {
  const vals = [
    ...Object.values(e.sectors ?? {}),
    ...Object.values(e.markets ?? {}),
    ...Object.values(e.cotaCompanies ?? {}),
    e.demand ?? 0,
  ] as number[];
  const sum = vals.reduce((a, b) => a + b, 0) - (e.inflation ?? 0) * 0.05;
  if (sum > 0.01) return 'positivo';
  if (sum < -0.01) return 'negativo';
  return 'neutro';
};

const sectorsOf = (e: NewsEffect): string[] => {
  const out = new Set<string>();
  Object.keys(e.sectors ?? {}).forEach((s) => out.add(s));
  Object.keys(e.markets ?? {}).forEach((m) => out.add(`Bolsa ${m === 'BR' ? 'Solara' : m === 'EUA' ? 'EUA' : m === 'EUROPA' ? 'Valorum' : 'Zefíria'}`));
  if (e.fx) out.add('Câmbio');
  if (e.selic) out.add('Juros/Renda fixa');
  if (e.inflation) out.add('Inflação');
  if (e.demand) out.add('Empresas locais');
  if (e.cotaCompanies) out.add('Cotas tokenizadas');
  return [...out];
};

export const NEWS_POOL: NewsTemplate[] = ROWS.map(([title, body, code, lesson], i) => {
  const effect = parseEffect(code);
  return { key: `n${i}`, title, body, effect, tone: toneOf(effect), sectors: sectorsOf(effect), lesson };
});

export const NEWS_BY_KEY: Record<string, NewsTemplate> = Object.fromEntries(NEWS_POOL.map((n) => [n.key, n]));

/** Sorteia uma notícia que ainda não saiu nesta partida. */
export function drawNews(used: string[]): NewsTemplate {
  const fresh = NEWS_POOL.filter((n) => !used.includes(n.key));
  const pool = fresh.length ? fresh : NEWS_POOL;
  const t = pool[Math.floor(Math.random() * pool.length)];
  // notícias também na moeda local da cidade
  return { ...t, title: localize(t.title), body: localize(t.body) };
}
