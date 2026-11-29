import type { BankQuestion } from './questionTypes';
import { mkQ } from './questionBank1';

const camb = mkQ('cambio');
const juros = mkQ('juros');
const infl = mkQ('inflacao');
const rf = mkQ('rendafixa');
const bolsa = mkQ('bolsa');
const orc = mkQ('orcamento');
const cred = mkQ('credito');
const emp = mkQ('empreender');
const perf = mkQ('perfil');
const intl = mkQ('internacional');

/** Banco de questões — parte 2: dinheiro no dia a dia, economia, empresas e investimento internacional. */
export const BANK_2: BankQuestion[] = [
  // ---------------- Câmbio ----------------
  camb(1, 'O dólar siliciano está a 5,00. Quantos dólares silicianos você compra com 1.000 (sem taxas)?', ['200', '5.000', '500', '50'], '1.000 ÷ 5 = 200.'),
  camb(2, 'Spread de câmbio é:', ['A diferença entre o preço de compra e o de venda da moeda', 'Um imposto sobre viagens', 'O lucro da empresa exportadora', 'A taxa Selic'], 'A casa de câmbio compra mais barato e vende mais caro.'),
  camb(3, 'Se o dólar siliciano sobe frente à moeda local, um celular importado tende a:', ['Ficar mais caro', 'Ficar mais barato', 'Ficar com o mesmo preço para sempre', 'Deixar de existir'], 'Importar fica mais caro em moeda local.'),
  camb(4, 'Uma empresa que exporta soja e recebe em dólar siliciano tende a ganhar quando:', ['O dólar siliciano sobe', 'O dólar siliciano cai', 'A inflação cai', 'O preço do pão sobe'], 'Cada dólar siliciano recebido vale mais em moeda local.'),
  camb(5, 'Risco cambial é:', ['A chance de a variação da moeda reduzir seu resultado', 'O risco de a empresa falir', 'O risco de esquecer a senha', 'Uma taxa da bolsa'], 'Mesmo que o ativo suba lá fora, a moeda pode compensar para baixo.'),
  camb(6, 'Você investiu SD$ 100 quando o dólar siliciano valia 5 e resgatou SD$ 100 quando valia 4. Em moeda local, você:', ['Perdeu 100', 'Ganhou 100', 'Ficou igual', 'Perdeu 400'], '500 viraram 400.'),
  camb(7, 'Juros mais altos em um país tendem a:', ['Atrair capital estrangeiro e valorizar a moeda local', 'Desvalorizar a moeda sempre', 'Não ter relação com o câmbio', 'Zerar a inflação imediatamente'], 'Investidores buscam rendimento maior.'),
  camb(8, 'Comprar moeda estrangeira e vender de volta logo depois geralmente:', ['Dá prejuízo, por causa do spread pago duas vezes', 'Dá lucro garantido', 'Não muda nada', 'É proibido'], 'Cada conversão tem custo.'),
  camb(9, 'A cotação "comercial" do dólar siliciano é usada principalmente:', ['Em grandes operações de comércio exterior', 'Em lojas de câmbio para turistas', 'Para calcular a inflação', 'Para definir o salário mínimo'], 'O turista paga a cotação de casa de câmbio, com spread maior.'),
  camb(10, 'Uma crise de confiança no país costuma fazer o dólar siliciano:', ['Subir, porque investidores buscam segurança', 'Cair', 'Ficar parado', 'Sumir do mercado'], 'Fuga de capital pressiona a moeda local.'),

  // ---------------- Juros ----------------
  juros(1, 'SR$ 1.000 a 10% ao ano em juros compostos por 2 anos viram:', ['SR$ 1.210', 'SR$ 1.200', 'SR$ 1.100', 'SR$ 1.020'], '1.000 × 1,1 × 1,1 = 1.210.'),
  juros(2, 'A diferença entre juros simples e compostos é que, nos compostos:', ['Os juros rendem sobre os juros já ganhos', 'Os juros são sempre menores', 'Não há prazo', 'Só os bancos ganham'], 'É o efeito "bola de neve".'),
  juros(3, 'A Selic é:', ['A taxa básica de juros da economia, definida pelo Banco Central', 'A taxa do cartão de crédito', 'O índice de inflação', 'A taxa da poupança'], 'Ela influencia todas as outras taxas.'),
  juros(4, 'Quando a Selic sobe, em geral:', ['Empréstimos ficam mais caros e a renda fixa rende mais', 'Empréstimos ficam mais baratos', 'A inflação sobe na hora', 'As ações sempre sobem'], 'Juro alto encarece o crédito e favorece a renda fixa.'),
  juros(5, 'A "regra dos 72" estima em quantos anos o dinheiro dobra. A 8% ao ano, dobra em cerca de:', ['9 anos', '8 anos', '72 anos', '4 anos'], '72 ÷ 8 = 9.'),
  juros(6, 'Começar a investir mais cedo é vantajoso principalmente porque:', ['Os juros compostos têm mais tempo para trabalhar', 'Os bancos dão bônus para jovens', 'Não há riscos para jovens', 'A inflação não afeta jovens'], 'Tempo é o ingrediente mais forte dos juros compostos.'),
  juros(7, 'Taxa de 1% ao mês equivale, em um ano, a aproximadamente:', ['12,7% ao ano', '12% ao ano', '1% ao ano', '100% ao ano'], '(1,01)¹² ≈ 1,127.'),
  juros(8, 'Juros nominais de 10% com inflação de 4% dão um ganho real de aproximadamente:', ['5,8%', '14%', '6,4%', '2,5%'], '(1,10 ÷ 1,04) − 1 ≈ 5,8%.'),
  juros(9, 'Em uma dívida, juros compostos:', ['Fazem a dívida crescer cada vez mais rápido se não for paga', 'Diminuem a dívida com o tempo', 'Só existem em investimentos', 'São proibidos'], 'O mesmo efeito "bola de neve" funciona contra você.'),
  juros(10, 'Aportes mensais de SR$ 100 por 10 anos, com juros, resultam em:', ['Mais do que SR$ 12.000, por causa dos rendimentos', 'Exatamente SR$ 12.000', 'Menos de SR$ 12.000 sempre', 'SR$ 1.000'], '12.000 aportados + os juros sobre eles.'),

  // ---------------- Inflação ----------------
  infl(1, 'Inflação é:', ['O aumento geral e contínuo dos preços', 'A queda dos salários', 'O aumento da Selic', 'O lucro das empresas'], 'Com inflação, o mesmo dinheiro compra menos.'),
  infl(2, 'Com inflação de 10% ao ano, SR$ 100 parados por um ano compram o que antes custava cerca de:', ['SR$ 91', 'SR$ 110', 'SR$ 100', 'SR$ 90 exatos'], '100 ÷ 1,10 ≈ 90,9.'),
  infl(3, 'Um investimento rendeu 5% num ano em que a inflação foi 6%. O ganho real foi:', ['Negativo', 'Positivo de 5%', 'Positivo de 11%', 'Zero exato'], 'Rendeu menos que a inflação: perdeu poder de compra.'),
  infl(4, 'O IPCA é:', ['O índice oficial de inflação no Solara, calculado pelo IBGE', 'Uma taxa de juros do Banco Central', 'Um imposto sobre compras', 'O índice da bolsa'], 'Ele mede a variação de preços para as famílias.'),
  infl(5, 'Uma ferramenta usada pelo Banco Central para combater a inflação é:', ['Subir a taxa de juros', 'Imprimir mais dinheiro', 'Baixar a taxa de juros', 'Proibir compras'], 'Juro alto desestimula o consumo e o crédito.'),
  infl(6, 'Títulos atrelados à inflação (como IPCA+) servem para:', ['Proteger o poder de compra e ainda pagar uma taxa extra', 'Garantir lucro em dólar siliciano', 'Evitar qualquer oscilação', 'Pagar menos impostos'], 'Pagam a inflação do período mais uma taxa.'),
  infl(7, 'Inflação alta prejudica mais quem:', ['Deixa o dinheiro parado sem render', 'Tem investimentos atrelados à inflação', 'Tem imóveis alugados', 'Tem ações de empresas que reajustam preços'], 'Dinheiro parado perde valor real.'),
  infl(8, 'Deflação é:', ['A queda geral dos preços', 'O aumento dos preços', 'A alta dos juros', 'A falta de dinheiro nos bancos'], 'É o contrário da inflação.'),
  infl(9, 'Quando a inflação está acima da meta, o mais provável é que o Banco Central:', ['Aumente a Selic', 'Reduza a Selic', 'Feche a bolsa', 'Mude a moeda do país'], 'Juro mais alto ajuda a frear os preços.'),
  infl(10, 'Por que guardar o dinheiro "no colchão" é uma má ideia a longo prazo?', ['A inflação reduz o que ele consegue comprar', 'Porque o dinheiro rende demais', 'Porque é proibido', 'Porque o colchão cobra taxa'], 'Além do risco de perda e roubo, perde valor real.'),

  // ---------------- Renda fixa ----------------
  rf(1, 'Renda fixa significa que:', ['As regras de remuneração são definidas no momento da aplicação', 'O valor nunca muda em nenhuma hipótese', 'Não há risco algum', 'O rendimento é sempre o maior do mercado'], 'A regra é conhecida (prefixado, pós-fixado ou atrelado à inflação).'),
  rf(2, 'Um CDB que paga 100% do CDI é um investimento:', ['Pós-fixado', 'Prefixado', 'De renda variável', 'Em ações'], 'Acompanha o CDI ao longo do tempo.'),
  rf(3, 'Um título prefixado paga 12% ao ano. Se os juros do mercado caírem logo depois, o preço dele antes do vencimento tende a:', ['Subir', 'Cair', 'Ficar igual', 'Virar zero'], 'A taxa travada fica mais atraente: o título vale mais (marcação a mercado).'),
  rf(4, 'O Tesouro Selic é indicado principalmente para:', ['Reserva de emergência, por ter baixa oscilação e boa liquidez', 'Apostar em alta da bolsa', 'Ganhar com o dólar siliciano', 'Receber aluguéis'], 'Acompanha a Selic e oscila pouco.'),
  rf(5, 'LCI e LCA, para pessoa física no Solara, costumam ter qual característica?', ['Isenção de imposto de renda', 'Garantia de lucro de 20%', 'Negociação na bolsa a todo momento', 'Risco zero em qualquer valor'], 'São isentas de IR e cobertas pelo FGC até o limite.'),
  rf(6, 'Liquidez diária em um investimento significa:', ['Poder resgatar o dinheiro em qualquer dia útil', 'Render todos os dias o mesmo valor', 'Não ter impostos', 'Garantir lucro diário'], 'É a facilidade de transformar em dinheiro.'),
  rf(7, 'Na tabela regressiva do imposto de renda da renda fixa, a alíquota:', ['Diminui quanto mais tempo o dinheiro fica aplicado', 'Aumenta com o tempo', 'É sempre zero', 'Depende da cor do título'], 'Vai de 22,5% (até 180 dias) a 15% (acima de 2 anos).'),
  rf(8, 'Uma debênture é:', ['Um título de dívida emitido por uma empresa', 'Uma ação de banco', 'Uma cota de fundo imobiliário', 'Um título do governo'], 'Quem compra empresta dinheiro à empresa.'),
  rf(9, 'Um CDB de banco pequeno paga mais que um de banco grande porque:', ['O risco de crédito do emissor é percebido como maior', 'Bancos pequenos são mais generosos', 'É obrigatório por lei', 'Não tem imposto'], 'Mais risco percebido → mais retorno oferecido.'),
  rf(10, 'A poupança, comparada ao Tesouro Selic, geralmente:', ['Rende menos quando a Selic está alta', 'Rende sempre mais', 'Tem mais risco', 'Não tem liquidez'], 'A regra da poupança limita o rendimento quando a Selic sobe.'),

  // ---------------- Bolsa: funcionamento, notícias e taxas ----------------
  bolsa(1, 'Na bolsa, as taxas de negociação (emolumentos) são cobradas:', ['A cada compra e a cada venda', 'Só uma vez na vida', 'Só quando há lucro', 'Nunca'], 'No jogo: 0,03% sobre o valor de cada operação.'),
  bolsa(2, 'Uma empresa que abre capital paga, entre outras, uma taxa:', ['De listagem à bolsa e comissão ao banco coordenador da oferta', 'De energia elétrica do pregão', 'De multa por ter lucro', 'Nenhuma, abrir capital é de graça'], 'Abrir capital tem custos de listagem, coordenação, registro e anuidade.'),
  bolsa(3, 'Uma notícia ruim sobre um setor costuma:', ['Derrubar os preços das ações desse setor', 'Subir todas as ações', 'Não ter efeito', 'Fechar a bolsa'], 'Mais gente querendo vender → preço cai.'),
  bolsa(4, 'Pregão é:', ['O período em que a bolsa negocia os ativos', 'Um tipo de ação', 'Uma taxa bancária', 'O dono da corretora'], 'É a sessão de negociação.'),
  bolsa(5, 'Comprar ações "para o longo prazo" significa:', ['Manter por anos, olhando os fundamentos da empresa', 'Vender no mesmo dia', 'Comprar só no fim de semana', 'Nunca olhar a empresa'], 'Foco em resultados ao longo do tempo, não na oscilação diária.'),
  bolsa(6, 'Day trade é:', ['Comprar e vender o mesmo ativo no mesmo dia', 'Investir por 10 anos', 'Comprar títulos públicos', 'Receber dividendos diários'], 'É uma prática de alto risco.'),
  bolsa(7, 'Você comprou SR$ 10.000 em ações e vendeu pelo mesmo preço. Com taxa de 0,03% em cada operação, você:', ['Perdeu cerca de SR$ 6 em taxas', 'Ficou exatamente igual', 'Ganhou SR$ 6', 'Perdeu SR$ 300'], '0,03% de 10.000 = 3, na compra e na venda.'),
  bolsa(8, 'Uma empresa listada paga anuidade à bolsa porque:', ['Manter as ações negociadas e as informações públicas tem custo', 'É uma multa por ter acionistas', 'É o dividendo da bolsa', 'Não paga nada'], 'Companhias abertas têm custos contínuos de listagem e transparência.'),
  bolsa(9, 'O que é "home broker"?', ['A plataforma da corretora para enviar ordens à bolsa', 'Um corretor de imóveis', 'Uma ação de construtora', 'Um tipo de seguro'], 'É por onde o investidor compra e vende.'),
  bolsa(10, 'Um "circuit breaker" na bolsa acontece quando:', ['O índice cai muito rápido e o pregão é pausado', 'Uma empresa paga dividendos', 'Falta energia na corretora', 'O dólar siliciano sobe 1%'], 'Pausa para evitar decisões em pânico.'),

  // ---------------- Orçamento e consumo ----------------
  orc(1, 'Orçamento pessoal é:', ['Planejar quanto entra, quanto sai e quanto sobra', 'O valor do salário', 'Uma lista de desejos', 'Uma conta no banco'], 'É o mapa do seu dinheiro.'),
  orc(2, 'Na regra 50/30/20, os 20% vão para:', ['Poupar e investir (ou quitar dívidas)', 'Lazer', 'Contas essenciais', 'Impostos'], '50% necessidades, 30% desejos, 20% futuro.'),
  orc(3, 'Reserva de emergência deve cobrir, em geral:', ['De 3 a 12 meses dos gastos essenciais', '1 semana de gastos', '10 anos de salário', 'Só o valor do aluguel'], 'Depende da estabilidade da renda.'),
  orc(4, 'Qual destes é um gasto variável?', ['Lanche no fim de semana', 'Aluguel', 'Mensalidade da escola', 'Plano de internet'], 'Varia de mês para mês e é mais fácil de cortar.'),
  orc(5, 'Comparar preço por quilo (ou por unidade) no mercado ajuda a:', ['Descobrir qual embalagem sai mais barata de verdade', 'Pagar mais caro', 'Ganhar desconto no caixa', 'Evitar impostos'], 'A embalagem maior nem sempre é a mais barata.'),
  orc(6, 'Diferença entre necessidade e desejo:', ['Necessidade é essencial para viver; desejo é algo que queremos, mas dá para esperar', 'Não há diferença', 'Desejo é sempre caro', 'Necessidade é sempre barata'], 'Separar os dois evita gastos por impulso.'),
  orc(7, 'Você ganha SR$ 2.000 e gasta SR$ 2.300 por mês. O que acontece?', ['Você se endivida a cada mês', 'Sobram SR$ 300', 'Fica no zero a zero', 'O banco cobre a diferença de graça'], 'Gastar mais do que ganha gera dívida.'),
  orc(8, 'Pagar-se primeiro significa:', ['Separar o valor para investir assim que recebe, antes dos gastos', 'Comprar o que quer primeiro', 'Pagar as dívidas por último', 'Gastar tudo e investir o que sobrar'], 'O que sobra no fim do mês costuma ser zero.'),
  orc(9, 'Um gasto pequeno de SR$ 10 por dia representa por mês cerca de:', ['SR$ 300', 'SR$ 10', 'SR$ 70', 'SR$ 3.000'], 'Pequenos gastos somados pesam no orçamento.'),
  orc(10, 'Ter metas com valor e prazo ajuda porque:', ['Dá para calcular quanto guardar por mês', 'Garante que você vai ganhar mais', 'Evita a inflação', 'Dispensa o orçamento'], 'Ex.: SR$ 1.200 em 12 meses = SR$ 100 por mês.'),

  // ---------------- Crédito, cartão e dívidas ----------------
  cred(1, 'Pagar só o valor mínimo da fatura do cartão:', ['Faz o restante entrar no rotativo, com juros muito altos', 'Quita a dívida', 'Não tem custo', 'Aumenta seu limite sem juros'], 'O rotativo tem dos juros mais caros do mercado.'),
  cred(2, 'O Custo Efetivo Total (CET) de um empréstimo inclui:', ['Juros, tarifas, seguros e impostos', 'Só os juros', 'Só a primeira parcela', 'Nada além do valor pedido'], 'É o custo real para comparar ofertas.'),
  cred(3, 'Comprar parcelado "sem juros" vale a pena quando:', ['O preço é igual ao à vista e as parcelas cabem no orçamento', 'Sempre, em qualquer situação', 'Quando a parcela é a maior possível', 'Nunca'], 'Se há desconto à vista, o "sem juros" tem juros embutidos.'),
  cred(4, 'Um celular custa SR$ 1.000 à vista ou 10× de SR$ 120. O parcelado custa a mais:', ['SR$ 200', 'SR$ 120', 'SR$ 20', 'Nada'], '1.200 − 1.000 = 200 de juros.'),
  cred(5, 'Usar o cheque especial é:', ['Um empréstimo automático com juros altos', 'Dinheiro extra grátis', 'Um investimento', 'Um tipo de poupança'], 'Deve ser usado só em emergência e por pouco tempo.'),
  cred(6, 'Ter muitas parcelas pequenas ao mesmo tempo é arriscado porque:', ['Juntas elas comprometem grande parte da renda', 'Parcelas pequenas não existem', 'Elas rendem juros para você', 'O banco devolve o dinheiro'], 'Somadas, podem estourar o orçamento.'),
  cred(7, 'Qual dívida costuma ser prioridade para quitar primeiro?', ['A de juros mais altos, como cartão rotativo', 'A de juros mais baixos', 'A mais antiga, sempre', 'A de menor valor, sempre'], 'Atacar os juros mais altos reduz o custo total.'),
  cred(8, 'Score de crédito é:', ['Uma pontuação que indica o histórico de pagamento da pessoa', 'O saldo da conta', 'A taxa Selic', 'A quantidade de cartões'], 'Contas em dia ajudam a melhorar o score.'),
  cred(9, 'Crédito consignado tem juros menores porque:', ['As parcelas são descontadas direto do salário ou benefício', 'É de graça', 'Não precisa pagar', 'É garantido pelo FGC'], 'O risco de calote é menor.'),
  cred(10, 'Antes de pedir um empréstimo, o mais importante é:', ['Comparar o CET e ver se a parcela cabe no orçamento', 'Pegar o primeiro oferecido', 'Escolher o de maior prazo sempre', 'Ver só o valor da parcela'], 'Prazo maior pode significar muito mais juros no total.'),

  // ---------------- Empreendedorismo ----------------
  emp(1, 'Lucro é:', ['Receita menos todos os custos', 'Tudo o que a empresa vende', 'O dinheiro no caixa', 'O valor do estoque'], 'Faturar muito não significa lucrar.'),
  emp(2, 'Uma loja vendeu SR$ 3.000, gastou SR$ 1.800 com mercadorias e SR$ 900 de aluguel. O lucro foi:', ['SR$ 300', 'SR$ 1.200', 'SR$ 3.000', 'SR$ 2.100'], '3.000 − 1.800 − 900 = 300.'),
  emp(3, 'Capital de giro é:', ['O dinheiro para manter a operação do dia a dia (estoque, contas)', 'O valor da marca', 'O lucro anual', 'A dívida com o banco'], 'Sem capital de giro, a empresa trava.'),
  emp(4, 'Preço muito abaixo do custo faz a empresa:', ['Ter prejuízo a cada venda', 'Lucrar mais', 'Ficar isenta de impostos', 'Ganhar mais clientes sem efeito no caixa'], 'Vender abaixo do custo destrói o caixa.'),
  emp(5, 'Ponto comercial em shopping, comparado à rua do bairro, costuma ter:', ['Mais movimento e aluguel mais alto', 'Menos movimento e aluguel mais alto', 'Aluguel zero', 'Nenhuma diferença'], 'Escolher o ponto é equilibrar custo e clientes.'),
  emp(6, 'Separar as contas da empresa das contas pessoais serve para:', ['Saber se o negócio realmente dá lucro', 'Pagar mais impostos', 'Esconder o dinheiro', 'Evitar ter clientes'], 'Misturar contas engana sobre o resultado.'),
  emp(7, 'Margem de contribuição de um produto é:', ['Preço de venda menos o custo variável do produto', 'O preço de venda', 'O aluguel dividido por dia', 'O imposto pago'], 'É quanto cada venda ajuda a pagar os custos fixos.'),
  emp(8, 'Reinvestir o lucro em melhorias pode:', ['Aumentar vendas ou reduzir custos no futuro', 'Garantir lucro dobrado', 'Eliminar o risco do negócio', 'Dispensar o controle financeiro'], 'É uma aposta planejada no crescimento.'),
  emp(9, 'Capital social é:', ['O dinheiro que os sócios colocam na empresa para começar', 'O lucro distribuído', 'O empréstimo do banco', 'O salário do dono'], 'Ele é dividido em cotas (Ltda) ou ações (S.A.).'),
  emp(10, 'Uma empresa que vende muito mas está sempre sem dinheiro pode ter problema de:', ['Fluxo de caixa: paga antes de receber', 'Excesso de lucro', 'Falta de clientes', 'Impostos baixos demais'], 'Vender a prazo e pagar à vista aperta o caixa.'),

  // ---------------- Perfil, objetivos e liquidez ----------------
  perf(1, 'O perfil de investidor (suitability) serve para:', ['Indicar quanto risco combina com seus objetivos e sua tolerância', 'Garantir o melhor investimento', 'Dizer quanto você vai ganhar', 'Definir seu salário'], 'Ajuda a escolher produtos adequados.'),
  perf(2, 'Um investidor conservador prioriza:', ['Segurança e preservação do dinheiro', 'Ganhos rápidos com muito risco', 'Investir só em startups', 'Ações de um único setor'], 'Aceita menos risco, mesmo rendendo menos.'),
  perf(3, 'Um objetivo de curto prazo (1 ano) combina mais com:', ['Investimentos de baixa oscilação e boa liquidez', 'Ações de empresas iniciantes', 'Cotas de startups sem liquidez', 'Investimentos travados por 10 anos'], 'O dinheiro precisa estar disponível e estável.'),
  perf(4, 'Liquidez de um investimento é:', ['A facilidade de transformá-lo em dinheiro sem perder valor', 'O quanto ele rende', 'O imposto cobrado', 'O risco de golpe'], 'Imóveis, por exemplo, têm baixa liquidez.'),
  perf(5, 'Qual destes costuma ter MENOR liquidez?', ['Cota de uma empresa limitada', 'Tesouro Selic', 'Ação de empresa grande na bolsa', 'Poupança'], 'Cotas de Ltda dependem de achar comprador e alterar o contrato.'),
  perf(6, 'Um investidor arrojado:', ['Aceita mais oscilações em busca de retornos maiores no longo prazo', 'Nunca perde dinheiro', 'Investe só na poupança', 'Não precisa de reserva de emergência'], 'Mesmo o arrojado precisa de reserva.'),
  perf(7, 'Antes de investir, a primeira pergunta deve ser:', ['Qual é o meu objetivo e quando vou precisar do dinheiro?', 'Qual investimento mais subiu ontem?', 'O que o meu amigo comprou?', 'Qual tem o nome mais bonito?'], 'Objetivo e prazo guiam a escolha.'),
  perf(8, 'Seu perfil pode mudar ao longo da vida?', ['Sim, conforme objetivos, renda e experiência mudam', 'Não, é fixo para sempre', 'Só se a Selic mudar', 'Só aos 60 anos'], 'Vale refazer a avaliação de tempos em tempos.'),
  perf(9, 'Investir em algo que você não entende:', ['Aumenta o risco de decisões ruins', 'É sempre a melhor escolha', 'Garante lucro', 'É exigido pela CVM'], 'Entenda antes de investir.'),
  perf(10, 'Para comprar uma bicicleta em 6 meses, o mais adequado é:', ['Juntar em um investimento seguro com liquidez', 'Comprar ações de risco', 'Colocar tudo em uma startup', 'Pegar empréstimo no cartão'], 'Meta próxima pede segurança.'),

  // ---------------- Investimento internacional ----------------
  intl(1, 'Uma forma de investir em empresas estrangeiras pela bolsa local é:', ['Comprar RSDRs (DRs da República de Solara)', 'Comprar Tesouro Selic', 'Abrir uma poupança', 'Comprar LCI'], 'O RSDR representa ações de fora.'),
  intl(2, 'Investir em um ETF de outro país em moeda estrangeira expõe você a:', ['Risco do mercado lá fora e risco cambial', 'Apenas risco cambial', 'Nenhum risco', 'Apenas risco da Selic'], 'Os dois riscos se somam ou se compensam.'),
  intl(3, 'Diversificar entre países ajuda porque:', ['Economias diferentes não costumam ir mal todas ao mesmo tempo', 'Todos os países rendem igual', 'Elimina o risco do câmbio', 'Dispensa a renda fixa'], 'Reduz a dependência de uma só economia.'),
  intl(4, 'Um ativo subiu 10% em dólar siliciano, mas o dólar siliciano caiu 10% frente à moeda local. Em moeda local, o resultado foi:', ['Aproximadamente −1%', '+10%', '+20%', '0% exato'], '1,10 × 0,90 = 0,99.'),
  intl(5, 'Antes de investir no exterior, é importante considerar:', ['Custos de câmbio, impostos, riscos do país e do ativo', 'Só a cor da bandeira', 'Só o rendimento do mês passado', 'Nada, é igual ao mercado local'], 'Há custos e regras diferentes.'),
  intl(6, 'Zefíria tem juros muito baixos. Isso tende a fazer os investidores de lá:', ['Buscarem retornos em outros países', 'Deixarem de investir', 'Comprarem só poupança', 'Pararem de usar a moeda deles'], 'Juros baixos estimulam a busca por retorno fora.'),
  intl(7, 'Um país exportador de minério é muito afetado por:', ['Preço das commodities e demanda de outros países', 'Apenas o clima local', 'Nada externo', 'Só a inflação local'], 'Economias exportadoras dependem do mundo.'),
  intl(8, 'Comprar ações diretamente lá fora normalmente exige:', ['Conta em corretora no exterior e conversão de moeda', 'Só uma conta poupança', 'Autorização do prefeito', 'Nada além do celular'], 'Envolve câmbio e regras do outro país.'),
  intl(9, 'Se a moeda local se valoriza muito, investimentos em dólar siliciano:', ['Valem menos em moeda local', 'Valem mais em moeda local', 'Não mudam', 'Viram renda fixa'], 'Cada dólar siliciano compra menos moeda local.'),
  intl(10, 'Uma crise em um grande país pode afetar outros porque:', ['As economias estão conectadas pelo comércio e pelos investimentos', 'Todos usam a mesma moeda', 'Todos têm o mesmo governo', 'Não afeta, cada país é isolado'], 'O mundo é uma economia conectada.'),
];
