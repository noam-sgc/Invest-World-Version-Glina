import type { BankQuestion } from './questionTypes';
import { mkQ } from './questionBank1';

const off = mkQ('offshore');
const nac = mkQ('nacional');
const sair = mkQ('sairpais');

/** Banco de questões — parte 3: offshore, investimento nacional e básico para sair do país. */
export const BANK_3: BankQuestion[] = [
  // ---------------- Offshore ----------------
  off(1, 'O que significa "offshore"?', ['Ter conta, investimento ou empresa fora do país', 'Um investimento proibido', 'Um tipo de ação nacional', 'Uma taxa da bolsa'], 'Offshore = "fora da costa", em outro país.'),
  off(2, 'Ter uma empresa offshore é:', ['Legal, desde que declarada e com impostos pagos', 'Sempre crime', 'Uma forma garantida de não pagar impostos', 'Permitido só para bancos'], 'A ilegalidade está em esconder.'),
  off(3, 'No Solara (vida real), desde 2024, os rendimentos de aplicações no exterior de pessoas físicas são tributados em geral a:', ['15% ao ano, na declaração anual', '0%, são isentos', '50% ao mês', 'Só quando o dinheiro volta ao país'], 'A Lei 14.754/2023 passou a tributar anualmente, em geral a 15%.'),
  off(4, 'Quem tem mais de SD$ 1 milhão em bens e investimentos no exterior também deve, no Solara:', ['Informar o Banco Central (declaração de Capitais Brasileiros no Exterior)', 'Pedir autorização ao prefeito', 'Fechar as contas lá fora', 'Nada além da carteira de motorista'], 'A declaração CBE é feita ao Banco Central.'),
  off(5, 'Um uso legítimo de uma offshore é:', ['Diversificar investimentos em outras moedas e países', 'Esconder dinheiro da Receita', 'Fugir de dívidas', 'Evitar declarar bens'], 'Organizar e diversificar patrimônio com transparência.'),
  off(6, '"Paraíso fiscal" é:', ['Um país ou território com impostos muito baixos ou nenhum', 'Uma praia com hotéis', 'Um banco público', 'Um tipo de seguro'], 'Por isso atrai empresas offshore; ainda assim, é preciso declarar no país de residência.'),
  off(7, 'Um risco de investir por meio de uma plataforma de outro país é:', ['Ficar fora da proteção e das regras do seu país', 'Ter lucro garantido', 'Não ter risco cambial', 'Pagar menos taxas sempre'], 'Regras e proteção ao investidor variam entre países.'),
  off(8, 'Conta em dólar siliciano mantida em um banco de outro país conta como:', ['Bem no exterior, que precisa ser declarado', 'Dinheiro invisível para o fisco', 'Investimento nacional', 'Poupança do governo'], 'Todo bem no exterior entra na declaração.'),
  off(9, 'Por que muitas empresas internacionais têm sede em cidades como Portomar (no jogo)?', ['Impostos baixos, regras estáveis e acesso a portos e bancos', 'Porque é obrigatório', 'Porque lá não existe risco', 'Porque lá o dólar siliciano não varia'], 'Vantagens fiscais e de logística atraem sedes.'),
  off(10, 'Uma offshore torna o investimento:', ['Nem mais nem menos arriscado por si só: o risco depende dos ativos e do câmbio', 'Livre de riscos', 'Garantido pelo FGC', 'Isento de declarar'], 'A estrutura muda a forma, não o risco dos ativos.'),

  // ---------------- Investimento nacional ----------------
  nac(1, 'Uma vantagem de começar pelo investimento nacional é:', ['Tudo na própria moeda, sem risco de câmbio', 'Lucro garantido', 'Nenhum imposto', 'Não precisar de banco ou corretora'], 'Sem câmbio e com regras conhecidas.'),
  nac(2, 'Qual destes é um título público?', ['Tesouro Selic', 'CDB', 'LCI', 'Debênture'], 'Títulos públicos são do governo (Tesouro).'),
  nac(3, 'LCI e LCA, para pessoa física no Solara, são:', ['Isentas de imposto de renda e cobertas pelo FGC até o limite', 'Ações de bancos', 'Fundos imobiliários', 'Títulos do governo'], 'Financiam imóveis (LCI) e o agronegócio (LCA).'),
  nac(4, 'Uma debênture é:', ['Um título de dívida emitido por uma empresa', 'Uma cota de fundo', 'Um título público', 'Uma ação preferencial'], 'Quem compra empresta dinheiro à empresa.'),
  nac(5, 'O FGC garante CDB e poupança até um limite por CPF e por instituição. Ele NÃO garante:', ['Ações e fundos de investimento', 'Poupança', 'CDB', 'LCI'], 'Ações e fundos não têm garantia do FGC.'),
  nac(6, 'Um ETF da bolsa local que replica o principal índice do país serve para:', ['Investir em uma cesta das maiores empresas com uma só compra', 'Comprar dólares silicianos', 'Garantir renda fixa', 'Evitar impostos'], 'Diversificação simples dentro do país.'),
  nac(7, 'FIIs (fundos imobiliários) distribuem principalmente:', ['Aluguéis recebidos dos imóveis', 'Juros do Tesouro', 'Lucro de bancos', 'Prêmios de loteria'], 'Os aluguéis são repartidos entre os cotistas.'),
  nac(8, 'Para a reserva de emergência, no investimento nacional, costuma-se usar:', ['Renda fixa com liquidez diária e baixo risco', 'Ações de pequenas empresas', 'Cotas de startups', 'Imóveis'], 'Segurança e acesso rápido ao dinheiro.'),
  nac(9, 'O imposto de renda sobre CDB e Tesouro segue a tabela regressiva, que:', ['Diminui a alíquota quanto mais tempo o dinheiro fica aplicado', 'Aumenta com o tempo', 'É sempre zero', 'Depende do banco'], 'De 22,5% (até 180 dias) a 15% (acima de 2 anos).'),
  nac(10, 'Onde ficam registrados os títulos e ações que você compra no país?', ['Na custódia/escrituração em seu nome', 'Na gaveta da corretora', 'No contrato social da empresa', 'Em lugar nenhum'], 'A custódia separa seus ativos dos da corretora.'),

  // ---------------- Básico para sair do país ----------------
  sair(1, 'Antes de comprar a passagem para morar fora, o mais importante é verificar:', ['Documentos, visto, seguro e custo de vida no destino', 'Só o preço da passagem', 'Só o clima', 'Nada, é só ir'], 'Planejamento evita surpresas caras.'),
  sair(2, 'Levar dinheiro em espécie acima de SD$ 10 mil (ou equivalente) ao sair ou entrar no Solara exige:', ['Declarar à Receita Federal', 'Esconder na mala', 'Autorização do banco', 'Nada'], 'Valores acima do limite devem ser declarados.'),
  sair(3, 'Comparando formas de levar dinheiro, o custo total inclui:', ['Câmbio, spread, IOF e tarifas', 'Só o câmbio do dia', 'Só a tarifa do cartão', 'Nada além da passagem'], 'Some todas as partes para comparar.'),
  sair(4, 'Uma conta global ou cartão pré-pago em moeda estrangeira tem a vantagem de:', ['Travar o câmbio no momento da compra da moeda', 'Não ter nenhum custo', 'Render juros altos', 'Dispensar documentos'], 'Você sabe quanto pagou pela moeda.'),
  sair(5, 'Quem se muda definitivamente do Solara deve fazer:', ['A Comunicação e a Declaração de Saída Definitiva do País', 'Nada, basta viajar', 'Um novo CPF', 'Uma conta poupança'], 'Assim deixa de ser tributado como residente.'),
  sair(6, 'Acordos para evitar a bitributação servem para:', ['Evitar pagar imposto duas vezes sobre a mesma renda em dois países', 'Pagar o dobro de imposto', 'Dispensar a declaração', 'Fechar fronteiras'], 'Cada acordo define qual país tributa o quê.'),
  sair(7, 'Morando fora, é recomendado ter uma reserva de emergência:', ['Na moeda do país onde você vive', 'Só na moeda do país de origem', 'Só em criptomoedas', 'Nenhuma'], 'Evita depender do câmbio em uma emergência.'),
  sair(8, 'Seguro viagem ou de saúde no exterior é importante porque:', ['Atendimento médico lá fora pode ser muito caro e alguns países exigem', 'É sempre gratuito', 'Substitui o passaporte', 'Rende juros'], 'Um imprevisto de saúde pode custar uma fortuna.'),
  sair(9, 'Enviar dinheiro para fora deve ser feito por:', ['Bancos e empresas autorizadas pelo Banco Central', 'Qualquer pessoa que ofereça câmbio na rua', 'Mensagem de aplicativo de desconhecidos', 'Envelope pelo correio'], 'Instituições autorizadas são seguras e registram a operação.'),
  sair(10, 'Ao se mudar, o que fazer com os investimentos no país de origem?', ['Revisar, avisar bancos e corretoras e verificar regras e impostos', 'Esquecer deles', 'Vender tudo obrigatoriamente', 'Deixar sem declarar'], 'Alguns investimentos têm regras diferentes para não residentes.'),
];
