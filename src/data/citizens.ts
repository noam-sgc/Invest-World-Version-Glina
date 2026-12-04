import { CHARACTERS } from '../art/characters';
import { LOOK_PRESETS, randomLook } from '../art/look';
import type { AvatarConfig } from '../types';

/**
 * Moradores (NPCs) da cidade. Cada um tem um perfil de investidor, uma estratégia,
 * uma carteira fictícia (que muda de valor com o mercado do jogo) e empresas
 * das quais é dono ou acionista. Eles andam pela cidade e conversam sobre educação financeira.
 */
export type CitizenProfile = 'conservador' | 'moderado' | 'arrojado';

export interface Citizen {
  id: string;
  name: string;
  job: string;
  avatar: AvatarConfig;
  profile: CitizenProfile;
  strategy: string;
  cash: number; // dinheiro e renda fixa (R$)
  fixedIncome: number;
  holdings: { assetId: string; qty: number }[]; // ações, ETFs, FIIs, RSDRs
  cotas: { companyId: string; qty: number }[]; // cotas tokenizadas (Mercado de Cotas)
  owns: string[]; // empresas das quais é dono (nomes)
  lines: string[]; // o que fala pela cidade
}

/** Moradores com estilos variados: alguns personagens prontos, a maioria montada peça por peça. */
const av = (i: number) =>
  i % 5 === 0
    ? CHARACTERS[(i / 5) % CHARACTERS.length].avatar
    : { ...CHARACTERS[0].avatar, look: i % 3 === 0 ? LOOK_PRESETS[i % LOOK_PRESETS.length].look : randomLook(i * 17 + 3) };

/** Visual de cada morador na cidade atual (cada cidade tem os seus, sem repetir); os retratos usam o mesmo. */
const CITY_LOOK = new Map<string, AvatarConfig>();
export const setCitizenAvatar = (id: string, a: AvatarConfig) => CITY_LOOK.set(id, a);
export const citizenAvatar = (c: Citizen): AvatarConfig => CITY_LOOK.get(c.id) ?? c.avatar;

