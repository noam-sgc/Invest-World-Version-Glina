import type { GameState } from '../store/game';
import { ASSET_MAP } from './assets';
import { COUNTRY_MAP, type CountryId } from './countries';
import { nationRate } from '../store/game';
import { CITIES } from './worldAtlas';
import { currentNation, homeNationOf, NATIONS, type Nation } from './places';

/** chave do lugar: o id do país-base ou "n:" + nome da nação */
export const placeKey = (n: Nation) => n.hub ?? `n:${n.name}`;
export const nationByKey = (k: string): Nation => (k.startsWith('n:') ? NATIONS[k.slice(2)] : Object.values(NATIONS).find((n) => n.hub === k) ?? NATIONS['República de Solara']);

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
  /** chave do lugar (ver placeKey) */
  country: string;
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

const co = (s: GameState, key: string, segment?: string) => {
  const n = nationByKey(key);
  return [s.company, ...(s.otherCompanies ?? [])].some((c) => !!c && (c.bornIn === n.name || c.bornIn === n.hub) && (!segment || c.segment === segment));
};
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
  techvania: { icon: '💠', title: 'Entre na bolsa de tecnologia', intro: 'Techvânia tem a bolsa de tecnologia (BTT) e a bolsa tradicional (BCN).', todo: 'Na Bolsa Mundial, compre 1 ativo de Techvânia (se o dólar siliciano não for a sua moeda local, compre-o antes no Câmbio).', app: 'bolsaint', check: (s) => holds(s, 'EUA'), lesson: 'Cada bolsa tem a sua moeda: o câmbio vem antes da compra.', xp: 60 },
  valorum: { icon: '🏛️', title: 'Um ativo de baixo risco em Valorum', intro: 'Valorum tem bolsa tradicional, com luxo, energia e bancos.', todo: 'Na Bolsa Mundial, compre 1 ativo de Valorum ou Aurora (se não for a sua moeda local, compre a moeda antes no Câmbio).', app: 'bolsaint', check: (s) => holds(s, 'EUROPA'), lesson: 'Mercados maduros oscilam menos, mas ainda têm risco cambial.', xp: 60 },
  montesul: { icon: '🏭', title: 'Abra uma indústria em Ferrovale', intro: 'Ferrovale é industrial: que tal abrir um negócio de lá?', todo: 'Estando em Ferrovale, crie uma empresa no segmento “Outro (você inventa)” (ex.: peças industriais).', app: 'empresa', check: (s) => co(s, 'montesul', 'outro'), lesson: 'Ter um negócio onde a economia é forte no seu setor ajuda a vender.', xp: 60 },
  coral: { icon: '🏖️', title: 'Abra um negócio de turismo na Baía Azul', intro: 'Turismo e serviços são a força das Ilhas Coral.', todo: 'Estando na Baía Azul, crie uma empresa de Serviços (ex.: passeios).', app: 'empresa', check: (s) => co(s, 'coral', 'servicos'), lesson: 'Negócios sazonais precisam de reserva para a temporada baixa.', xp: 60 },
  nippora: { icon: '🗾', title: 'Ações de uma exportadora de Zefíria', intro: 'Neo Zéfiro tem robótica e automóveis.', todo: 'Na Bolsa Mundial, compre 1 ativo de Zefíria (se não for a sua moeda local, compre o iene antes no Câmbio).', app: 'bolsaint', check: (s) => holds(s, 'ASIA'), lesson: 'Exportadoras sofrem com moeda forte e ganham com moeda fraca.', xp: 60 },
  aurora: { icon: '🏦', title: 'O banco de Fiordelux', intro: 'Fiordelux tem bancos estáveis, de baixo risco.', todo: 'Na Bolsa Mundial, compre 1 ação do Barclaris Bank (FRDB) (se não for a sua moeda local, compre a libra antes no Câmbio).', app: 'bolsaint', check: (s) => !!s.positions['UKBK'], lesson: 'Bancos estáveis pagam dividendos, mas dependem dos juros.', xp: 60 },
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

const hashStr = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 11);

/** Exercício numérico gerado com o câmbio do dia: o produto custa quanto aqui × na sua casa? */
export function priceExercise(s: GameState, key: string): PriceCompare {
  const here = nationByKey(key);
  const home = homeNationOf(s);
  const p = PRODUTO[here.theme];
  const rl = nationRate(s, here); // SR$ por 1 unidade da moeda do país
  const rh = nationRate(s, home); // SR$ por 1 unidade da moeda da casa
  // preço local de referência: nos países-base é fixo; nas outras nações segue o preço da casa convertido, com uma diferença própria
  const local = here.hub ? p.local : Math.max(1, Math.round(((p.casaPreco * (home.base || 1)) / (here.base || 1)) * (0.8 + (hashStr(here.name) % 50) / 100) * (p.casaPreco < 20 ? 10 : 1)) / (p.casaPreco < 20 ? 10 : 1));
  const localInHome = (local * rl) / rh;
  const homeP = p.casaPreco;
  const cheaper = Math.abs(localInHome - homeP) / homeP < 0.03 ? 'igual' : localInHome < homeP ? 'aqui' : 'casa';
  return { produto: p.nome, localPrice: local, homePrice: homeP, localInHome, cheaper };
}

