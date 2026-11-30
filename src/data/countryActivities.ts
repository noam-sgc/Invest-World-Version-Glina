import type { GameState } from '../store/game';
import { ASSET_MAP } from './assets';
import { COUNTRY_MAP, type CountryId } from './countries';
import { localRateOf } from '../store/game';

/**
 * Atividades por país. Duas famílias, separadas de propósito:
 *  - NACIONAIS: acontecem na república que a pessoa escolheu como casa (moldadas pelos dados dela);
 *  - INTERNACIONAIS: cada país do exterior tem as suas próprias atividades, com tema, decisão e missão diferentes.
 */
export interface ActivityOption {
  text: string;
  /** consequência dessa escolha, no contexto do país */
  result: string;
  best?: boolean;
}

export interface Activity {
  id: string;
  country: CountryId;
  scope: 'casa' | 'fora';
  kind: 'cenario' | 'precos' | 'missao';
  icon: string;
  title: string;
  intro: string;
  /** cenário: pergunta e opções (a melhor dá o XP completo) */
  question?: string;
  options?: ActivityOption[];
  /** missão aplicada: o que fazer e como o jogo confere */
  todo?: string;
  app?: 'bolsaint' | 'bolsa' | 'empresa' | 'cambio' | 'tesouro' | 'cotasint';
  check?: (s: GameState) => boolean;
  lesson: string;
  xp: number;
}

type Scen = Omit<Activity, 'id' | 'country' | 'scope' | 'kind'>;
type Mission = Scen;

const co = (s: GameState, id: CountryId, segment?: string) =>
  [s.company, ...(s.otherCompanies ?? [])].some((c) => !!c && c.bornIn === id && (!segment || c.segment === segment));
const holds = (s: GameState, market: string) => Object.keys(s.positions).some((id) => ASSET_MAP[id]?.market === market);

