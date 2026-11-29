import type { Topic } from './library';

/** Temas novos da Biblioteca: juros no dia a dia, carteira, Ltda × S.A., registro, offshore, investimento nacional e sair do país. */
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
      'Offshore é tudo o que fica “fora da costa”: contas, investimentos ou empresas mantidos em outro país. Ter offshore é legal; o que é ilegal é esconder. No Solara (vida real), desde 2024, os rendimentos de aplicações no exterior e de empresas offshore de pessoas físicas são tributados, em geral a 15% ao ano, e tudo precisa ser declarado no Imposto de Renda; quem tem mais de SD$ 1 milhão lá fora também informa o Banco Central (declaração CBE). Usos legítimos: diversificar em moedas, investir globalmente e organizar patrimônio.',
    analogy: 'Uma offshore é como guardar parte das suas coisas na casa de um parente em outra cidade: pode ser útil, mas a família toda precisa saber o que está lá (declarar).',
    illustration: ['🌊 fora da costa', '🏦 conta/empresa lá fora', '🧾 declarar', '⚖️ legal se transparente'],
    situation: 'Em Portomar (Cidade-Estado de impostos baixos), muitas empresas fictícias têm sede. Por que um país atrai offshores? Quais riscos e regras isso traz?',
    question: { q: 'Ter uma conta ou empresa offshore é:', options: ['Legal, desde que declarada e com os impostos pagos', 'Sempre crime', 'Um jeito garantido de não pagar impostos', 'Proibido para qualquer pessoa'], answer: 0, explanation: 'A ilegalidade está em esconder, não em ter.' },
  },
  {
    id: 'sair-documentos',
    title: 'Sair do país: documentos e planejamento',
    icon: '🛂',
    explanation:
      'Antes de viajar ou morar fora: passaporte válido (com folga de validade), visto quando o país exige, seguro viagem/saúde (alguns países exigem), vacinas, cópias digitais dos documentos e um orçamento com custo de vida, moradia e transporte no destino. Para morar fora, pesquise as regras de residência e trabalho do país e mantenha uma reserva de emergência em moeda local.',
    analogy: 'Sair do país é como uma mudança de casa grande: com checklist, nada fica esquecido.',
    illustration: ['🛂 passaporte e visto', '🩺 seguro', '📋 checklist', '💰 orçamento no destino'],
    situation: 'Monte um orçamento de 1 mês em Fiordelux: moradia, comida, transporte e lazer na moeda local, convertendo pelo câmbio do jogo.',
    question: { q: 'O que geralmente vem ANTES de comprar a passagem para morar fora?', options: ['Ver documentos, visto, seguro e custo de vida', 'Gastar todo o dinheiro em compras', 'Fechar todas as contas sem planejar', 'Nada, é só ir'], answer: 0, explanation: 'Planejamento evita surpresas caras.' },
  },
  {
    id: 'sair-dinheiro',
    title: 'Sair do país: dinheiro, câmbio e cartões',
    icon: '💳',
    explanation:
      'Formas de levar dinheiro: cartão de crédito internacional (prático, mas com IOF e câmbio do dia do fechamento), cartão pré-pago ou conta global em moeda estrangeira (câmbio travado na compra), dinheiro em espécie (risco de perda; valores acima de SD$ 10 mil precisam ser declarados à Receita na saída e na entrada) e remessas por bancos e empresas autorizadas pelo Banco Central. Compare o custo total: câmbio + spread + IOF + tarifas.',
    analogy: 'É como escolher a mala certa: cada uma (cartão, conta global, espécie) tem vantagens e custos diferentes.',
    illustration: ['💳 cartão', '🌐 conta global', '💵 espécie (declarar se > SD$ 10 mil)', '🏦 remessa autorizada'],
    situation: 'No Centro de Câmbio, compare converter tudo de uma vez × aos poucos e veja o efeito do spread.',
    question: { q: 'Antes de escolher como levar dinheiro, o que comparar?', options: ['O custo total: câmbio, spread, IOF e tarifas', 'Só a cor do cartão', 'Só o limite do cartão', 'Nada, são todos iguais'], answer: 0, explanation: 'O custo real soma várias partes.' },
  },
  {
    id: 'sair-residencia-fiscal',
    title: 'Sair do país: residência fiscal e saída definitiva',
    icon: '🏠',
    explanation:
      'Quem se muda de vez precisa cuidar da residência fiscal: no Solara (vida real), é preciso fazer a Comunicação de Saída Definitiva do País e entregar a Declaração de Saída Definitiva à Receita Federal. Assim você deixa de ser tributado como residente e evita pagar imposto duas vezes (alguns países têm acordos para isso). Também é bom avisar bancos e corretoras, rever investimentos e manter um procurador para assuntos no país.',
    analogy: 'Mudar a residência fiscal é como trocar de “endereço oficial” para o governo: se você não avisa, as cartas (e os impostos) continuam chegando na casa antiga.',
    illustration: ['📨 comunicar a saída', '🧾 declaração de saída', '🤝 acordos contra bitributação', '🏦 avisar bancos'],
    situation: 'Se um personagem se mudar para Neo Zéfiro e continuar com ações em Solara, que obrigações ele precisa verificar nos dois países?',
    question: { q: 'Quem se muda definitivamente para outro país deve:', options: ['Comunicar a saída e entregar a declaração de saída definitiva', 'Não avisar ninguém', 'Ignorar os impostos', 'Vender tudo obrigatoriamente'], answer: 0, explanation: 'Formalizar a saída evita cobranças como residente.' },
  },
];
