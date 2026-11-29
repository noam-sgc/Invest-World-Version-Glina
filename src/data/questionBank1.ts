import type { BankQuestion, Concept } from './questionTypes';

/** Monta a questão: a primeira alternativa é a correta (a ordem é embaralhada a cada teste). */
export const mkQ =
  (concept: Concept) =>
  (n: number, q: string, opts: [string, string, string, string], explanation: string): BankQuestion => ({ id: `${concept}-${n}`, concept, q, options: opts, answer: 0, explanation });

const cota = mkQ('cota');
const acao = mkQ('acao');
const tok = mkQ('tokenizacao');
const reg = mkQ('registro');
const cart = mkQ('carteira');
const risco = mkQ('risco');
const golpe = mkQ('golpes');
const div = mkQ('diversificacao');
const pap = mkQ('papeis');
const fundos = mkQ('fundos');

/** Banco de questões — parte 1: investimentos, cotas, tokens e riscos. */
export const BANK_1: BankQuestion[] = [
  // ---------------- Cotas ----------------
  cota(1, 'Uma empresa limitada tem 200 cotas. Você tem 30. Qual é a sua participação?', ['15%', '30%', '6,6%', '20%'], '30 ÷ 200 = 0,15, ou seja, 15% do capital.'),
  cota(2, 'Em uma sociedade limitada (Ltda), onde fica registrado quem são os donos das cotas?', ['No contrato social, arquivado na Junta Comercial', 'No livro de acionistas da bolsa', 'Na corretora de cada sócio', 'Em lugar nenhum: é só um acordo verbal'], 'Os sócios e as cotas de cada um constam no contrato social, registrado na Junta Comercial.'),
  cota(3, 'Por que vender cotas de uma Ltda costuma ser mais difícil do que vender ações de uma empresa aberta?', ['Porque é preciso achar um comprador e alterar o contrato social, muitas vezes com aval dos sócios', 'Porque cotas são proibidas de serem vendidas', 'Porque cotas só podem ser vendidas para o governo', 'Porque o preço da cota é sempre fixo'], 'Não há bolsa para cotas de Ltda: a venda é negociada e exige mudar o contrato, por isso a liquidez é menor.'),
  cota(4, 'Uma empresa com 100 cotas teve lucro de SR$ 5.000 e decidiu distribuir tudo. Quem tem 12 cotas recebe:', ['SR$ 600', 'SR$ 1.200', 'SR$ 500', 'SR$ 120'], '12% de 5.000 = 600. A distribuição é proporcional às cotas.'),
  cota(5, 'A dona de uma startup tem 100 cotas e vende 40. O que acontece com a participação dela?', ['Cai para 60%, e o dinheiro da venda pode entrar no caixa da empresa', 'Continua 100%, porque ela fundou a empresa', 'Sobe, porque a empresa ficou mais valiosa', 'Vira 40%'], 'Ela fica com 60 de 100 cotas: 60%.'),
  cota(6, 'Além das empresas limitadas, onde também é comum ouvir falar em "cotas"?', ['Em fundos de investimento, como FIIs e ETFs', 'Em contas de luz e água', 'Em cartões de crédito', 'Em notas fiscais'], 'Fundos de investimento são divididos em cotas, e algumas delas são negociadas na bolsa.'),
  cota(7, 'Ter mais cotas de uma empresa significa:', ['Participar de uma fatia maior dos lucros e também das perdas', 'Ter garantia de que a empresa vai crescer', 'Receber juros fixos todo mês', 'Não correr risco nenhum'], 'Participação maior = fatia maior dos resultados, bons ou ruins.'),
  cota(8, 'Se uma empresa emite novas cotas e você não compra nenhuma, a sua porcentagem:', ['Diminui (diluição)', 'Aumenta automaticamente', 'Não muda nunca', 'Vira zero'], 'Com mais cotas no total e as mesmas suas, sua fatia fica menor: é a diluição.'),
  cota(9, 'Uma empresa vale SR$ 50.000 e tem 1.000 cotas. Qual o valor justo de cada cota, em tese?', ['SR$ 50', 'SR$ 500', 'SR$ 5', 'SR$ 1.000'], '50.000 ÷ 1.000 = 50.'),
  cota(10, 'Qual destas afirmações sobre cotas está CORRETA?', ['O valor de uma cota pode subir ou cair conforme os resultados da empresa', 'Uma cota sempre vale o mesmo preço pelo qual foi comprada', 'Quem tem cotas nunca perde dinheiro', 'Cotas rendem igual à poupança'], 'O valor acompanha os resultados e a percepção sobre a empresa.'),

  // ---------------- Ações ----------------
  acao(1, 'Ação é uma parte do capital de que tipo de empresa?', ['Sociedade anônima (S.A.)', 'Sociedade limitada (Ltda)', 'Microempreendedor individual (MEI)', 'Cooperativa de crédito'], 'Ações dividem o capital das S.A.; cotas dividem o das Ltda.'),
  acao(2, 'O que significa uma empresa "abrir capital"?', ['Vender parte das suas ações ao público na bolsa', 'Pegar um empréstimo no banco', 'Abrir uma nova loja', 'Pagar todas as dívidas'], 'Na abertura de capital (IPO) a empresa oferece ações ao público na bolsa.'),
  acao(3, 'Qual a diferença entre ações ON e PN?', ['ON dão direito a voto; PN costumam ter preferência no recebimento de dividendos', 'ON pagam juros fixos; PN não pagam nada', 'ON são de empresas estrangeiras; PN são nacionais', 'Não há diferença'], 'Ordinárias (ON) votam; preferenciais (PN) têm prioridade nos dividendos.'),
  acao(4, 'Quem regula o mercado de ações no Solara?', ['A CVM (Comissão de Valores Mobiliários)', 'O Procon', 'A Receita Federal', 'O Banco do Solara'], 'A CVM regula e fiscaliza o mercado de valores mobiliários.'),
  acao(5, 'Dividendos são:', ['Parte do lucro da empresa distribuída aos acionistas', 'Juros que o acionista paga à empresa', 'Taxas cobradas pela corretora', 'O preço da ação no fim do dia'], 'Quando a empresa lucra, pode distribuir parte aos acionistas.'),
  acao(6, 'Você comprou 10 ações a SR$ 20 e vendeu a SR$ 26. Qual foi o ganho (sem taxas)?', ['SR$ 60', 'SR$ 6', 'SR$ 260', 'SR$ 30'], '(26 − 20) × 10 = 60.'),
  acao(7, 'Por que o preço de uma ação muda ao longo do dia?', ['Pela oferta e demanda de compradores e vendedores', 'Porque o governo define o preço a cada hora', 'Porque a corretora escolhe o preço', 'Só muda quando a empresa paga dividendos'], 'Mais gente querendo comprar puxa o preço para cima; mais querendo vender, para baixo.'),
  acao(8, 'Ter ações de uma empresa significa que você:', ['É sócio dela, participando dos resultados e dos riscos', 'Emprestou dinheiro a ela com juros garantidos', 'Pode pegar produtos da loja de graça', 'Pode demitir funcionários'], 'Acionista é sócio: ganha ou perde junto com a empresa.'),
  acao(9, 'O que é o código "TECH3" na bolsa?', ['O ticker: o código de negociação da ação', 'O número de ações que existem', 'A senha da corretora', 'O preço em reais solarios'], 'Ticker é o código usado para negociar o ativo; o número final indica o tipo (3 = ON).'),
  acao(10, 'Uma ação caiu 50% e depois subiu 50%. Em relação ao preço inicial, ela está:', ['25% abaixo', 'No mesmo preço', '25% acima', '50% abaixo'], 'SR$ 100 → 50 (−50%) → 75 (+50%): ainda 25% abaixo.'),

  // ---------------- Tokenização ----------------
  tok(1, 'Tokenizar um ativo significa:', ['Registrar sua representação digital (token) em um sistema, como uma blockchain', 'Transformar o ativo em dinheiro vivo', 'Garantir que ele vai valorizar', 'Dividir o ativo em moedas de metal'], 'Token é a representação digital; a tokenização muda a forma de registro.'),
  tok(2, 'Uma cota tokenizada continua tendo risco da empresa?', ['Sim: se a empresa for mal, a cota pode perder valor, tokenizada ou não', 'Não: a blockchain protege o valor', 'Só se a internet cair', 'Não, porque o token é garantido pelo governo'], 'A tecnologia não muda o risco do negócio por trás.'),
  tok(3, 'Qual é uma VANTAGEM possível da tokenização?', ['Facilitar o registro e a transferência de frações de um ativo', 'Eliminar todos os riscos', 'Dispensar qualquer regra ou contrato', 'Garantir lucro mínimo'], 'Ela pode tornar mais simples dividir e transferir partes de um ativo.'),
  tok(4, 'O que define os direitos de quem tem um token de participação?', ['O contrato e as regras da oferta feitas pelo emissor', 'O desenho do token', 'A quantidade de pessoas que viram o token', 'O preço da energia elétrica'], 'Direitos vêm do contrato/regras, não da tecnologia em si.'),
  tok(5, 'Um token pode representar:', ['Diferentes coisas: participação, moeda, ingresso, item de jogo…', 'Apenas dinheiro', 'Apenas ações de bolsa', 'Apenas imóveis'], 'O significado depende de quem emitiu e das regras do sistema.'),
  tok(6, 'Ofertas públicas de participações tokenizadas no Solara:', ['Seguem regras da CVM, como as de financiamento coletivo de investimento', 'Não têm regra nenhuma', 'São proibidas para todos', 'Só podem ser feitas por bancos estrangeiros'], 'Ofertas de investimento ao público precisam seguir a regulação da CVM.'),
  tok(7, 'Comprar um token "de participação" sem saber quem é o emissor é:', ['Arriscado: o emissor é quem responde pelo que o token representa', 'Seguro, porque toda blockchain é confiável', 'Indiferente', 'Obrigatório para investir'], 'Sem emissor identificado e confiável, o token pode não valer nada.'),
  tok(8, 'Tokenização NÃO garante:', ['Valorização, liquidez nem recuperação de perdas', 'Que exista um registro digital', 'Que o token tenha um identificador', 'Que a transferência fique registrada'], 'Ela cria e registra a representação; não garante resultado.'),
  tok(9, 'Fracionar um imóvel em 1.000 tokens permite que:', ['Mais pessoas invistam com pouco dinheiro, cada uma com uma fração', 'O imóvel fique 1.000 vezes mais caro', 'Ninguém mais possa vender o imóvel', 'O aluguel fique garantido para sempre'], 'Fracionar reduz o valor mínimo para participar.'),
  tok(10, 'Qual frase compara corretamente cota tradicional e cota tokenizada?', ['A participação é a mesma; muda a forma de registrar e transferir', 'A tokenizada dá sempre mais lucro', 'A tradicional não tem risco', 'A tokenizada não precisa de emissor'], 'Tokenizar muda o "como registra", não o "o que é".'),

  // ---------------- Registro / blockchain ----------------
  reg(1, 'O que uma blockchain garante sobre os registros?', ['Que alterações em registros antigos fiquem evidentes', 'Que todo investimento dê lucro', 'Que o dinheiro perdido seja devolvido', 'Que o preço do token nunca caia'], 'Cada bloco guarda o hash do anterior: mexer num bloco "quebra" a cadeia.'),
  reg(2, 'O hash de um bloco é:', ['Uma "impressão digital" calculada a partir dos dados do bloco', 'A senha do dono do bloco', 'O preço do bloco em reais solarios', 'O nome da empresa que criou o bloco'], 'Qualquer mudança nos dados gera um hash totalmente diferente.'),
  reg(3, 'Por que os blocos são "encadeados"?', ['Porque cada bloco guarda o hash do bloco anterior', 'Porque estão presos por correntes de metal', 'Porque só uma pessoa pode ler', 'Porque são guardados em ordem alfabética'], 'Esse vínculo torna adulterações detectáveis.'),
  reg(4, 'Se alguém alterar os dados de um bloco antigo, o que acontece?', ['O hash muda e os blocos seguintes deixam de "bater"', 'Nada, ninguém percebe', 'O valor do token dobra', 'A blockchain apaga o bloco sozinha'], 'A quebra da cadeia denuncia a alteração.'),
  reg(5, 'Registrar uma compra em blockchain garante que o investimento:', ['Está registrado, mas pode perder valor como qualquer outro', 'Vai valorizar', 'Pode ser vendido a qualquer momento pelo preço pago', 'É isento de impostos'], 'Registro ≠ garantia de valor ou de liquidez.'),
  reg(6, 'Em uma blockchain pública, muitas cópias do registro ficam com vários participantes. Isso ajuda a:', ['Dificultar que uma só pessoa altere o histórico', 'Deixar o sistema mais lento de propósito', 'Esconder todas as transações', 'Garantir lucro aos participantes'], 'Com várias cópias, uma alteração isolada é rejeitada.'),
  reg(7, 'Qual destes é um risco tecnológico de ativos registrados em blockchain?', ['Perder a chave de acesso à carteira digital', 'A empresa pagar dividendos', 'O preço subir demais', 'O token ter nome bonito'], 'Sem a chave, você pode perder o acesso ao ativo.'),
  reg(8, 'O registro de transações de uma blockchain costuma ser:', ['Público e difícil de alterar', 'Secreto e fácil de apagar', 'Guardado só em papel', 'Controlado por um único funcionário'], 'Transparência e imutabilidade prática são características centrais.'),
  reg(9, 'Um "contrato inteligente" é:', ['Um programa que executa regras automaticamente na blockchain', 'Um advogado digital', 'Um contrato assinado com caneta especial', 'Um seguro contra perdas'], 'Ele executa o que foi programado, inclusive erros.'),
  reg(10, 'Se um contrato inteligente tiver um erro de programação:', ['O erro pode ser executado e causar perdas', 'A blockchain corrige sozinha', 'O banco central devolve o dinheiro', 'Nada acontece, eles não erram'], 'Código com falha é um risco operacional real.'),

  // ---------------- Carteira ----------------
  cart(1, 'Para que serve a carteira de investimentos?', ['Acompanhar ativos, quantidades, saldos e resultados', 'Escolher automaticamente os melhores investimentos', 'Garantir rentabilidade', 'Guardar só dinheiro em espécie'], 'Ela mostra o que você tem e como está indo.'),
  cart(2, 'Sua carteira tem SR$ 4.000 em renda fixa e SR$ 1.000 em ações. Qual a porcentagem em ações?', ['20%', '25%', '10%', '40%'], '1.000 ÷ 5.000 = 20%.'),
  cart(3, 'O "preço médio" de uma ação na carteira serve para:', ['Saber se você está com lucro ou prejuízo em relação ao que pagou', 'Saber o preço de amanhã', 'Calcular o imposto de renda do vizinho', 'Definir o dividendo'], 'Comparando preço atual × preço médio você vê o resultado.'),
  cart(4, 'Você comprou 10 ações a SR$ 10 e depois 10 a SR$ 20. Qual o preço médio?', ['SR$ 15', 'SR$ 20', 'SR$ 10', 'SR$ 30'], '(100 + 200) ÷ 20 = 15.'),
  cart(5, 'Rebalancear a carteira significa:', ['Ajustar as proporções de volta ao plano definido', 'Vender tudo quando cai', 'Comprar só o que mais subiu', 'Trocar de corretora todo mês'], 'Se ações subiram muito, por exemplo, você ajusta para voltar à divisão escolhida.'),
  cart(6, 'O patrimônio de um investidor é:', ['A soma do que ele tem (dinheiro e investimentos) menos o que deve', 'Só o dinheiro na conta', 'Só o salário do mês', 'O valor do celular'], 'Patrimônio líquido = bens e direitos − dívidas.'),
  cart(7, 'Um extrato com o histórico das operações ajuda a:', ['Conferir compras, vendas, taxas e se nada estranho aconteceu', 'Aumentar os juros', 'Prever o preço da ação', 'Evitar pagar impostos'], 'Acompanhar o histórico é essencial para controle e segurança.'),
  cart(8, 'Sua ação subiu 10% e é 30% da carteira. Quanto isso puxa a carteira toda para cima?', ['3%', '10%', '30%', '0,3%'], '10% × 30% = 3%.'),
  cart(9, 'Na carteira, investimentos em moeda estrangeira são mostrados em SR$. Isso significa que o valor:', ['Muda também com o câmbio', 'Fica fixo', 'Só muda quando você vende', 'Nunca é afetado pelo dólar siliciano'], 'O valor convertido depende da cotação da moeda.'),
  cart(10, 'Qual atitude mostra um bom acompanhamento da carteira?', ['Revisar periodicamente, comparando com seus objetivos', 'Olhar o preço a cada minuto e vender no primeiro susto', 'Nunca olhar', 'Seguir o que viu num vídeo sem conferir'], 'Revisões periódicas com base nos objetivos evitam decisões por impulso.'),

  // ---------------- Riscos ----------------
  risco(1, 'Risco de mercado é:', ['A chance de o preço do ativo cair por oscilações do mercado', 'A chance de a corretora fechar o app', 'O risco de esquecer a senha', 'A taxa cobrada pela bolsa'], 'Preços variam com notícias, juros, humor dos investidores etc.'),
  risco(2, 'Risco de liquidez é:', ['Dificuldade de vender um ativo rápido sem perder valor', 'O risco de o ativo pagar dividendos', 'A chance de a empresa crescer', 'A garantia do FGC'], 'Ativo pouco negociado pode exigir desconto para vender.'),
  risco(3, 'A empresa emissora das suas cotas passou por um escândalo. Que risco é esse?', ['Risco do emissor (ou de crédito, se for dívida)', 'Risco cambial', 'Risco de inflação', 'Nenhum risco'], 'Problemas na empresa afetam o valor da participação.'),
  risco(4, 'Risco operacional pode ser:', ['Um erro de sistema ou de processo que causa prejuízo', 'A subida da Selic', 'Uma notícia boa sobre a empresa', 'O dólar siliciano caindo'], 'Falhas de pessoas, processos ou sistemas.'),
  risco(5, 'Qual relação entre risco e retorno costuma valer?', ['Para buscar retornos maiores, normalmente é preciso aceitar riscos maiores', 'Mais risco sempre dá mais retorno', 'Menos risco sempre dá mais retorno', 'Risco e retorno não têm relação'], 'Retorno maior esperado vem acompanhado de mais incerteza, sem garantia.'),
  risco(6, 'Por que investir o dinheiro da reserva de emergência em ações é perigoso?', ['Porque na hora de precisar as ações podem estar em queda', 'Porque ações são proibidas', 'Porque ações não podem ser vendidas', 'Porque a reserva rende demais'], 'Reserva precisa de segurança e liquidez.'),
  risco(7, 'Volatilidade alta significa que o preço:', ['Oscila muito, para cima e para baixo', 'Só sobe', 'Nunca muda', 'É sempre menor'], 'Volátil = varia bastante e rápido.'),
  risco(8, 'Um ativo caiu 20% em um dia. A atitude mais sensata é:', ['Entender o motivo e lembrar do seu objetivo antes de decidir', 'Vender tudo imediatamente', 'Comprar o dobro sem pensar', 'Pedir dinheiro emprestado para comprar mais'], 'Decisões por pânico costumam ser ruins.'),
  risco(9, 'O risco regulatório é:', ['A chance de mudanças nas leis afetarem o investimento', 'O risco de perder a senha', 'O risco de o preço subir', 'Uma taxa fixa da bolsa'], 'Novas regras podem mudar o valor ou o funcionamento de ativos.'),
  risco(10, 'Rentabilidade passada:', ['Não garante rentabilidade futura', 'Garante o mesmo resultado no próximo ano', 'Garante resultado melhor', 'É sempre igual à inflação'], 'O passado mostra o histórico, não o futuro.'),

  // ---------------- Golpes e segurança ----------------
  golpe(1, '"Invista hoje e ganhe 40% ao mês garantidos!" Isso é:', ['Forte sinal de golpe', 'Uma ótima oportunidade', 'Normal em criptomoedas', 'Garantido pela CVM'], 'Retorno alto e garantido é a marca registrada de golpes.'),
  golpe(2, 'Pirâmide financeira é:', ['Esquema que paga os antigos com o dinheiro dos novos participantes', 'Investimento em imóveis no Egito', 'Fundo regulado pela CVM', 'Um tipo de título público'], 'Quando param de entrar novos, o esquema desaba.'),
  golpe(3, 'Alguém pede sua senha "para liberar o seu investimento". Você deve:', ['Nunca passar a senha', 'Passar, se a pessoa for simpática', 'Passar só pelo WhatsApp', 'Passar metade da senha'], 'Instituições sérias nunca pedem a sua senha.'),
  golpe(4, 'Como verificar se uma empresa pode oferecer investimentos ao público?', ['Consultar os cadastros e alertas da CVM', 'Ver quantos seguidores ela tem', 'Ver se o site é bonito', 'Perguntar ao próprio vendedor'], 'A CVM mantém cadastros de participantes autorizados e alertas.'),
  golpe(5, 'Qual destes é um sinal de alerta em uma oferta de investimento?', ['Pressão para decidir na hora: "só hoje!"', 'Explicação clara dos riscos', 'Documentos registrados', 'Prazo para pensar'], 'Urgência artificial é técnica comum de golpistas.'),
  golpe(6, 'Phishing é:', ['Mensagem falsa que imita uma empresa para roubar dados', 'Um tipo de pescaria esportiva', 'Um investimento em peixes', 'Uma taxa bancária'], 'Desconfie de links e anexos inesperados.'),
  golpe(7, 'Um "influenciador" mostra prints de lucros e vende um curso para ficar rico rápido. O mais prudente é:', ['Desconfiar: prints podem ser falsos e o lucro vem da venda do curso', 'Comprar o curso imediatamente', 'Investir todo o dinheiro na indicação', 'Pedir empréstimo para seguir as dicas'], 'Promessas de enriquecimento rápido merecem desconfiança.'),
  golpe(8, 'Autenticação em duas etapas serve para:', ['Dificultar que outra pessoa entre na sua conta mesmo com a senha', 'Deixar a senha mais curta', 'Aumentar os rendimentos', 'Evitar impostos'], 'Exige um segundo fator, como um código no celular.'),
  golpe(9, 'Recebeu um link "da corretora" pedindo atualização urgente de cadastro. Você deve:', ['Acessar o app ou o site oficial digitando o endereço, sem usar o link', 'Clicar rápido para não perder a conta', 'Responder com seus dados', 'Encaminhar para os amigos'], 'Sempre use os canais oficiais.'),
  golpe(10, 'Um token novo promete que "nunca vai cair". Isso é:', ['Promessa impossível e sinal de alerta', 'Garantido pela tecnologia blockchain', 'Comum em ativos seguros', 'Exigência da CVM'], 'Nenhum ativo de risco pode garantir que não cai.'),

  // ---------------- Diversificação ----------------
  div(1, 'Diversificar investimentos serve para:', ['Reduzir o impacto de um único problema na carteira toda', 'Garantir lucro', 'Eliminar todo risco', 'Pagar menos imposto'], 'Não colocar todos os ovos na mesma cesta.'),
  div(2, 'Qual carteira é mais diversificada?', ['Renda fixa, ETF de ações, FII e um pouco no exterior', '100% em uma única ação', 'Três ações do mesmo setor', 'Tudo em uma só cota de startup'], 'Classes, setores e países diferentes reagem de formas diferentes.'),
  div(3, 'Ter 5 ações, todas de bancos, é diversificar bem?', ['Não muito: um problema no setor bancário afeta todas', 'Sim, 5 já é o suficiente', 'Sim, bancos nunca caem', 'Não, porque bancos são proibidos'], 'Diversificar também é entre setores.'),
  div(4, 'Um ETF de índice ajuda na diversificação porque:', ['Com uma compra você leva uma cesta de várias empresas', 'Garante lucro maior que qualquer ação', 'Não tem nenhum risco', 'Paga juros fixos'], 'Ele replica um índice com muitos ativos.'),
  div(5, 'Investir uma parte no exterior pode diversificar porque:', ['Expõe a outras economias e moedas', 'Elimina o risco cambial', 'Garante retorno em dólar siliciano', 'Dispensa planejamento'], 'Mas traz o risco do câmbio.'),
  div(6, 'Diversificar demais, sem entender o que compra, pode:', ['Dificultar o acompanhamento e gerar custos desnecessários', 'Eliminar todo o risco', 'Garantir o melhor retorno possível', 'Ser exigido por lei'], 'Diversificar com critério, não por quantidade.'),
  div(7, 'Correlação baixa entre dois ativos significa que:', ['Eles nem sempre sobem e caem juntos', 'Eles sempre sobem juntos', 'Um é cópia do outro', 'Os dois pagam o mesmo dividendo'], 'Ativos pouco correlacionados equilibram melhor a carteira.'),
  div(8, 'Na crise, as ações caíram 20% e a renda fixa subiu 2%. Uma carteira 50/50 ficou:', ['−9%', '−20%', '+2%', '−18%'], '0,5 × (−20%) + 0,5 × 2% = −9%.'),
  div(9, 'A diversificação temporal significa:', ['Investir aos poucos, em vários momentos', 'Investir só no fim do ano', 'Vender tudo de uma vez', 'Investir só quando a bolsa sobe'], 'Aportes periódicos diluem o risco de entrar num momento ruim.'),
  div(10, 'Qual frase é verdadeira?', ['Diversificar reduz riscos concentrados, mas não elimina o risco', 'Diversificar garante que nunca haverá perda', 'Diversificar só serve para quem é rico', 'Diversificar é colocar tudo em renda fixa'], 'O risco de mercado geral continua existindo.'),

  // ---------------- Papéis: emissor, custódia, corretora ----------------
  pap(1, 'O emissor de um ativo é:', ['Quem cria o ativo e responde pelo que ele representa', 'Quem guarda o ativo para você', 'Quem compra o ativo na bolsa', 'O aplicativo de notícias'], 'Ex.: a empresa que emite ações ou o banco que emite um CDB.'),
  pap(2, 'Custódia é:', ['A guarda do ativo (ou das chaves de acesso) em nome do investidor', 'Uma taxa de imposto', 'O lucro da empresa', 'O preço de compra'], 'Custodiantes guardam e registram a posse.'),
  pap(3, 'A corretora tem qual papel?', ['Intermediar suas ordens de compra e venda no mercado', 'Garantir o lucro dos clientes', 'Emitir todas as ações da bolsa', 'Definir a Selic'], 'Ela leva sua ordem à bolsa.'),
  pap(4, 'Quem é responsável por organizar a negociação de ações e liquidar as operações?', ['A bolsa de valores', 'A Junta Comercial', 'O Procon', 'O emissor do CDB'], 'A bolsa organiza o pregão e a liquidação.'),
  pap(5, 'O FGC (Fundo Garantidor de Créditos) protege:', ['Alguns investimentos bancários, como CDB e poupança, até um limite', 'Ações que caíram', 'Criptomoedas', 'Qualquer investimento sem limite'], 'Ações e criptos não têm garantia do FGC.'),
  pap(6, 'Em um CDB, quem é o emissor?', ['O banco', 'O governo federal', 'A bolsa de valores', 'A empresa onde você trabalha'], 'O CDB é um empréstimo seu ao banco.'),
  pap(7, 'No Tesouro Direto, você empresta dinheiro para:', ['O governo federal', 'Uma empresa privada', 'Outro investidor', 'A corretora'], 'Títulos públicos são dívida do governo.'),
  pap(8, 'Um "agente fiduciário" ou "escriturador" serve para:', ['Registrar e acompanhar a posse e os direitos dos investidores', 'Fazer propaganda do investimento', 'Garantir lucro', 'Vender o produto na rua'], 'São participantes que dão segurança ao registro.'),
  pap(9, 'Em uma oferta de cotas tokenizadas, quem deve explicar claramente os riscos?', ['O emissor e a plataforma, nos documentos da oferta', 'Ninguém, porque token não tem risco', 'Só o investidor', 'O banco central de outro país'], 'Transparência é obrigação de quem oferta.'),
  pap(10, 'Se a corretora quebrar, suas ações:', ['Continuam suas, pois ficam registradas em seu nome na custódia', 'Somem', 'Viram propriedade da corretora', 'Passam para o governo'], 'A custódia separa o patrimônio do cliente do da corretora.'),

  // ---------------- Fundos, ETFs, FIIs, índices e RSDRs ----------------
  fundos(1, 'Um ETF é:', ['Um fundo negociado na bolsa que costuma replicar um índice', 'Um título do governo', 'Uma conta poupança', 'Um tipo de cartão de crédito'], 'Comprar um ETF é comprar uma cesta.'),
  fundos(2, 'Um FII (fundo imobiliário) gera renda principalmente com:', ['Aluguéis de imóveis como shoppings e galpões', 'Juros do cartão de crédito', 'Venda de carros', 'Multas de trânsito'], 'Os aluguéis são distribuídos aos cotistas.'),
  fundos(3, 'Um índice de bolsa (como o Índice Invest Solara) é:', ['Uma média que mede o desempenho de um grupo de ações', 'Uma ação de uma única empresa', 'Uma taxa de juros', 'Uma moeda'], 'É um termômetro do mercado; investe-se nele via ETF.'),
  fundos(4, 'Um RSDR (DR da República de Solara) permite:', ['Investir em empresa estrangeira pela bolsa local, na moeda local', 'Comprar dólares silicianos sem câmbio', 'Fugir de todos os riscos', 'Receber juros fixos'], 'É um recibo que representa ações de fora.'),
  fundos(5, 'A taxa de administração de um fundo é:', ['Um custo anual cobrado pelo gestor sobre o patrimônio', 'Um bônus pago ao investidor', 'O lucro garantido', 'O preço da cota'], 'Taxas reduzem o retorno líquido.'),
  fundos(6, 'Fundo passivo (como muitos ETFs) busca:', ['Acompanhar um índice, com custos menores', 'Superar o mercado escolhendo ações a dedo', 'Garantir lucro', 'Evitar qualquer queda'], 'Passivo = replicar; ativo = tentar superar.'),
  fundos(7, 'O valor da cota de um FII pode cair se:', ['Os imóveis ficarem vagos e os aluguéis diminuírem', 'O fundo ganhar novos inquilinos', 'Os juros caírem muito', 'O índice subir'], 'Vacância reduz a renda e o valor.'),
  fundos(8, 'O preço de um RSDR acompanha:', ['A ação lá fora e a variação do câmbio', 'Só a Selic', 'Só a inflação local', 'O preço do pão'], 'Se o dólar siliciano sobe, o RSDR tende a subir em moeda local.'),
  fundos(9, 'Comprar uma cota de ETF de 100 empresas significa:', ['Ter uma fração indireta de todas elas', 'Ser dono de 100 empresas inteiras', 'Ter juros garantidos', 'Ser gestor do fundo'], 'Cada cota representa a cesta inteira em pequena proporção.'),
  fundos(10, 'Qual é uma desvantagem possível de fundos com taxas altas?', ['As taxas comem parte do ganho ao longo dos anos', 'Garantem menos risco', 'Não podem ser vendidos', 'Pagam mais dividendos'], 'Custo alto + longo prazo = grande diferença no resultado.'),
];