// ---------------------------------------------------------------------------------------------
// Atividades do EXTERIOR: duas por país (um cenário e uma missão); a terceira, de preços, é gerada com o câmbio do dia.
// ---------------------------------------------------------------------------------------------
const CENARIO: Record<CountryId, Scen> = {
  solara: {
    icon: '🌾', title: 'Safra, dólar e exportação', xp: 40,
    intro: 'Em Porto Solar, uma exportadora de grãos conta que vende para o exterior em dólar siliciano, mas paga os agricultores em reais solarios.',
    question: 'O dólar siliciano sobe forte. O que costuma acontecer com a exportadora?',
    options: [
      { text: 'Ganha mais: recebe em dólar e converte para mais reais solarios', best: true, result: 'Isso! O mesmo dólar vira mais moeda local, e a margem melhora. Por isso agronegócio costuma subir com o câmbio.' },
      { text: 'Perde, porque o dólar caro afasta os clientes', result: 'Quase: o dólar caro pode encarecer o produto lá fora, mas para quem recebe em dólar o efeito sobre o caixa é positivo.' },
      { text: 'Nada muda, câmbio não afeta empresas', result: 'Afeta, sim: receita e custos em moedas diferentes mudam o resultado quando a cotação se move.' },
    ],
    lesson: 'Empresas que vendem para fora e pagam custos em moeda local se beneficiam quando a moeda estrangeira sobe; as que importam insumos sofrem.',
  },
  techvania: {
    icon: '🤖', title: 'A startup da moda em Nova Silício', xp: 40,
    intro: 'Em Nova Silício todo mundo fala de uma startup de inteligência artificial que dobrou de valor em um mês. Um amigo manda você colocar tudo nela.',
    question: 'O que um(a) investidor(a) prudente faz?',
    options: [
      { text: 'Coloca toda a poupança nela, antes que o preço suba mais', result: 'Cuidado: concentração em um só ativo, ainda por cima depois de uma alta forte, é a receita para perdas grandes.' },
      { text: 'Separa uma fatia pequena (cotas tokenizadas, por exemplo) e mantém o resto diversificado', best: true, result: 'Boa! Em setores de alta volatilidade, uma fatia pequena deixa você participar sem arriscar o patrimônio todo.' },
      { text: 'Só compra quando o preço cair 50%', result: 'Esperar ajuda, mas “tempo certo” não é garantido: o plano precisa de limite de risco, não de adivinhação.' },
    ],
    lesson: 'Tecnologia cresce rápido e oscila muito: participe com uma fatia pequena e planejada, não com tudo.',
  },
  valorum: {
    icon: '🏛️', title: 'O banco que “garante” 12%', xp: 40,
    intro: 'Em Capital Valor, onde os juros são baixos, um panfleto oferece 12% ao mês “garantidos” por uma financeira que ninguém conhece.',
    question: 'Qual é a melhor atitude?',
    options: [
      { text: 'Aplicar: 12% é muito mais que o banco tradicional', result: 'Esse é o clássico sinal de golpe: retorno muito acima do mercado e “garantido”. O risco de perder tudo é enorme.' },
      { text: 'Desconfiar, conferir se a instituição é regulada e preferir títulos públicos ou bancos conhecidos', best: true, result: 'Exato! Retorno muito alto com garantia total não existe. Confira o registro da instituição no regulador.' },
      { text: 'Aplicar só um pouco para testar', result: 'Mesmo “só um pouco” pode virar prejuízo e ainda dar acesso aos seus dados. Melhor não entrar.' },
    ],
    lesson: 'Em mercados maduros e de juros baixos, promessas de retorno enorme e garantido quase sempre são golpe.',
  },
  montesul: {
    icon: '⛏️', title: 'Mina, ferrovia e o preço do minério', xp: 40,
    intro: 'Em Ferrovale, a economia gira em torno de mineração e ferrovias. O preço do minério despencou 30% depois de uma crise no exterior.',
    question: 'Como isso costuma afetar quem investe em mineradoras?',
    options: [
      { text: 'As ações caem, porque a receita depende do preço do minério', best: true, result: 'Certo. Empresas de commodities sobem e descem com o preço do que vendem, e isso é difícil de controlar.' },
      { text: 'As ações sobem, pois fica mais barato produzir', result: 'O custo de produção não cai por causa do preço de venda. O que cai é a receita.' },
      { text: 'Não afeta, mineradoras sempre dão lucro', result: 'Nenhum setor dá lucro sempre; commodities são cíclicas.' },
    ],
    lesson: 'Setores de commodities são cíclicos: bons dividendos em alta, sustos em baixa. Diversificar entre setores protege.',
  },
  coral: {
    icon: '🏝️', title: 'Temporada baixa na Baía Azul', xp: 40,
    intro: 'Nas Ilhas Coral, o turismo é a principal renda. Passou a alta temporada e as pousadas ficaram vazias por meses; o dono de uma pousada pede conselho.',
    question: 'O que ajuda um negócio sazonal a sobreviver?',
    options: [
      { text: 'Gastar todo o lucro da alta temporada, afinal o dinheiro vai voltar', result: 'Perigoso: sem reserva, a temporada baixa vira crise.' },
      { text: 'Guardar parte do lucro como capital de giro para a temporada baixa', best: true, result: 'Isso! Negócios sazonais precisam de reserva para cobrir meses fracos.' },
      { text: 'Aumentar muito os preços na temporada baixa', result: 'Com pouca procura, preço alto espanta o resto dos clientes.' },
    ],
    lesson: 'Receita sazonal exige reserva: planeje o caixa para os meses fracos.',
  },
  nippora: {
    icon: '🤖', title: 'Robôs, exportação e o iene zefírio forte', xp: 40,
    intro: 'Em Neo Zéfiro, uma fábrica de robôs vende quase tudo para fora. O iene zefírio se valorizou 10% neste ano.',
    question: 'Qual é o efeito mais provável para a fábrica?',
    options: [
      { text: 'Seus robôs ficam mais caros lá fora, o que pode reduzir as vendas ou a margem', best: true, result: 'Correto. Moeda forte encarece exportação: ou a empresa perde vendas, ou aceita ganhar menos por unidade.' },
      { text: 'Seus robôs ficam mais baratos lá fora, e as vendas explodem', result: 'É o contrário: moeda mais forte deixa o produto mais caro para o comprador estrangeiro.' },
      { text: 'Nada muda, o câmbio só afeta turistas', result: 'Afeta exportadoras e importadoras em cheio.' },
    ],
    lesson: 'Exportadoras preferem moeda local mais fraca; importadoras, mais forte.',
  },
  aurora: {
    icon: '❄️', title: 'O fundo soberano de Fiordelux', xp: 40,
    intro: 'Aurora ganha muito com energia renovável e guarda parte da receita num fundo soberano para as próximas gerações.',
    question: 'Por que um país (ou uma pessoa) poupa em tempos bons?',
    options: [
      { text: 'Para ter reserva quando a renda cair e investir no longo prazo', best: true, result: 'Isso. Poupar na fase boa suaviza as fases ruins, e os juros compostos trabalham a seu favor.' },
      { text: 'Porque poupar é obrigatório por lei em todo lugar', result: 'Não é obrigatório: é uma escolha de planejamento.' },
      { text: 'Para gastar tudo logo depois', result: 'O objetivo de reserva é justamente não gastar tudo.' },
    ],
    lesson: 'Reserva e investimento de longo prazo transformam renda boa de hoje em segurança amanhã.',
  },
  dunaria: {
    icon: '🏜️', title: 'Petróleo hoje, sol amanhã', xp: 40,
    intro: 'No Oásis Dourado, a renda vem do petróleo, mas o governo investe em energia solar e turismo, porque o petróleo um dia acaba.',
    question: 'O que isso ensina sobre o seu patrimônio?',
    options: [
      { text: 'Depender de uma única fonte de renda é arriscado; vale diversificar', best: true, result: 'Perfeito. Diversificar fontes reduz o risco de um setor secar.' },
      { text: 'Quem tem petróleo nunca precisa se preocupar', result: 'Todo recurso muda de preço e pode se esgotar.' },
      { text: 'Diversificar só serve para quem é rico', result: 'Serve para qualquer pessoa, em qualquer escala.' },
    ],
    lesson: 'Diversifique fontes de renda e de investimento: o que rende hoje pode não render amanhã.',
  },
  verdejo: {
    icon: '🌳', title: 'Crédito de carbono em Rio Esmeralda', xp: 40,
    intro: 'Uma cooperativa de Rio Esmeralda preserva a floresta e vende créditos de carbono. Ela convida moradores a comprar cotas para financiar novos projetos.',
    question: 'Antes de comprar cotas da cooperativa, o que checar?',
    options: [
      { text: 'Quem é o emissor, quantas cotas existem, como se vende depois e quais os riscos', best: true, result: 'Isso! Antes de comprar, entenda emissor, liquidez e riscos: ser “do bem” não elimina o risco.' },
      { text: 'Só se a causa é boa, o resto não importa', result: 'Boa causa não garante bom retorno. Confira os números.' },
      { text: 'Só o preço da cota', result: 'O preço é só uma parte: liquidez e quem responde pela empresa também contam.' },
    ],
    lesson: 'Investimento sustentável continua sendo investimento: avalie emissor, liquidez e risco.',
  },
  portomar: {
    icon: '⚓', title: 'Porto aberto, câmbio aberto', xp: 40,
    intro: 'Portomar é um centro de comércio exterior. Um importador compra equipamentos pagando em dólar portomarino, mas vende na moeda local do seu cliente.',
    question: 'Qual é o risco que ele corre?',
    options: [
      { text: 'Risco cambial: se a moeda de pagamento sobe antes da venda, a margem some', best: true, result: 'Exato. É o descasamento de moedas entre custo e receita.' },
      { text: 'Nenhum, comércio exterior não tem risco', result: 'Tem vários: câmbio, prazo, transporte, impostos.' },
      { text: 'Só o risco de o navio atrasar', result: 'Atraso é um risco, mas o câmbio costuma pesar mais.' },
    ],
    lesson: 'Quem paga numa moeda e recebe em outra corre risco cambial e pode se proteger fixando preços ou o câmbio.',
  },
  estepia: {
    icon: '🌾', title: 'Juros altos e câmbio instável em Trigal', xp: 40,
    intro: 'Em Trigal, os juros são altos para atrair investidores, mas o rublo estepário oscila muito: num mês cai 8%, no outro sobe 6%.',
    question: 'O que um(a) investidor(a) estrangeiro(a) precisa pesar?',
    options: [
      { text: 'Se o juro alto compensa o risco de perder no câmbio', best: true, result: 'Certo! Juro alto vem junto com risco: o ganho precisa compensar a oscilação da moeda.' },
      { text: 'Só o juro: quanto maior, melhor', result: 'Juro alto sem olhar o câmbio pode virar prejuízo quando você converte de volta.' },
      { text: 'Só o câmbio de hoje', result: 'O câmbio muda: o que importa é o conjunto, no prazo do seu investimento.' },
    ],
    lesson: 'Retorno e risco andam juntos: juros altos em moeda instável exigem cálculo do efeito cambial.',
  },
  lunaria: {
    icon: '🚀', title: 'Satélites, tokens e muito risco', xp: 40,
    intro: 'Em Porto Lunar, startups de satélites lançam cotas tokenizadas. A promessa é grande, mas quase nenhuma tem lucro ainda.',
    question: 'Como lidar com um mercado de risco muito alto?',
    options: [
      { text: 'Usar só uma fatia pequena do patrimônio, que você aceitaria perder', best: true, result: 'Isso! Capital de risco é para a parte do patrimônio que suporta perdas.' },
      { text: 'Usar a reserva de emergência, para render mais', result: 'Reserva de emergência precisa de segurança e liquidez, não de risco alto.' },
      { text: 'Seguir o hype, quem chegou primeiro ganha', result: 'Hype não é análise: muitos que “chegam primeiro” também perdem.' },
    ],
    lesson: 'Em mercados de alto risco, limite o valor e nunca use a reserva de emergência.',
  },
};