export const CITIZENS: Citizen[] = [
  {
    id: 'ana',
    name: 'Ana Souza',
    job: 'Fundadora da Mundo Tech',
    avatar: av(1),
    profile: 'arrojado',
    strategy: 'Coloco boa parte do patrimônio na minha startup, mas guardo uma reserva de emergência de 6 meses antes de arriscar.',
    cash: 1800,
    fixedIncome: 3500,
    holdings: [{ assetId: 'TECH3', qty: 40 }, { assetId: 'NQTX', qty: 6 }],
    cotas: [{ companyId: 'mundotech', qty: 60 }],
    owns: ['Mundo Tech'],
    lines: ['Empreender é arriscado: separei a reserva antes de abrir a Mundo Tech.', 'Dividi minha startup em 100 cotas e fiquei com 60.', 'Token não é garantia de lucro, é só um registro digital!'],
  },
  {
    id: 'jorge',
    name: 'Seu Jorge',
    job: 'Dono da Padaria Pão de Mel',
    avatar: av(11),
    profile: 'conservador',
    strategy: 'Prefiro segurança: Tesouro, CDB e a minha padaria. Nada de promessa de lucro rápido.',
    cash: 900,
    fixedIncome: 12000,
    holdings: [{ assetId: 'DIVS11', qty: 30 }],
    cotas: [{ companyId: 'paodemel', qty: 140 }],
    owns: ['Padaria Pão de Mel'],
    lines: ['Pão quentinho e conta no azul: gasto menos do que ganho!', 'Renda fixa é meu cobertor nos meses fracos da padaria.', 'Lucro garantido de 40% ao mês? Isso é golpe, meu filho!'],
  },
  {
    id: 'bia',
    name: 'Bia Lima',
    job: 'Fundadora da EcoBike Entregas',
    avatar: av(4),
    profile: 'arrojado',
    strategy: 'Aposto em empresas sustentáveis que crescem rápido, sabendo que algumas podem dar prejuízo no começo.',
    cash: 600,
    fixedIncome: 1500,
    holdings: [{ assetId: 'GRNE', qty: 25 }, { assetId: 'ENRG3', qty: 50 }],
    cotas: [{ companyId: 'ecobike', qty: 300 }],
    owns: ['EcoBike Entregas'],
    lines: ['A EcoBike ainda dá prejuízo em alguns meses: risco faz parte.', 'Energia limpa é o meu setor favorito na Bolsa.', 'Crescimento rápido também pode cair rápido. Diversifique!'],
  },
  {
    id: 'leo',
    name: 'Leo Tanaka',
    job: 'Criador do Pixel Games Studio',
    avatar: av(2),
    profile: 'arrojado',
    strategy: 'Invisto em tecnologia e games, mas só com o dinheiro que posso esperar anos para usar.',
    cash: 1200,
    fixedIncome: 2000,
    holdings: [{ assetId: 'ROBO', qty: 12 }, { assetId: 'CLDM', qty: 8 }],
    cotas: [{ companyId: 'pixelgames', qty: 50 }, { companyId: 'mundotech', qty: 5 }],
    owns: ['Pixel Games Studio'],
    lines: ['O resultado do estúdio depende dos lançamentos: é bem arriscado.', 'Tenho cotas da Mundo Tech também: sou acionista da Ana!', 'Investir no exterior? Lembre do risco do câmbio.'],
  },
  {
    id: 'marta',
    name: 'Dona Marta',
    job: 'Aposentada e investidora de dividendos',
    avatar: av(6),
    profile: 'conservador',
    strategy: 'Vivo de renda: fundos imobiliários e ações de bancos que pagam dividendos todo mês.',
    cash: 2000,
    fixedIncome: 20000,
    holdings: [{ assetId: 'SHOP11', qty: 60 }, { assetId: 'LOGI11', qty: 50 }, { assetId: 'BNCO4', qty: 120 }],
    cotas: [{ companyId: 'paodemel', qty: 20 }],
    owns: [],
    lines: ['Meus FIIs pagam aluguel todo mês, como se eu tivesse um pedacinho do shopping.', 'Juros compostos são minha bola de neve: comecei cedo!', 'Sou acionista da Padaria do Seu Jorge.'],
  },
  {
    id: 'rafa',
    name: 'Rafa Costa',
    job: 'Estudante e investidor iniciante',
    avatar: av(5),
    profile: 'moderado',
    strategy: 'Comecei pequeno com um ETF do índice: compro um pouco todo mês, sem tentar adivinhar o mercado.',
    cash: 300,
    fixedIncome: 800,
    holdings: [{ assetId: 'IBOV11', qty: 10 }],
    cotas: [{ companyId: 'ecobike', qty: 20 }],
    owns: [],
    lines: ['Um ETF é uma cesta: com pouco dinheiro já diversifico.', 'Antes de comprar, pergunto: é desejo ou necessidade?', 'Faço uma planilha de orçamento todo mês.'],
  },
  {
    id: 'helena',
    name: 'Helena Prado',
    job: 'Gerente do Bradescol',
    avatar: av(10),
    profile: 'moderado',
    strategy: 'Divido em três: reserva de emergência, renda fixa para metas e um pouco em ações para o longo prazo.',
    cash: 3000,
    fixedIncome: 15000,
    holdings: [{ assetId: 'BNCO4', qty: 80 }, { assetId: 'SP5X', qty: 4 }],
    cotas: [],
    owns: [],
    lines: ['Reserva de emergência fica num lugar seguro e com liquidez.', 'CDB é um empréstimo que você faz ao banco.', 'Crédito parcelado tem custo total: confira antes de comprar!'],
  },
  {
    id: 'kenji',
    name: 'Kenji Mori',
    job: 'Engenheiro da Fanuk Robotics',
    avatar: av(8),
    profile: 'moderado',
    strategy: 'Diversifico entre países: um pouco no Brasil, Japão e Estados Unidos, para não depender de uma só moeda.',
    cash: 1500,
    fixedIncome: 6000,
    holdings: [{ assetId: 'ROBO', qty: 20 }, { assetId: 'KAZE', qty: 15 }, { assetId: 'ASIA', qty: 5 }, { assetId: 'NUVM34', qty: 10 }],
    cotas: [{ companyId: 'pixelgames', qty: 10 }],
    owns: [],
    lines: ['Um RSDR é o jeito de comprar empresa de fora aqui na B3 — Bolsa do Brasil.', 'Quando o Iene sobe, minhas ações do Japão valem mais em R$.', 'Diversificar entre países reduz riscos concentrados.'],
  },
  {
    id: 'lu',
    name: 'Lu Andrade',
    job: 'Dona da franquia Big Lanche',
    avatar: av(9),
    profile: 'moderado',
    strategy: 'Reinvisto o lucro da lanchonete em melhorias e guardo uma parte em renda fixa para os meses fracos.',
    cash: 2500,
    fixedIncome: 4000,
    holdings: [{ assetId: 'BURG', qty: 15 }, { assetId: 'VARJ3', qty: 40 }],
    cotas: [],
    owns: ['Franquia Big Lanche'],
    lines: ['Preço baixo demais dá prejuízo; alto demais espanta cliente.', 'Lucro é receita menos custos. Faturar muito não é lucrar!', 'Toda decisão da lanchonete eu anoto no histórico.'],
  },
  {
    id: 'theo',
    name: 'Theo Ramos',
    job: 'Analista da B3 — Bolsa do Brasil',
    avatar: av(3),
    profile: 'arrojado',
    strategy: 'Leio as notícias todo dia, mas não compro só por causa de uma manchete: olho o longo prazo da empresa.',
    cash: 1000,
    fixedIncome: 3000,
    holdings: [{ assetId: 'ENRG3', qty: 60 }, { assetId: 'AGRO3', qty: 40 }, { assetId: 'MINR3', qty: 30 }, { assetId: 'SAUD3', qty: 25 }],
    cotas: [{ companyId: 'mundotech', qty: 8 }],
    owns: [],
    lines: ['Notícia boa sobe o preço; ruim derruba. Mas nem toda queda é motivo para vender.', 'Dólar americano alto ajuda quem exporta, como a SLC Agrisol.', 'Nunca coloque todos os ovos na mesma cesta!'],
  },
  {
    id: 'clara',
    name: 'Clara Nunes',
    job: 'Professora de educação financeira',
    avatar: av(7),
    profile: 'conservador',
    strategy: 'Primeiro objetivo, prazo e reserva. Depois escolho o investimento que combina com cada meta.',
    cash: 1200,
    fixedIncome: 9000,
    holdings: [{ assetId: 'DIVS11', qty: 15 }],
    cotas: [],
    owns: [],
    lines: ['Inflação come o dinheiro parado: por isso a gente investe.', 'Meta boa tem valor, prazo e um plano mensal.', 'Liquidez é a facilidade de transformar em dinheiro.'],
  },
  {
    id: 'davi',
    name: 'Davi Mendes',
    job: 'Comerciante da Rua do Bairro',
    avatar: av(0),
    profile: 'moderado',
    strategy: 'Separo o dinheiro da loja do meu dinheiro pessoal e invisto aos poucos em um ETF e em cotas de vizinhos.',
    cash: 700,
    fixedIncome: 2500,
    holdings: [{ assetId: 'IBOV11', qty: 8 }, { assetId: 'LOGI11', qty: 10 }],
    cotas: [{ companyId: 'paodemel', qty: 15 }, { companyId: 'ecobike', qty: 40 }],
    owns: ['Mercearia do Davi'],
    lines: ['Conta da loja e conta pessoal separadas, sempre!', 'Comprei cotas da padaria e da EcoBike: conheço os donos.', 'Pagar a fatura inteira do cartão evita juros altíssimos.'],
  },
];

export const CITIZEN_MAP = Object.fromEntries(CITIZENS.map((c) => [c.id, c])) as Record<string, Citizen>;

export const PROFILE_LABEL: Record<CitizenProfile, string> = {
  conservador: '🛡️ Conservador',
  moderado: '⚖️ Moderado',
  arrojado: '🚀 Arrojado',
};