/** Atividades das nações do EXTERIOR: todas, menos a de casa. */
export const foreignKeys = (home: Nation): string[] => Object.values(NATIONS).filter((n) => n.name !== home.name).map(placeKey);

// ---- nações que não são um dos países-base: cenário pelo setor da economia delas ----
type SectorScen = { icon: string; title: (n: string) => string; intro: (n: string, city: string, cur: string) => string; question: string; options: ActivityOption[]; lesson: string };
const SECTOR_SCEN: Record<string, SectorScen> = {
  Financeiro: { icon: '🏦', title: (n) => `Os bancos de ${n}`, intro: (n, c) => `Em ${c}, os bancos de ${n} lucram com a diferença entre os juros que cobram e os que pagam.`, question: 'O que acontece com um banco quando os juros do país sobem?', options: [{ text: 'Costuma ganhar mais nos empréstimos, mas o crédito encarece e a inadimplência pode subir', best: true, result: 'Isso! Juros mais altos aumentam a margem, mas também o risco de calote.' }, { text: 'O lucro cai para zero', result: 'Não necessariamente: a margem costuma subir.' }, { text: 'Nada muda', result: 'Juros são a matéria-prima dos bancos: mexem no resultado.' }], lesson: 'Bancos sentem juros e inadimplência: olhe os dois antes de investir.' },
  Energia: { icon: '⚡', title: (n) => `Energia em ${n}`, intro: (n, c) => `${c} depende do preço do petróleo e da energia, e as empresas de ${n} reagem a cada notícia.`, question: 'O preço da energia sobe forte no mundo. Como ficam as empresas de energia do país?', options: [{ text: 'Costumam ganhar mais, mas ficam expostas à queda do preço depois', best: true, result: 'Isso! Receita sobe com o preço, e o risco é o preço voltar a cair.' }, { text: 'Sempre perdem', result: 'Em geral, o preço mais alto ajuda quem vende energia.' }, { text: 'Não sentem nada', result: 'O preço é a principal variável do setor.' }], lesson: 'Empresas de commodities oscilam com o preço do produto: pense em diversificar.' },
  Mineração: { icon: '⛏️', title: (n) => `Minérios de ${n}`, intro: (n, c) => `Perto de ${c}, as mineradoras de ${n} exportam o que extraem e recebem em moeda estrangeira.`, question: 'A moeda local perde valor. O que costuma acontecer com uma mineradora exportadora?', options: [{ text: 'Ganha: recebe em moeda forte e paga custos em moeda local', best: true, result: 'Isso! O câmbio ajuda quem vende para fora.' }, { text: 'Perde, porque tudo fica mais caro', result: 'Parte dos insumos pode encarecer, mas o efeito líquido costuma ser positivo.' }, { text: 'Fecha as portas', result: 'Não há motivo para isso: o câmbio fraco costuma ajudar exportadores.' }], lesson: 'Exportadoras ganham com a moeda local fraca; importadoras sofrem.' },
  Tecnologia: { icon: '💻', title: (n) => `Tecnologia em ${n}`, intro: (n, c) => `${c} tem startups e empresas de tecnologia de ${n} que crescem rápido e oscilam muito.`, question: 'Qual cuidado faz mais sentido ao investir em tecnologia?', options: [{ text: 'Limitar a fatia da carteira e diversificar: o potencial é alto, o risco também', best: true, result: 'Isso! Crescimento rápido vem com preço mais volátil.' }, { text: 'Colocar tudo, porque sempre sobe', result: 'Não sempre: há quedas fortes.' }, { text: 'Evitar completamente', result: 'Evitar tudo também tem custo: uma fatia pequena pode fazer sentido.' }], lesson: 'Quanto maior o potencial de crescimento, maior costuma ser a oscilação.' },
  Automotivo: { icon: '🚗', title: (n) => `Carros de ${n}`, intro: (n, c) => `As montadoras de ${n} fabricam perto de ${c} e vendem para vários países.`, question: 'Os juros sobem e o crédito para comprar carro encarece. O que acontece com as vendas?', options: [{ text: 'Tendem a cair, pois parcelas ficam mais caras', best: true, result: 'Isso! Setores que dependem de crédito sofrem com juros altos.' }, { text: 'Sobem, porque carro é essencial', result: 'Carro não é essencial para todos, e o crédito pesa.' }, { text: 'Nada muda', result: 'O crédito é central nesse setor.' }], lesson: 'Setores que vendem a prazo sentem os juros mais forte.' },
  Consumo: { icon: '🛍️', title: (n) => `Consumo em ${n}`, intro: (n, c) => `As redes de ${c} vendem ao consumidor de ${n}.`, question: 'A inflação sobe e a renda das famílias não. O que acontece com o varejo?', options: [{ text: 'As vendas costumam cair: as pessoas cortam o que não é essencial', best: true, result: 'Isso! Inflação sem renda corrói o consumo.' }, { text: 'As vendas sobem sempre', result: 'Com menos poder de compra, as vendas tendem a cair.' }, { text: 'Nada muda', result: 'Poder de compra é o motor do consumo.' }], lesson: 'Varejo depende de renda e crédito das famílias.' },
  Agronegócio: { icon: '🌾', title: (n) => `Campo de ${n}`, intro: (n, c) => `Em ${c}, as empresas do campo de ${n} vendem para dentro e para fora.`, question: 'Uma seca reduz a colheita. O que costuma acontecer?', options: [{ text: 'A oferta cai, o preço sobe, mas quem produziu pouco pode perder', best: true, result: 'Isso! Clima é risco central no agro.' }, { text: 'O preço cai', result: 'Com menos oferta, o preço tende a subir.' }, { text: 'Nada muda', result: 'Clima mexe com produção e preço.' }], lesson: 'No agro, clima e câmbio mandam; diversificar ajuda.' },
  Telecomunicações: { icon: '📡', title: (n) => `Telecom de ${n}`, intro: (n, c) => `As operadoras de ${n} cobram assinaturas todos os meses em ${c}.`, question: 'Por que ações de telecom costumam oscilar menos?', options: [{ text: 'Têm receita recorrente de assinaturas, previsível', best: true, result: 'Isso! Receita previsível reduz sustos.' }, { text: 'Porque não têm concorrência', result: 'Há concorrência; o ponto é a recorrência.' }, { text: 'Porque são garantidas pelo governo', result: 'Não há garantia: o risco existe.' }], lesson: 'Receita recorrente costuma deixar a ação mais estável.' },
};
const DEFAULT_SCEN: SectorScen = { icon: '🌐', title: (n) => `Conhecendo ${n}`, intro: (n, c, cur) => `${c} é uma das cidades de ${n}, cuja moeda é o ${cur}.`, question: 'Ao investir em um país novo, o que vem primeiro?', options: [{ text: 'Entender a moeda, o risco e como o dinheiro entra e sai', best: true, result: 'Isso! Moeda e risco do país vêm antes do entusiasmo.' }, { text: 'Comprar o que está em alta', result: 'Moda sem análise é aposta.' }, { text: 'Ignorar a moeda', result: 'O câmbio muda o seu ganho real.' }], lesson: 'Em qualquer país novo: moeda, risco e liquidez primeiro.' };
const SECTOR_ALIAS: Record<string, string> = { Semicondutores: 'Tecnologia', Software: 'Tecnologia', Eletrônicos: 'Tecnologia', Games: 'Tecnologia', Computadores: 'Tecnologia', Varejo: 'Consumo', Alimentos: 'Consumo', Turismo: 'Consumo', Petróleo: 'Energia', Indústria: 'Consumo', Construção: 'Consumo', Mídia: 'Consumo', Saúde: 'Consumo', Logística: 'Consumo', Aviação: 'Consumo', Conglomerado: 'Consumo', Espaço: 'Tecnologia', Bioeconomia: 'Agronegócio', Aeroespacial: 'Tecnologia' };