const MISSAO: Record<CountryId, Mission> = {
  solara: { icon: '🌽', title: 'Compre uma exportadora de grãos', intro: 'Quem investe em Solara pode comprar uma empresa do agronegócio exportador.', todo: 'No IW Investimentos (mercado local), compre 1 ação da SLC Agrisol (AGRO3).', app: 'bolsa', check: (s) => !!s.positions['AGRO3'], lesson: 'Exportadoras sentem o câmbio e o clima: acompanhe as notícias.', xp: 50 },
  techvania: { icon: '💠', title: 'Entre na bolsa de tecnologia', intro: 'Techvânia tem a bolsa de tecnologia (BTT) e a bolsa tradicional (BCN).', todo: 'Na Bolsa Mundial, compre 1 ativo de Techvânia (precisa antes de dólar siliciano, comprado no Câmbio).', app: 'bolsaint', check: (s) => holds(s, 'EUA'), lesson: 'Cada bolsa tem a sua moeda: o câmbio vem antes da compra.', xp: 60 },
  valorum: { icon: '🏛️', title: 'Um ativo de baixo risco em Valorum', intro: 'Valorum tem bolsa tradicional, com luxo, energia e bancos.', todo: 'Na Bolsa Mundial, compre 1 ativo de Valorum ou Aurora (precisa de euro valoriano ou libra boreal).', app: 'bolsaint', check: (s) => holds(s, 'EUROPA'), lesson: 'Mercados maduros oscilam menos, mas ainda têm risco cambial.', xp: 60 },
  montesul: { icon: '🏭', title: 'Abra uma indústria em Ferrovale', intro: 'Ferrovale é industrial: que tal abrir um negócio de lá?', todo: 'Estando em Ferrovale, crie uma empresa no segmento “Outro (você inventa)” (ex.: peças industriais).', app: 'empresa', check: (s) => co(s, 'montesul', 'outro'), lesson: 'Ter um negócio onde a economia é forte no seu setor ajuda a vender.', xp: 60 },
  coral: { icon: '🏖️', title: 'Abra um negócio de turismo na Baía Azul', intro: 'Turismo e serviços são a força das Ilhas Coral.', todo: 'Estando na Baía Azul, crie uma empresa de Serviços (ex.: passeios).', app: 'empresa', check: (s) => co(s, 'coral', 'servicos'), lesson: 'Negócios sazonais precisam de reserva para a temporada baixa.', xp: 60 },
  nippora: { icon: '🗾', title: 'Ações de uma exportadora de Zefíria', intro: 'Neo Zéfiro tem robótica e automóveis.', todo: 'Na Bolsa Mundial, compre 1 ativo de Zefíria (precisa de iene zefírio).', app: 'bolsaint', check: (s) => holds(s, 'ASIA'), lesson: 'Exportadoras sofrem com moeda forte e ganham com moeda fraca.', xp: 60 },
  aurora: { icon: '🏦', title: 'O banco de Fiordelux', intro: 'Fiordelux tem bancos estáveis, de baixo risco.', todo: 'Na Bolsa Mundial, compre 1 ação do Barclaris Bank (FRDB) (precisa de libra boreal).', app: 'bolsaint', check: (s) => !!s.positions['UKBK'], lesson: 'Bancos estáveis pagam dividendos, mas dependem dos juros.', xp: 60 },
  dunaria: { icon: '🏗️', title: 'Um terreno no Oásis', intro: 'Imóveis de turismo e logística valorizam em Dunária.', todo: 'Compre um terreno (lote vazio) na Cidade do Dinheiro: imóvel é investimento de longo prazo e baixa liquidez.', app: 'empresa', check: (s) => (s.ownedLots ?? []).length > 0, lesson: 'Imóveis podem valorizar, mas são difíceis de vender rápido (pouca liquidez).', xp: 60 },
  verdejo: { icon: '🌱', title: 'Um negócio sustentável em Rio Esmeralda', intro: 'Bioeconomia e alimentos movem Verdejo.', todo: 'Estando em Rio Esmeralda, crie uma empresa Sustentável (ex.: sabonete natural).', app: 'empresa', check: (s) => co(s, 'verdejo', 'sustentavel'), lesson: 'Sustentabilidade também precisa de preço, custo e margem certos.', xp: 60 },
  portomar: { icon: '💱', title: 'Faça um câmbio no porto', intro: 'Portomar vive do comércio e do câmbio.', todo: 'No Câmbio, troque parte do seu saldo por outra moeda.', app: 'cambio', check: (s) => Object.values(s.fxBalance).some((v) => v > 0.0001), lesson: 'Todo câmbio paga spread: compare antes de trocar.', xp: 50 },
  estepia: { icon: '📈', title: 'Renda fixa de juro alto', intro: 'Em Trigal os juros são altos, e os riscos também.', todo: 'No Tesouro, aplique em um título de renda fixa (ex.: Tesouro Prefixado).', app: 'tesouro', check: (s) => s.fixedIncome.length > 0, lesson: 'Compare taxa, prazo e risco; juros altos pedem atenção.', xp: 50 },
  lunaria: { icon: '🛰️', title: 'Uma fatia pequena de risco', intro: 'Lunária é o país das startups de satélites e tokens.', todo: 'Nas Cotas Mundiais, compre 1 cota de uma empresa estrangeira (precisa da moeda dela).', app: 'cotasint', check: (s) => s.cotaHoldings.some((h) => !!h.currency), lesson: 'Cotas de empresas fechadas têm menos liquidez e mais risco.', xp: 60 },
};

