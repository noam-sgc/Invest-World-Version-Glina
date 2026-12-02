import { localize } from '../utils';
import type { Currency, Market, NewsEffect, NewsItem } from '../types';

export type NewsTemplate = Omit<NewsItem, 'id' | 'day'> & { key: string };

/**
 * Acontecimentos que alteram a simulação (seção 4.7).
 * Formato compacto de efeito:
 *   s:Setor±x  → choque no preço do setor   | m:MERCADO±x → choque no mercado
 *   fx:MOEDA±x → variação cambial           | selic±pp, inf±pp, dem±x (demanda das empresas)
 *   cota:*±x   → todas as cotas tokenizadas | cota:id±x  → empresa específica do Mercado de Cotas
 * O jogo sorteia notícias ainda não usadas na partida para evitar repetições.
 */
type Row = [title: string, body: string, effect: string, lesson?: string];

const ROWS: Row[] = [
  // ----------------------- Juros e Banco Central -----------------------
  ['Banco Central sobe a Selic em 0,5 p.p.', 'Para conter a inflação, a taxa básica sobe. Títulos pós-fixados passam a render mais; varejo e imóveis podem sofrer.', 'selic+0.5;s:Varejo-0.04;s:Financeiro+0.02;s:Imobiliário-0.03;dem-0.05', 'inflacao-juros'],
  ['Banco Central corta a Selic em 0,5 p.p.', 'Com a inflação mais controlada, os juros caem. Crédito fica mais barato e o consumo tende a crescer.', 'selic-0.5;s:Varejo+0.04;s:Imobiliário+0.04;s:Tecnologia+0.03;dem+0.05', 'inflacao-juros'],
  ['Selic sobe 1 ponto em decisão surpresa', 'O mercado esperava estabilidade. A alta forte de juros derruba ações e valoriza títulos pós-fixados.', 'selic+1;m:BR-0.04;s:Imobiliário-0.04;dem-0.08', 'riscos-renda-fixa'],
  ['Banco Central mantém a Selic estável', 'A decisão já era esperada. Sem surpresas, os mercados reagem pouco.', 'm:BR+0.005', 'inflacao-juros'],
  ['Ata do Banco Central sinaliza cortes futuros', 'O documento indica que os juros podem cair nos próximos meses. Ações de crescimento sobem.', 'selic-0.25;s:Tecnologia+0.03;s:Varejo+0.03', 'analise-informacoes'],
  ['Banco Central alerta para inflação persistente', 'O comunicado indica juros altos por mais tempo. Prefixados longos perdem valor de mercado.', 'selic+0.25;m:BR-0.02;s:Imobiliário-0.02', 'riscos-renda-fixa'],
  ['Juros dos títulos prefixados disparam', 'Investidores pedem taxas maiores para emprestar ao governo. Quem vende prefixado antes do vencimento pode ter perda.', 'selic+0.3;m:BR-0.02', 'riscos-renda-fixa'],
  ['Governo anuncia corte de gastos', 'O mercado vê as contas públicas mais equilibradas. A moeda local se valoriza e os juros futuros caem.', 'fx:USD-0.03;m:BR+0.03;selic-0.2', 'economia-mundial'],
  ['Dúvidas sobre as contas públicas assustam investidores', 'Gastos acima do previsto aumentam a desconfiança. Dólar sobe e bolsa cai.', 'fx:USD+0.04;m:BR-0.04;selic+0.2', 'economia-mundial'],
  ['Poupança perde para a inflação no ano', 'Com juros baixos e preços subindo, a poupança rendeu menos que a inflação: perda de poder de compra.', 'inf+0.2', 'inflacao-juros'],
  // ----------------------- Inflação e consumo -----------------------
  ['Inflação acima do esperado', 'Os preços subiram mais que o previsto. O poder de compra cai e o mercado espera juros mais altos.', 'inf+0.8;s:Varejo-0.04;s:Consumo-0.02;dem-0.06', 'inflacao-juros'],
  ['Inflação desacelera pelo terceiro mês', 'Alimentos e combustíveis ficaram mais baratos. As famílias respiram e o comércio vende mais.', 'inf-0.5;s:Varejo+0.03;dem+0.05', 'inflacao-juros'],
  ['Preço dos alimentos sobe com seca', 'A falta de chuva reduz colheitas. Mercado e restaurantes ficam mais caros.', 'inf+0.5;s:Agronegócio-0.03;dem-0.04', 'consumo-metas'],
  ['Conta de luz fica mais barata', 'Reservatórios cheios reduzem o custo de energia. Empresas economizam e a inflação cede.', 'inf-0.3;s:Energia-0.02;dem+0.03', 'orcamento'],
  ['Combustível sobe 8% nos postos', 'O frete fica mais caro e o aumento se espalha pelos preços de vários produtos.', 'inf+0.4;s:Varejo-0.02;s:Automotivo-0.03;dem-0.03', 'inflacao-juros'],
  ['Confiança do consumidor atinge recorde', 'As famílias estão otimistas com emprego e renda. Lojas esperam vendas fortes.', 'dem+0.1;s:Varejo+0.04;s:Consumo+0.03', 'dinheiro-economia'],
  ['Desemprego sobe no trimestre', 'Com menos renda, as pessoas cortam gastos supérfluos. Varejo e shoppings sentem.', 'dem-0.1;s:Varejo-0.04;s:Imobiliário-0.02', 'dinheiro-economia'],
  ['Endividamento das famílias preocupa', 'Muitas famílias comprometem grande parte da renda com dívidas. Bancos ficam mais cautelosos.', 'dem-0.05;s:Financeiro-0.02;s:Varejo-0.03', 'orcamento'],
  ['Black Friday bate recorde de vendas', 'Promoções levam multidões às lojas. Cuidado: desconto só é vantagem se a compra é necessária!', 'dem+0.12;s:Varejo+0.05', 'consumo-metas'],
  ['Consumo cresce no fim de ano', 'As famílias compram mais nas festas. Lojas, restaurantes e shoppings vendem mais.', 'dem+0.12;s:Varejo+0.05;s:Consumo+0.04;s:Imobiliário+0.02', 'custos-lucro'],
  ['Salário mínimo tem reajuste acima da inflação', 'Mais renda para milhões de pessoas aquece o consumo — e aumenta custos para algumas empresas.', 'dem+0.06;s:Varejo+0.03;inf+0.2', 'dinheiro-economia'],
  ['Pesquisa: metade dos jovens não tem reserva de emergência', 'Especialistas lembram: a reserva evita dívidas caras em imprevistos.', 'dem-0.01', 'consumo-metas'],
  ['Cartão de crédito: juros do rotativo seguem altíssimos', 'Atrasar a fatura pode multiplicar a dívida rapidamente — é o efeito dos juros compostos contra você.', 'dem-0.02;s:Financeiro+0.01', 'inflacao-juros'],
  ['Feira de produtores locais derruba preço das frutas', 'A concorrência e a oferta grande fazem os preços caírem no bairro.', 'inf-0.1;dem+0.02', 'dinheiro-economia'],
  // ----------------------- Câmbio -----------------------
  ['Dólar dispara após crise política', 'Investidores buscam segurança e o dólar sobe. Importados encarecem; exportadores ganham mais em moeda local.', 'fx:USD+0.07;fx:EUR+0.05;fx:GBP+0.05;s:Agronegócio+0.05;s:Mineração+0.05;s:Varejo-0.03;m:BR-0.03', 'comercio-internacional'],
  ['Moeda local se valoriza com entrada de investidores estrangeiros', 'O dólar cai frente à moeda local. Importados e viagens ficam mais baratos; investimentos em dólar valem menos em moeda local.', 'fx:USD-0.05;fx:EUR-0.04;fx:GBP-0.04;fx:JPY-0.03;m:BR+0.03;s:Agronegócio-0.03', 'cambio-conversao'],
  ['Euro atinge maior valor do ano', 'A economia francesa surpreende e a moeda se fortalece.', 'fx:EUR+0.04;m:EUROPA+0.02', 'moedas'],
  ['Libra Esterlina cai após eleição apertada no Reino Unido', 'A incerteza política derruba a libra esterlina e as ações de Londres.', 'fx:GBP-0.05;m:EUROPA-0.02', 'riscos-internacionais'],
  ['Iene se fortalece como moeda de proteção', 'Em momentos de medo, investidores compram iene.', 'fx:JPY+0.04;m:ASIA-0.02', 'moedas'],
  ['Turistas brasileiros gastam recorde no exterior', 'Com o real forte, mais pessoas viajam. A procura por moeda estrangeira aumenta nas casas de câmbio.', 'fx:USD+0.01;fx:EUR+0.01', 'spread-custos'],
  ['Casas de câmbio aumentam o spread', 'Com a volatilidade, a diferença entre compra e venda de moedas cresce. Trocar dinheiro fica mais caro.', 'fx:USD+0.01', 'spread-custos'],
  ['Exportações batem recorde e entram mais dólares', 'A balança comercial positiva traz dólares para o país e a moeda local se valoriza.', 'fx:USD-0.03;s:Agronegócio+0.03;s:Mineração+0.02', 'comercio-internacional'],
  ['Importados ficam mais caros nas lojas', 'Com o dólar alto, eletrônicos e peças importadas sobem de preço.', 'fx:USD+0.03;inf+0.3;s:Varejo-0.03', 'comercio-internacional'],
  ['Moeda de país vizinho desaba', 'Investidores ficam receosos com mercados emergentes. O real também perde valor.', 'fx:USD+0.03;m:BR-0.02', 'riscos-internacionais'],
  // ----------------------- Tecnologia -----------------------
  ['Avanço em inteligência artificial anima empresas de tecnologia', 'Empresas de tecnologia anunciam novos produtos. O índice de tecnologia dos Estados Unidos sobe forte.', 's:Tecnologia+0.08;m:EUA+0.02', 'indices-estrangeiros'],
  ['Selvanet Cloud anuncia lucro recorde', 'A empresa de nuvem superou as previsões. Ação e RSDR sobem.', 's:Tecnologia+0.04;m:EUA+0.01', 'acoes-etfs-bdrs'],
  ['Totvsol perde grande contrato', 'A empresa brasileira perdeu seu principal cliente. Ações recuam forte.', 's:Tecnologia-0.06', 'riscos-tipos'],
  ['Ataque hacker atinge rede de lojas', 'Dados de clientes foram expostos. Empresas correm para reforçar a segurança digital.', 's:Tecnologia-0.03;s:Varejo-0.02', 'custodia-seguranca'],
  ['Falha de segurança atinge plataforma de tokens', 'Uma plataforma digital sofreu ataque hacker. Investidores desconfiam de ativos digitais e as cotas tokenizadas caem.', 's:Tecnologia-0.05;cota:*-0.08', 'riscos-tipos'],
  ['Erro em contrato inteligente congela tokens de projeto', 'Um bug no código impediu transferências por dias. Lembrete: contratos inteligentes também podem falhar.', 'cota:*-0.05;s:Tecnologia-0.02', 'emissor-custodia'],
  ['Falta de chips atrasa produção de eletrônicos', 'Fábricas japonesas não dão conta da demanda. Preços sobem e montadoras sofrem.', 's:Tecnologia-0.03;s:Automotivo-0.04;m:ASIA-0.02;inf+0.2', 'economia-mundial'],
  ['Fanuk Robotics fecha parceria com montadoras francesas', 'A fabricante japonesa de robôs vai automatizar fábricas na França.', 's:Tecnologia+0.03;m:ASIA+0.02', 'economia-mundial'],
  ['Regulação de apps de entrega é aprovada', 'Novas regras aumentam custos de plataformas digitais.', 's:Tecnologia-0.02;cota:ecobike-0.06', 'analise-informacoes'],
  ['Startups de games recebem investimento recorde', 'Fundos apostam em jogos independentes.', 's:Tecnologia+0.02;cota:pixelgames+0.1', 'o-que-e-cota'],
  ['Pixel Games Studio adia lançamento principal', 'O jogo mais esperado do estúdio só sai no ano que vem. Cotas recuam.', 'cota:pixelgames-0.12', 'riscos-tipos'],
  ['Mundo Tech lança app para pequenos comércios', 'O aplicativo da startup teve 10 mil downloads na primeira semana.', 'cota:mundotech+0.08', 'o-que-e-cota'],
  ['Golpe de "token garantido" faz vítimas na cidade', 'Golpistas prometiam 50% ao mês. As autoridades lembram: promessa de lucro garantido é sinal de alerta.', 'cota:*-0.03', 'direitos-riscos-tokens'],
  ['Bolsa lança plataforma de registro digital de cotas', 'O novo sistema facilita registrar transferências, mas não muda os riscos das empresas.', 'cota:*+0.03', 'tokenizacao'],
  ['Pane em sistema de pagamentos deixa lojas sem vender', 'Por algumas horas, cartões e transferências pararam. Risco operacional em ação.', 'dem-0.03;s:Financeiro-0.02', 'riscos-tipos'],
  ['Empresa perde chaves de acesso de sua carteira digital', 'Sem as chaves, os ativos ficaram inacessíveis. Custódia e segurança importam!', 'cota:*-0.04', 'custodia-seguranca'],
  // ----------------------- Energia, agro, mineração -----------------------
  ['Safra recorde no campo', 'A produção agrícola bate recorde e as exportações crescem.', 's:Agronegócio+0.06;fx:USD-0.02', 'comercio-internacional'],
  ['Geada atinge plantações do sul', 'Perdas na colheita reduzem a oferta de alimentos e elevam preços.', 's:Agronegócio-0.05;inf+0.3', 'comercio-internacional'],
  ['Nova lei de energia limpa aprovada', 'Incentivos para energia renovável animam o setor no Brasil e na França.', 's:Energia+0.06;m:EUROPA+0.01', 'economia-mundial'],
  ['Petróleo dispara no mercado internacional', 'Tensões em países produtores elevam o preço. Combustíveis sobem.', 's:Energia+0.04;s:Automotivo-0.03;inf+0.4', 'economia-mundial'],
  ['Petróleo cai com aumento da produção', 'Mais oferta derruba o preço. Transportes ficam mais baratos.', 's:Energia-0.03;inf-0.2;dem+0.02', 'economia-mundial'],
  ['Minério de ferro sobe com obras no Japão', 'A demanda chinesa por aço aumenta e a mineradora brasileira se valoriza.', 's:Mineração+0.06;m:ASIA+0.02', 'comercio-internacional'],
  ['Economia japonesa desacelera', 'A demanda por minério e produtos industriais cai. Mineradoras e bolsas japonesas recuam.', 's:Mineração-0.07;s:Automotivo-0.03;m:ASIA-0.04;fx:JPY-0.02', 'economia-mundial'],
  ['Acidente ambiental em mina', 'A Valeterra terá de pagar multas e reparar danos. Ações despencam.', 's:Mineração-0.09', 'riscos-tipos'],
  ['Petrosolar inaugura maior usina do país', 'A capacidade da empresa cresce 30%.', 's:Energia+0.05', 'acoes-dividendos'],
  ['GreenWind sofre com ventos fracos no trimestre', 'Os parques eólicos geraram menos energia que o previsto.', 's:Energia-0.03;m:EUROPA-0.01', 'riscos-tipos'],
  ['China compra mais soja brasileira', 'O acordo comercial impulsiona o agronegócio e traz dólares ao país.', 's:Agronegócio+0.05;fx:USD-0.02', 'comercio-internacional'],
  ['Barreira comercial contra carne brasileira', 'Um país importador suspende compras. Exportadoras recuam.', 's:Agronegócio-0.05;fx:USD+0.02', 'comercio-internacional'],
  ['Chuvas fortes alagam rodovias', 'Entregas atrasam e o custo do frete sobe por algumas semanas.', 'dem-0.03;inf+0.1;s:Varejo-0.02', 'custos-lucro'],
  // ----------------------- Varejo, saúde, imobiliário, financeiro -----------------------
  ['Magazine Lucila anuncia fechamento de 30 lojas', 'A rede vai reduzir custos após prejuízos seguidos.', 's:Varejo-0.07', 'custos-lucro'],
  ['Magazine Lucila surpreende com lucro', 'Cortes de custos e vendas online melhoraram o resultado da empresa.', 's:Varejo+0.06', 'custos-lucro'],
  ['Fleurysol compra rede de laboratórios', 'A aquisição amplia a presença da empresa em 5 estados.', 's:Saúde+0.04', 'acoes-dividendos'],
  ['Novo remédio aprovado anima o setor de saúde', 'O lançamento deve ampliar receitas das clínicas e laboratórios.', 's:Saúde+0.03', 'bolsa-b3'],
  ['Vacância de galpões logísticos cai a mínima histórica', 'Com o comércio online crescendo, os galpões do FII estão todos alugados.', 's:Imobiliário+0.04', 'etfs-fiis'],
  ['Shoppings registram queda no movimento', 'Mais compras online e menos visitas reduzem receitas de aluguel dos FIIs de shopping.', 's:Imobiliário-0.04', 'etfs-fiis'],
  ['Bradescol anuncia dividendos extraordinários', 'O banco lucrou mais que o previsto e vai distribuir parte aos acionistas.', 's:Financeiro+0.04', 'acoes-dividendos'],
  ['Inadimplência sobe e preocupa bancos', 'Mais clientes atrasando pagamentos reduzem o lucro esperado dos bancos.', 's:Financeiro-0.05', 'riscos-renda-fixa'],
  ['Pequeno banco quebra; garantia cobre clientes', 'Quem tinha CDB até o limite da garantia receberá o dinheiro. Taxas altas demais eram um sinal de risco.', 's:Financeiro-0.02', 'riscos-renda-fixa'],
  ['Programa habitacional amplia financiamentos', 'Mais famílias poderão comprar a casa própria. Construtoras e LCIs ganham força.', 's:Imobiliário+0.04;dem+0.02', 'tesouro-cdb'],
  ['Aluguéis sobem acima da inflação', 'Bom para FIIs; pesado para o orçamento de quem paga aluguel.', 's:Imobiliário+0.02;dem-0.02', 'orcamento'],
  ['Restaurantes sofrem com alta de ingredientes', 'Custos sobem mais rápido que os preços do cardápio e as margens caem.', 'dem-0.03;cota:paodemel-0.04', 'produtos-precos'],
  ['Padaria Pão de Mel ganha prêmio regional', 'O reconhecimento atrai novos clientes para a empresa.', 'cota:paodemel+0.06', 'o-que-e-cota'],
  ['EcoBike fecha contrato com a prefeitura', 'As entregas sustentáveis vão atender órgãos públicos da cidade.', 'cota:ecobike+0.1', 'o-que-e-cota'],
  ['EcoBike registra prejuízo e precisa de capital', 'A empresa cresceu rápido demais e o caixa apertou: risco do emissor.', 'cota:ecobike-0.1', 'riscos-tipos'],
  ['Startups locais atraem investidores', 'Pequenas empresas do Distrito Empresarial ganham destaque. As cotas tokenizadas valorizam.', 'cota:*+0.07;dem+0.05', 'o-que-e-cota'],
  ['Feira de empreendedorismo lota o Distrito Empresarial', 'Milhares de visitantes conhecem negócios locais. Bom momento para quem tem produto e estoque!', 'dem+0.08;cota:*+0.03', 'criacao-empresas'],
  ['Novo concorrente abre ao lado das lojas do Distrito', 'Mais concorrência pressiona preços. Diferenciação e bom atendimento contam.', 'dem-0.06', 'produtos-precos'],
  ['Aluguel comercial sobe no Shopping Invest', 'Lojistas do shopping vão pagar mais caro. Margens mais apertadas.', 'dem-0.02', 'custos-lucro'],
  ['Influenciadora elogia lojas locais nas redes', 'Publicações viralizam e levam clientes ao Distrito Empresarial.', 'dem+0.07', 'criacao-empresas'],
  // ----------------------- Estados Unidos -----------------------
  ['Juros sobem nos Estados Unidos', 'O banco central americano sobe juros. O dólar se fortalece e ações de crescimento caem.', 'fx:USD+0.04;m:EUA-0.03;m:BR-0.02;s:Tecnologia-0.04', 'economia-mundial'],
  ['Juros caem nos Estados Unidos', 'O banco central americano corta juros. Dinheiro flui para mercados emergentes.', 'fx:USD-0.03;m:EUA+0.03;m:BR+0.03', 'economia-mundial'],
  ['Emprego forte nos Estados Unidos surpreende', 'A economia americana criou mais vagas que o previsto. Bom para empresas, mas pode significar juros altos por mais tempo.', 'm:EUA+0.01;fx:USD+0.01', 'economia-mundial'],
  ['Índice 500 (Estados Unidos) bate recorde', 'O índice inspirado no Índice 500 dos Estados Unidos atinge sua máxima histórica.', 'm:EUA+0.03', 'indices-estrangeiros'],
  ['Índice 30 Industriais recua com resultados fracos', 'Empresas tradicionais americanas decepcionam.', 'm:EUA-0.02', 'indices-estrangeiros'],
  ['Big Lanche expande para 10 novos países', 'A multinacional de lanchonetes acelera o crescimento.', 's:Consumo+0.04;m:EUA+0.01', 'economia-mundial'],
  ['Tesler Motors faz recall de 200 mil carros', 'O problema na bateria custará caro à montadora americana.', 's:Automotivo-0.07', 'riscos-tipos'],
  ['Tesler Motors bate meta de entregas', 'A montadora de elétricos superou as expectativas.', 's:Automotivo+0.06', 'acoes-etfs-bdrs'],
  ['Tesouro americano paga juros mais altos', 'Títulos em dólar ficam mais atrativos, atraindo dinheiro do mundo todo.', 'fx:USD+0.02;m:BR-0.01', 'titulos-fundos-imoveis'],
  ['Eleição nos Estados Unidos aumenta a volatilidade', 'Incertezas sobre políticas econômicas deixam os mercados nervosos.', 'm:EUA-0.02;fx:USD+0.01', 'riscos-internacionais'],
  // ----------------------- França -----------------------
  ['França entra em recessão leve', 'O PIB francês cai por dois trimestres. Ações francesas recuam e o euro perde força.', 'm:EUROPA-0.05;fx:EUR-0.03;fx:GBP-0.02', 'economia-mundial'],
  ['Banco Central Europeu corta juros', 'Juros menores animam as bolsas francesas.', 'm:EUROPA+0.03;fx:EUR-0.02', 'economia-mundial'],
  ['Louis Vuitron tem vendas recordes no Japão', 'A grife francesa cresce com consumidores japoneses.', 's:Consumo+0.04;m:EUROPA+0.01', 'economia-mundial'],
  ['Crise energética no inverno francês', 'O gás fica caro e indústrias reduzem produção.', 'm:EUROPA-0.03;s:Energia+0.03;inf+0.2', 'economia-mundial'],
  ['Barclaris Bank passa em teste de estresse', 'O banco londrino mostrou que aguentaria uma crise severa.', 's:Financeiro+0.02;m:EUROPA+0.01', 'bolsas-internacionais'],
  ['Acordo comercial França–América do Sul é assinado', 'Tarifas menores devem ampliar exportações e importações entre os blocos.', 'm:EUROPA+0.02;m:BR+0.02;s:Agronegócio+0.04', 'comercio-internacional'],
  ['Greve geral paralisa transportes na França', 'Fábricas e lojas são afetadas por uma semana.', 'm:EUROPA-0.02', 'riscos-internacionais'],
  // ----------------------- Japão -----------------------
  ['JPX — Bolsa de Tóquio sobe com exportações fortes', 'O iene mais fraco ajudou exportadoras japonesas.', 'm:ASIA+0.03;fx:JPY-0.02', 'bolsas-internacionais'],
  ['Toyotta Motors lança carro híbrido popular', 'A montadora japonesa espera vender 1 milhão de unidades.', 's:Automotivo+0.05;m:ASIA+0.01', 'economia-mundial'],
  ['Terremoto interrompe fábricas no Japão', 'Linhas de produção param por alguns dias; cadeias globais sentem.', 'm:ASIA-0.04;s:Tecnologia-0.02;s:Automotivo-0.03', 'riscos-internacionais'],
  ['Banco do Japão muda política de juros', 'Pela primeira vez em anos, juros sobem no Japão. O iene se fortalece.', 'fx:JPY+0.05;m:ASIA-0.02', 'moedas'],
  ['Japão investe pesado em infraestrutura', 'Obras gigantes aumentam a demanda por minério e aço.', 'm:ASIA+0.03;s:Mineração+0.05', 'economia-mundial'],
  ['Tensões comerciais entre Estados Unidos e Japão', 'Novas tarifas preocupam empresas que dependem do comércio global.', 'm:ASIA-0.03;m:EUA-0.02;s:Tecnologia-0.03', 'comercio-internacional'],
  ['Trégua comercial anima mercados globais', 'Estados Unidos e Japão suspendem tarifas. Bolsas sobem no mundo todo.', 'm:ASIA+0.03;m:EUA+0.02;m:BR+0.02', 'comercio-internacional'],
  // ----------------------- Globais / mercado -----------------------
  ['Pandemia leve fecha comércio por duas semanas', 'O consumo despenca temporariamente; empresas com reserva atravessam melhor.', 'dem-0.15;m:BR-0.05;m:EUA-0.04;s:Saúde+0.04', 'consumo-metas'],
  ['Mercados globais têm dia de pânico', 'Uma onda de vendas derruba bolsas no mundo inteiro. Diversificação reduz, mas não elimina, o impacto.', 'm:BR-0.05;m:EUA-0.04;m:EUROPA-0.04;m:ASIA-0.04;fx:USD+0.03', 'indices-diversificacao'],
  ['Bolsas globais se recuperam após semana difícil', 'Investidores voltam às compras e os índices sobem.', 'm:BR+0.04;m:EUA+0.03;m:EUROPA+0.03;m:ASIA+0.03', 'indices-diversificacao'],
  ['Ouro atinge recorde como proteção', 'Em tempos incertos, investidores buscam ativos considerados reservas de valor.', 'm:EUA-0.01;fx:USD+0.01', 'diversificacao-segura'],
  ['FMI revisa para cima o crescimento mundial', 'A economia global deve crescer mais do que o previsto.', 'm:BR+0.02;m:EUA+0.02;m:EUROPA+0.02;m:ASIA+0.02', 'economia-mundial'],
  ['FMI alerta para desaceleração global', 'O crescimento mundial deve ser menor no próximo ano.', 'm:BR-0.02;m:EUA-0.02;m:EUROPA-0.02;m:ASIA-0.02', 'economia-mundial'],
  ['Brasil recebe nota melhor de agência de risco', 'O país é considerado melhor pagador. Juros caem e investidores estrangeiros chegam.', 'm:BR+0.04;fx:USD-0.03;selic-0.2', 'riscos-internacionais'],
  ['Agência de risco rebaixa nota do Brasil', 'O país passa a ser visto como mais arriscado. Dólar sobe e bolsa cai.', 'm:BR-0.04;fx:USD+0.04;selic+0.2', 'riscos-internacionais'],
  ['Índice Invest Brasil passa por rebalanceamento', 'Algumas empresas entram e outras saem da carteira do índice. ETFs ajustam suas posições.', 'm:BR+0.005', 'etfs-fiis'],
  ['Empresa estrangeira lança RSDRs no Brasil', 'Mais opções para investidores acessarem empresas de fora pela bolsa local.', 'm:BR+0.01', 'acoes-etfs-bdrs'],
  ['ETFs internacionais atraem recorde de investidores brasileiras', 'Muitos buscam diversificar em outras moedas e países — lembrando que câmbio também é risco.', 'm:EUA+0.01;fx:USD+0.01', 'diversificacao-segura'],
  ['Rumor falso derruba ação e depois é desmentido', 'Uma postagem sem fonte fez a Totvsol cair 5% antes do desmentido oficial. Verifique sempre a fonte!', 's:Tecnologia-0.02', 'analise-informacoes'],
  ['Empresa é multada por divulgar informação enganosa', 'A comissão de valores pune propaganda que prometia retorno garantido.', 'cota:*-0.02', 'direitos-riscos-tokens'],
  ['Nova regra exige mais transparência de emissores de tokens', 'Empresas terão de explicar direitos, riscos e custódia dos tokens que emitem.', 'cota:*+0.04', 'emissor-custodia'],
  ['Custodiante digital passa por auditoria', 'A auditoria confirma que os ativos dos clientes estão guardados corretamente.', 'cota:*+0.02', 'emissor-custodia'],
  ['Rede blockchain fica congestionada', 'Transferências demoram horas e as taxas sobem. Risco tecnológico e de liquidez.', 'cota:*-0.03', 'blockchain-registros'],
  ['Dia de baixa liquidez no Mercado de Cotas', 'Poucos compradores aparecem; quem precisou vender aceitou preços menores.', 'cota:*-0.04', 'rentabilidade-liquidez'],
  ['Estudo mostra que diversificar reduziu perdas em crises', 'Carteiras com vários tipos de ativos caíram menos nas últimas crises.', 'm:BR+0.005', 'indices-diversificacao'],
  ['Comissão alerta: investimento sem registro é risco', 'Antes de investir, confira se a empresa e o produto são autorizados.', 'cota:*-0.01', 'direitos-riscos-tokens'],
  ['Mercado reage a dados fortes do varejo', 'As vendas no comércio cresceram 3% no mês.', 's:Varejo+0.03;dem+0.04', 'dinheiro-economia'],
  ['Indústria tem pior mês do ano', 'A produção caiu e as fábricas demitiram.', 'm:BR-0.02;dem-0.04', 'dinheiro-economia'],
  ['PIB do Brasil cresce acima do esperado', 'A economia cresceu 1,2% no trimestre. Empresas e empregos se beneficiam.', 'm:BR+0.03;dem+0.05', 'dinheiro-economia'],
  ['PIB do Brasil encolhe no trimestre', 'A economia recuou. Empresas vendem menos e o desemprego pode subir.', 'm:BR-0.03;dem-0.06', 'dinheiro-economia'],
  ['Tesouro bate recorde de investidores', 'Cada vez mais pessoas usam títulos públicos para a reserva de emergência.', 's:Financeiro+0.01', 'tesouro-cdb'],
  ['Fundos imobiliários pagam rendimentos acima da média', 'Os aluguéis reajustados aumentaram a distribuição dos FIIs.', 's:Imobiliário+0.03', 'etfs-fiis'],
  ['Turismo internacional cresce no Brasil', 'Mais visitantes estrangeiros trazem dólares e movimentam hotéis e restaurantes.', 'fx:USD-0.02;dem+0.04', 'comercio-internacional'],
  ['Copa do Mundo aquece vendas de TVs e lanches', 'Eventos esportivos mudam o consumo por algumas semanas.', 'dem+0.06;s:Varejo+0.03;s:Consumo+0.02', 'consumo-metas'],
  ['Onda de calor aumenta vendas de bebidas e ventiladores', 'O clima também mexe com a economia.', 'dem+0.04;s:Energia+0.02', 'dinheiro-economia'],
  ['Prefeitura reduz impostos para pequenos negócios', 'Empreendedores do Distrito Empresarial pagarão menos taxas.', 'dem+0.05;cota:*+0.03', 'criacao-empresas'],
  ['Cidade ganha nova linha de metrô', 'O acesso ao centro melhora e o comércio local se anima.', 'dem+0.05;s:Imobiliário+0.02', 'dinheiro-economia'],
  // ----------------------- Mais acontecimentos -----------------------
  ['SLC Agrisol investe em irrigação inteligente', 'A empresa espera colheitas maiores mesmo em anos secos.', 's:Agronegócio+0.03', 'acoes-dividendos'],
  ['SLC Agrisol enfrenta praga nas lavouras', 'Uma praga reduz a produtividade de soja e milho.', 's:Agronegócio-0.04', 'riscos-tipos'],
  ['Bradescol lança conta digital gratuita', 'Mais clientes, mas a concorrência com bancos digitais aumenta.', 's:Financeiro+0.02', 'tesouro-cdb'],
  ['Bancos digitais ganham milhões de clientes', 'A competição pressiona tarifas e lucros dos bancos tradicionais.', 's:Financeiro-0.03;s:Tecnologia+0.02', 'economia-mundial'],
  ['Fleurysol é investigada por cobranças indevidas', 'A empresa pode ter de devolver valores a clientes.', 's:Saúde-0.05', 'analise-informacoes'],
  ['Plano de saúde reajusta mensalidades', 'Bom para as empresas do setor; pesa no orçamento das famílias.', 's:Saúde+0.02;dem-0.02', 'orcamento'],
  ['Petrosolar corta dividendos para investir', 'A empresa vai usar o lucro para construir novas usinas.', 's:Energia-0.03', 'acoes-dividendos'],
  ['Valeterra aumenta dividendos', 'Com o minério valorizado, a mineradora distribui mais lucro.', 's:Mineração+0.04', 'acoes-dividendos'],
  ['Totvsol é escolhida para projeto do governo', 'O contrato de digitalização de serviços públicos anima os investidores.', 's:Tecnologia+0.05', 'bolsa-b3'],
  ['Selvanet Cloud enfrenta processo antitruste', 'Autoridades investigam se a empresa abusou do seu tamanho.', 's:Tecnologia-0.04;m:EUA-0.01', 'riscos-tipos'],
  ['Big Lanche sofre boicote nas redes', 'Uma campanha reduz as vendas por algumas semanas.', 's:Consumo-0.04', 'riscos-tipos'],
  ['Louis Vuitron abre loja no Brasil', 'A grife francesa aposta no consumidor brasileiro.', 's:Consumo+0.02;m:EUROPA+0.01', 'economia-mundial'],
  ['GreenWind recebe subsídio do governo francês', 'O apoio garante novos parques eólicos.', 's:Energia+0.04;m:EUROPA+0.01', 'economia-mundial'],
  ['Barclaris Bank é multado por falhas de controle', 'Problemas operacionais custam caro ao banco londrino.', 's:Financeiro-0.03;m:EUROPA-0.01', 'riscos-tipos'],
  ['Fanuk Robotics perde cliente importante', 'Uma montadora cancelou a compra de robôs.', 's:Tecnologia-0.03;m:ASIA-0.01', 'riscos-tipos'],
  ['Toyotta Motors sofre com falta de peças', 'Fornecedores atrasados obrigam a montadora a reduzir a produção.', 's:Automotivo-0.04', 'economia-mundial'],
  ['Vendas de carros elétricos dobram no mundo', 'Montadoras de elétricos e empresas de energia se beneficiam.', 's:Automotivo+0.05;s:Energia+0.02', 'economia-mundial'],
  ['Preço do frete marítimo dispara', 'Contêineres ficam caros e importar sai mais caro.', 'inf+0.3;s:Varejo-0.02;m:ASIA-0.01', 'comercio-internacional'],
  ['Canal marítimo é bloqueado por navio encalhado', 'Por uma semana, o comércio entre Japão e França fica travado.', 'm:EUROPA-0.02;m:ASIA-0.02;inf+0.2', 'comercio-internacional'],
  ['Brasil fecha acordo para exportar aviões', 'O contrato bilionário traz dólares e anima a indústria.', 'fx:USD-0.02;m:BR+0.02', 'comercio-internacional'],
  ['Dólar opera estável em dia sem notícias relevantes', 'Os mercados ficam calmos: nem toda variação tem um grande motivo.', 'fx:USD+0.002', 'cambio-conversao'],
  ['Investidores estrangeiros retiram dinheiro do Brasil', 'A saída de recursos pressiona o real e a bolsa.', 'fx:USD+0.03;m:BR-0.03', 'riscos-internacionais'],
  ['Copom divulga novas projeções de inflação', 'A expectativa de inflação para o ano que vem caiu.', 'inf-0.2;selic-0.1;m:BR+0.01', 'inflacao-juros'],
  ['Inflação de serviços preocupa economistas', 'Cabeleireiros, escolas e aluguéis sobem acima da média.', 'inf+0.3;dem-0.02', 'inflacao-juros'],
  ['Programa de educação financeira chega às escolas', 'Mais jovens aprendem orçamento, poupança e riscos — e evitam dívidas caras.', 'dem+0.01', 'consumo-metas'],
  ['Feirão de renegociação de dívidas ajuda famílias', 'Descontos em dívidas atrasadas aliviam o orçamento de milhões.', 'dem+0.04;s:Financeiro-0.01', 'orcamento'],
  ['Golpe do falso suporte técnico se espalha', 'Criminosos se passam por atendentes e pedem senhas. Nenhuma empresa séria pede sua senha!', 's:Financeiro-0.01', 'custodia-seguranca'],
  ['Pirâmide financeira desmorona', 'O esquema pagava "lucros" a antigos participantes com o dinheiro dos novos. Milhares perderam dinheiro.', 'cota:*-0.04', 'direitos-riscos-tokens'],
  ['Empresa de tokens some com dinheiro dos clientes', 'Sem emissor identificado nem custódia confiável, os investidores ficaram sem saída.', 'cota:*-0.06;s:Tecnologia-0.01', 'emissor-custodia'],
  ['Mundo Tech recebe prêmio de inovação', 'O reconhecimento traz novos clientes para a startup.', 'cota:mundotech+0.07', 'o-que-e-cota'],
  ['Mundo Tech enfrenta saída de sócio-fundador', 'Mudanças na liderança trazem incerteza para a startup.', 'cota:mundotech-0.06', 'riscos-tipos'],
  ['Padaria Pão de Mel abre segunda unidade', 'A expansão foi financiada com o lucro reinvestido.', 'cota:paodemel+0.05', 'custos-lucro'],
  ['Pixel Games Studio lança jogo de sucesso', 'O novo título vendeu 500 mil cópias no primeiro mês.', 'cota:pixelgames+0.15', 'o-que-e-cota'],
  ['EcoBike ganha investimento de fundo sustentável', 'O aporte reforça o caixa da empresa de entregas.', 'cota:ecobike+0.08', 'capital-social'],
  ['Chuva de granizo danifica lojas no centro', 'Comerciantes precisam usar reservas para reparos. Imprevistos acontecem!', 'dem-0.04', 'consumo-metas'],
  ['Festival de música lota hotéis e restaurantes', 'O evento movimenta a economia local por um fim de semana.', 'dem+0.06;s:Consumo+0.02', 'dinheiro-economia'],
  ['Volta às aulas aquece vendas de material escolar', 'Papelarias e lojas de uniformes vendem mais — compare preços!', 'dem+0.04;s:Varejo+0.02', 'consumo-metas'],
  ['Índice Tecnologia (Estados Unidos) tem a maior queda do mês', 'Investidores realizam lucros após altas fortes em tecnologia.', 's:Tecnologia-0.05;m:EUA-0.02', 'indices-estrangeiros'],
  ['Índice Zéfiro 225 sobe pelo quinto dia seguido', 'A bolsa japonesa vive uma sequência de altas.', 'm:ASIA+0.03', 'indices-estrangeiros'],
  ['ETF França 50 recebe aportes recordes', 'Investidores buscam diversificação fora dos Estados Unidos.', 'm:EUROPA+0.02', 'etfs-fiis'],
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
  Object.keys(e.markets ?? {}).forEach((m) => out.add(`Bolsa ${m === 'BR' ? 'Brasil' : m === 'EUA' ? 'EUA' : m === 'EUROPA' ? 'França' : 'Japão'}`));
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