function nationAssetIds(n: Nation): string[] {
  return n.cityIds.flatMap((id) => {
    const c = CITIES.find((x) => x.id === id)!;
    return [...c.companies.map((x) => x.ticker), ...c.assets];
  }).filter((id, i, a) => a.indexOf(id) === i && ASSET_MAP[id] && ASSET_MAP[id].kind !== 'indice');
}

function genericForeign(n: Nation): Activity[] {
  const key = placeKey(n);
  const city = CITIES.find((c) => c.id === n.cityIds[0])!;
  const sec = n.sectors[0];
  const sc = SECTOR_SCEN[sec] ?? SECTOR_SCEN[SECTOR_ALIAS[sec] ?? ''] ?? DEFAULT_SCEN;
  const ids = nationAssetIds(n);
  return [
    { id: `${key}:cenario`, country: key, scope: 'fora', kind: 'cenario', icon: sc.icon, title: sc.title(n.short), xp: 40, intro: sc.intro(n.short, city.name, n.curName), question: sc.question, options: sc.options, lesson: sc.lesson },
    {
      id: `${key}:precos`, country: key, scope: 'fora', kind: 'precos', icon: '🛒', title: `Quanto custa em ${city.name}?`, xp: 40,
      intro: `Em ${city.name} a moeda é o ${n.curName}. Compare um produto local com o mesmo tipo de produto na sua casa, já convertendo pela cotação de hoje.`,
      lesson: 'Para comparar preços entre países, converta tudo para a mesma moeda (a da sua casa) e lembre do spread.',
    },
    {
      id: `${key}:missao`, country: key, scope: 'fora', kind: 'missao', icon: '🧭', title: `Invista em ${n.short}`, xp: 50,
      intro: `${n.short} tem empresas listadas na bolsa. Conhecer o país é bom; participar dele como sócio(a) é investir.`,
      todo: ids.length ? `Estando em ${n.short}, compre 1 ação de uma empresa do país (por exemplo ${ASSET_MAP[ids[0]].name}).` : `Estando em ${n.short}, converta um valor no Câmbio.`,
      app: ids.length ? (ASSET_MAP[ids[0]].market === 'BR' ? 'bolsa' : 'bolsaint') : 'cambio',
      check: (st) => (ids.length ? ids.some((id) => !!st.positions[id]) : Object.values(st.fxBalance).some((v) => v > 0)),
      lesson: 'Cada país tem moeda, bolsa e risco próprios: invista no que entende e diversifique.',
    },
  ];
}