// Produtos locais para a atividade de comparação de preços (preço local de referência, em moeda local)
const PRODUTO: Record<CountryId, { nome: string; local: number; casa: string; casaPreco: number }> = {
  solara: { nome: 'um saco de café de 1 kg', local: 28, casa: 'um café de 1 kg', casaPreco: 28 },
  techvania: { nome: 'um fone com assistente de IA', local: 180, casa: 'um fone simples', casaPreco: 150 },
  valorum: { nome: 'um queijo curado de 500 g', local: 22, casa: 'um queijo de 500 g', casaPreco: 24 },
  montesul: { nome: 'uma ferramenta industrial', local: 90, casa: 'uma ferramenta equivalente', casaPreco: 70 },
  coral: { nome: 'um passeio de barco de 2 horas', local: 60, casa: 'um passeio de barco de 2 horas', casaPreco: 55 },
  nippora: { nome: 'um robô de brinquedo', local: 4200, casa: 'um robô de brinquedo', casaPreco: 80 },
  aurora: { nome: 'um casaco térmico', local: 95, casa: 'um casaco térmico', casaPreco: 100 },
  dunaria: { nome: 'uma garrafa de óleo de oliva de 1 l', local: 40, casa: 'um óleo de oliva de 1 l', casaPreco: 45 },
  verdejo: { nome: 'uma cesta orgânica semanal', local: 35, casa: 'uma cesta orgânica', casaPreco: 40 },
  portomar: { nome: 'um container de acessórios (lote)', local: 70, casa: 'um lote de acessórios', casaPreco: 60 },
  estepia: { nome: 'um saco de farinha de 5 kg', local: 380, casa: 'uma farinha de 5 kg', casaPreco: 32 },
  lunaria: { nome: 'um kit de satélite educativo', local: 120, casa: 'um kit educativo', casaPreco: 140 },
};

