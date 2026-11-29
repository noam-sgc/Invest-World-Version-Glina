import type { BankQuestion } from './questionTypes';
import { mkQ } from './questionBank1';

const off = mkQ('offshore');
const nac = mkQ('nacional');
const sair = mkQ('intlbasico');

/** Banco de questões — parte 3: offshore, investimento nacional e básico para investimento internacional. */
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

  // ---------------- Básico para Investimento Internacional ----------------
  sair(1, 'Para comprar uma ação cotada em outra moeda, o que você precisa ter antes?', ['Saldo nessa moeda (comprada no Câmbio)', 'Nada, a bolsa converte sozinha sem custo', 'Só um bom palpite', 'Uma conta poupança'], 'Ativos de outros países são pagos na moeda da sua bolsa; por isso o câmbio vem primeiro.'),
  sair(2, 'O resultado de um investimento no exterior depende:', ['Do ativo e da variação da moeda', 'Só do ativo', 'Só da moeda', 'De nenhum dos dois'], 'O risco cambial soma-se ao risco do ativo.'),
  sair(3, 'O que é o spread do câmbio?', ['A diferença entre o preço de compra e o de venda da moeda', 'Um imposto sobre ações', 'O lucro garantido do investidor', 'Um tipo de bolsa'], 'Quem compra paga um pouco mais e quem vende recebe um pouco menos; esse é o custo da casa de câmbio.'),
  sair(4, 'Trocar a moeda e depois voltar para a original custa:', ['O spread duas vezes', 'Nada', 'Só a taxa da corretora', 'Um bônus'], 'Cada troca paga o spread: ida e volta pagam duas vezes.'),
  sair(5, 'Qual é o papel da corretora?', ['Levar suas ordens até a bolsa e intermediar a compra e a venda', 'Garantir que o ativo vai subir', 'Emitir a moeda', 'Cobrar o imposto da bolsa'], 'A corretora é intermediária: ela não garante resultado.'),
  sair(6, 'O que é custódia?', ['A guarda dos ativos, registrada em nome do investidor', 'Uma taxa de câmbio', 'Um tipo de ação', 'Um empréstimo'], 'A custódia registra quem é o dono do ativo.'),
  sair(7, 'O Mercado de Cotas Mundial negocia:', ['Cotas de empresas fechadas de outros países, em moeda estrangeira', 'Apenas ações de grandes bolsas', 'Só moedas', 'Imóveis'], 'Funciona como o mercado de cotas local, mas com moeda estrangeira e liquidez menor.'),
  sair(8, 'Seu patrimônio na moeda da casa fica fixo, mas em outras moedas:', ['Muda quando o câmbio muda', 'Também fica fixo sempre', 'Some', 'Dobra todo mês'], 'A cotação entre moedas oscila; só o número na moeda da casa permanece.'),
  sair(9, 'Como comparar duas formas de investir no exterior?', ['Somando câmbio, spread, taxas e impostos', 'Só pelo nome da corretora', 'Só pelo preço do ativo', 'Pela cor do app'], 'O custo real soma todas as partes.'),
  sair(10, 'Uma corretora que promete lucro garantido no exterior deve ser vista como:', ['Sinal de alerta de golpe', 'Uma ótima oportunidade', 'Uma corretora regulada', 'Sem risco'], 'Nenhum investimento tem lucro garantido; confira se a corretora é regulada.'),
];