/** Atividades de uma nação do EXTERIOR (3: cenário, preços, missão). */
export function foreignActivities(key: string): Activity[] {
  const n = nationByKey(key);
  if (!n.hub) return genericForeign(n);
  const id = n.hub;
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
// Atividades NACIONAIS: moldadas pela nação de casa (qualquer uma)
// ---------------------------------------------------------------------------------------------
export function nationalActivities(home: Nation, s: GameState): Activity[] {
  const key = placeKey(home);
  const city = CITIES.find((c) => c.id === home.cityIds[0])!;
  const c = { name: home.name, city: (home.hub ? CITIES.find((x) => x.hub === home.hub) ?? city : city).name };
  const [s1 = 'serviços', s2 = 'indústria'] = home.sectors.map((x) => x.toLowerCase());
  const selic = s.market.selic;
  const infl = s.market.inflation;
  const poup = selic * 0.7;
  const home_ = key;
  return [
    {
      id: `${home_}:n-reserva`, country: home_, scope: 'casa', kind: 'cenario', icon: '🛟', title: 'Onde guardar a reserva?', xp: 40,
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
      id: `${home_}:n-setor`, country: home_, scope: 'casa', kind: 'cenario', icon: '🧺', title: `A força de ${c.name}: ${s1} e ${s2}`, xp: 40,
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
      id: `${home_}:n-importados`, country: home_, scope: 'casa', kind: 'cenario', icon: '📦', title: 'Dólar siliciano sobe, preço dos importados também', xp: 40,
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
      id: `${home_}:n-empresa`, country: home_, scope: 'casa', kind: 'missao', icon: '🏢', title: `Abra um negócio em ${c.city}`, xp: 60,
      intro: `Empreender em casa é a forma mais direta de participar da economia de ${c.name}.`,
      todo: `Estando em ${c.city}, crie uma empresa (qualquer segmento).`,
      app: 'empresa',
      check: (st) => co(st, home_),
      lesson: 'Um negócio tem custo, preço e margem: acompanhe o caixa e o estoque.',
    },
    {
      id: `${home_}:n-bolsa`, country: home_, scope: 'casa', kind: 'missao', icon: '📊', title: 'Invista no mercado local', xp: 50,
      intro: `A bolsa de ${c.name} reúne as maiores empresas do país.`,
      todo: 'No IW Investimentos, compre 1 ação ou ETF do mercado local.',
      app: 'bolsa',
      check: (st) => holds(st, 'BR'),
      lesson: 'Comprar uma ação é virar sócio(a): você participa do lucro e do prejuízo.',
    },
  ];
}

/** Nome do produto equivalente na casa (para o texto da comparação de preços). */
export const homeProductName = (key: string) => PRODUTO[nationByKey(key).theme].casa;

/** Atividades do lugar onde a pessoa está agora (nacionais em casa, internacionais fora). */
export function activitiesHere(s: GameState): Activity[] {
  const home = homeNationOf(s);
  const here = currentNation(s);
  if (here.name === home.name) return nationalActivities(home, s);
  return s.track === 'internacional' ? foreignActivities(placeKey(here)) : [];
}

/** Todas as atividades possíveis (para conferir as missões automáticas). */
export function allActivities(s: GameState): Activity[] {
  const home = homeNationOf(s);
  return [...nationalActivities(home, s), ...(s.track === 'internacional' ? foreignKeys(home).flatMap(foreignActivities) : [])];
}