export interface PriceCompare {
  produto: string;
  localPrice: number;
  homePrice: number;
  /** preço local convertido para a moeda da casa */
  localInHome: number;
  cheaper: 'aqui' | 'casa' | 'igual';
}

/** Exercício numérico gerado com o câmbio do dia: o produto custa quanto aqui × na sua casa? */
export function priceExercise(s: GameState, id: CountryId): PriceCompare {
  const home = s.homeCountry ?? 'solara';
  const p = PRODUTO[id];
  const rl = localRateOf(s, id); // SR$ por 1 unidade da moeda do país
  const rh = localRateOf(s, home); // SR$ por 1 unidade da moeda da casa
  const localInHome = (p.local * rl) / rh;
  const homeP = p.casaPreco;
  const cheaper = Math.abs(localInHome - homeP) / homeP < 0.03 ? 'igual' : localInHome < homeP ? 'aqui' : 'casa';
  return { produto: p.nome, localPrice: p.local, homePrice: homeP, localInHome, cheaper };
}

export const FOREIGN_IDS: CountryId[] = (Object.keys(CENARIO) as CountryId[]);

/** Atividades de um país do EXTERIOR (3: cenário, preços, missão). */
export function foreignActivities(id: CountryId): Activity[] {
  const c = COUNTRY_MAP[id];
  return [
    { id: `${id}:cenario`, country: id, scope: 'fora', kind: 'cenario', ...CENARIO[id] },
    {
      id: `${id}:precos`, country: id, scope: 'fora', kind: 'precos', icon: '🛒', title: `Quanto custa em ${c.city}?`, xp: 40,
      intro: `Em ${c.city} a moeda é o ${c.currency}. Compare um produto local com o mesmo tipo de produto na sua casa, já convertendo pela cotação de hoje.`,
      lesson: 'Para comparar preços entre países, converta tudo para a mesma moeda (a da sua casa) e lembre do spread.',
    },
    { id: `${id}:missao`, country: id, scope: 'fora', kind: 'missao', ...MISSAO[id] },
  ];
}

// ---------------------------------------------------------------------------------------------
// Atividades NACIONAIS: moldadas pela república de casa
// ---------------------------------------------------------------------------------------------
export function nationalActivities(home: CountryId, s: GameState): Activity[] {
  const c = COUNTRY_MAP[home];
  const [s1, s2] = c.sectors;
  const selic = s.market.selic;
  const infl = s.market.inflation;
  const poup = selic * 0.7;
  return [
    {
      id: `${home}:n-reserva`, country: home, scope: 'casa', kind: 'cenario', icon: '🛟', title: 'Onde guardar a reserva?', xp: 40,
      intro: `Em ${c.name}, a Selic fictícia está em ${selic.toFixed(2)}% ao ano e a inflação em ${infl.toFixed(2)}%. Você quer montar a reserva de emergência.`,
      question: 'Qual destino faz mais sentido para a reserva?',
      options: [
        { text: `Dinheiro parado em casa (perde ${infl.toFixed(1)}% de poder de compra por ano)`, result: 'Parado, o dinheiro perde valor com a inflação. Reserva precisa de segurança E de liquidez, mas pode render.' },
        { text: `Poupança (rende cerca de ${poup.toFixed(1)}% ao ano no jogo)`, result: 'Segura e líquida, mas costuma render menos que o Tesouro Selic.' },
        { text: `Tesouro Selic (rende cerca de ${selic.toFixed(1)}% ao ano, com liquidez diária)`, best: true, result: 'Isso! Para reserva, o Tesouro Selic é seguro, líquido e acompanha a taxa básica de juros.' },
      ],
      lesson: 'Reserva de emergência: segurança e liquidez primeiro; entre as opções seguras, escolha a que mais rende.',
    },
    {
      id: `${home}:n-setor`, country: home, scope: 'casa', kind: 'cenario', icon: '🧺', title: `A força de ${c.name}: ${s1} e ${s2}`, xp: 40,
      intro: `A economia de ${c.name} é forte em ${s1} e ${s2}. Você tem dinheiro para investir no mercado local.`,
      question: 'Qual estratégia reduz mais o risco?',
      options: [
        { text: `Colocar tudo em ${s1}, porque é o setor mais forte do país`, result: 'Setor forte não é setor sem risco: se ele cair, o patrimônio todo cai junto.' },
        { text: `Dividir entre ${s1}, ${s2} e renda fixa, de acordo com o seu perfil`, best: true, result: 'Perfeito. Diversificar entre setores e tipos de ativo reduz o risco de um único tropeço.' },
        { text: 'Investir só no que viu nas redes sociais', result: 'Modismo não é análise. Entenda o que compra.' },
      ],
      lesson: 'Diversificar entre setores e entre renda fixa e variável é a defesa mais simples contra o risco.',
    },
    {
      id: `${home}:n-importados`, country: home, scope: 'casa', kind: 'cenario', icon: '📦', title: 'Dólar siliciano sobe, preço dos importados também', xp: 40,
      intro: `Em ${c.city}, os preços de aparelhos importados sobem sempre que o dólar siliciano se valoriza.`,
      question: 'Por que isso acontece?',
      options: [
        { text: 'O importador paga em dólar siliciano: com a moeda local mais fraca, precisa de mais moeda local por dólar', best: true, result: 'Isso! O custo do produto em moeda estrangeira vira mais moeda local, e o preço final sobe.' },
        { text: 'Porque as lojas decidem aumentar sem motivo', result: 'Há motivo: o custo do importador mudou.' },
        { text: 'Porque a inflação baixou', result: 'A causa aqui é o câmbio, não a inflação do dia.' },
      ],
      lesson: 'Câmbio mais alto encarece os importados e pode pressionar a inflação.',
    },
    {
      id: `${home}:n-empresa`, country: home, scope: 'casa', kind: 'missao', icon: '🏢', title: `Abra um negócio em ${c.city}`, xp: 60,
      intro: `Empreender em casa é a forma mais direta de participar da economia de ${c.name}.`,
      todo: `Estando em ${c.city}, crie uma empresa (qualquer segmento).`,
      app: 'empresa',
      check: (st) => co(st, home),
      lesson: 'Um negócio tem custo, preço e margem: acompanhe o caixa e o estoque.',
    },
    {
      id: `${home}:n-bolsa`, country: home, scope: 'casa', kind: 'missao', icon: '📊', title: 'Invista no mercado local', xp: 50,
      intro: `A bolsa de ${c.name} reúne as maiores empresas do país.`,
      todo: 'No IW Investimentos, compre 1 ação ou ETF do mercado local.',
      app: 'bolsa',
      check: (st) => holds(st, 'BR'),
      lesson: 'Comprar uma ação é virar sócio(a): você participa do lucro e do prejuízo.',
    },
  ];
}

/** Nome do produto equivalente na casa (para o texto da comparação de preços). */
export const homeProductName = (id: CountryId) => PRODUTO[id].casa;

/** Atividades do país onde a pessoa está agora (nacionais em casa, internacionais fora). */
export function activitiesHere(s: GameState): Activity[] {
  const home = (s.homeCountry ?? 'solara') as CountryId;
  if (s.country === home) return nationalActivities(home, s);
  return s.track === 'internacional' ? foreignActivities(s.country as CountryId) : [];
}

/** Todas as atividades possíveis (para conferir as missões automáticas). */
export function allActivities(s: GameState): Activity[] {
  const home = (s.homeCountry ?? 'solara') as CountryId;
  return [...nationalActivities(home, s), ...(s.track === 'internacional' ? FOREIGN_IDS.filter((x) => x !== home).flatMap(foreignActivities) : [])];
}
