/**
 * Todas as empresas citadas no jogo têm um endereço na Cidade do Dinheiro:
 * - Avenida principal: as grandes empresas da Bolsa (ações, RSDRs e fundos imobiliários);
 * - Shopping: as marcas de consumo (lojas dentro do shopping);
 * - Rua do Bairro: os pequenos negócios e as startups do Mercado de Cotas.
 * A empresa do jogador aparece no lugar escolhido na criação (Rua do Bairro, Avenida ou Shopping).
 */
export type Zone = 'avenida' | 'shopping' | 'bairro' | 'interno';

export interface Storefront {
  id: string;
  name: string;
  sign: string; // texto curto da placa
  icon: string;
  color: string;
  zone: Zone;
  sector: string;
  assetId?: string; // negociada na Bolsa
  cotaId?: string; // negociada no Mercado de Cotas
  country: string;
  ownerIds?: string[]; // moradores donos
  desc: string;
}

export const STOREFRONTS: Storefront[] = [
  // ---------------- Avenida principal (empresas da Bolsa) ----------------
  { id: 'iwinvest', name: 'IW Investimentos', sign: 'IW INVESTIMENTOS', icon: '💹', color: '#6d28d9', zone: 'avenida', sector: 'Financeiro (corretora)', assetId: 'IWIN3', country: 'República de Solara', desc: 'A corretora do seu celular: ela leva suas ordens de compra e venda até a Bolsa de Solara e às bolsas de outros países. Ela mesma é uma empresa de capital aberto, com ações na Bolsa (IWIN3).' },
  { id: 'horizonte', name: 'Banco Horizonte', sign: 'BANCO HORIZONTE', icon: '🏦', color: '#1d4ed8', zone: 'avenida', sector: 'Financeiro', assetId: 'BNCO4', country: 'República de Solara', desc: 'Banco que paga dividendos e oferece CDB e poupança fictícios.' },
  { id: 'energia', name: 'Energia Solar Solara', sign: 'ENERGIA SOLAR', icon: '☀️', color: '#f59e0b', zone: 'avenida', sector: 'Energia', assetId: 'ENRG3', country: 'República de Solara', desc: 'Usinas solares. Notícias sobre energia limpa mexem com a ação.' },
  { id: 'agrovale', name: 'AgroVale', sign: 'AGROVALE', icon: '🌾', color: '#65a30d', zone: 'avenida', sector: 'Agronegócio', assetId: 'AGRO3', country: 'República de Solara', desc: 'Exportadora de grãos: ganha com o dólar siliciano alto.' },
  { id: 'technova', name: 'TechNova Solara', sign: 'TECHNOVA', icon: '💻', color: '#7c3aed', zone: 'avenida', sector: 'Tecnologia', assetId: 'TECH3', country: 'República de Solara', desc: 'Software para empresas. Cresce rápido e oscila muito.' },
  { id: 'saudeviva', name: 'Saúde Viva', sign: 'SAÚDE VIVA', icon: '💊', color: '#e11d48', zone: 'avenida', sector: 'Saúde', assetId: 'SAUD3', country: 'República de Solara', desc: 'Hospitais e farmácias: setor que as pessoas usam em qualquer fase da economia.' },
  { id: 'serraazul', name: 'Mineração Serra Azul', sign: 'SERRA AZUL', icon: '⛏️', color: '#475569', zone: 'avenida', sector: 'Mineração', assetId: 'MINR3', country: 'União de Montesul', desc: 'Depende do preço do minério e da demanda de Zefíria.' },
  { id: 'cloudmax', name: 'CloudMax Inc.', sign: 'CLOUDMAX', icon: '☁️', color: '#0ea5e9', zone: 'avenida', sector: 'Tecnologia', assetId: 'CLDM', country: 'Federação de Techvânia', desc: 'Gigante da nuvem. Aqui em Solara, dá para investir nela pelo RSDR NUVM34.' },
  { id: 'volta', name: 'Volta Motors', sign: 'VOLTA MOTORS', icon: '🚗', color: '#dc2626', zone: 'avenida', sector: 'Automotivo', assetId: 'AUTO34', country: 'União de Montesul', desc: 'Montadora de carros elétricos, negociada aqui como RSDR (AUTO34).' },
  { id: 'thames', name: 'Fiorde Bank', sign: 'THAMES BANK', icon: '🏛️', color: '#1e3a8a', zone: 'avenida', sector: 'Financeiro', assetId: 'UKBK', country: 'Principado de Valorum', desc: 'Banco centenário de Valorum, conhecido pela estabilidade.' },
  { id: 'greenwind', name: 'GreenWind Energy', sign: 'GREENWIND', icon: '🌬️', color: '#16a34a', zone: 'avenida', sector: 'Energia', assetId: 'GRNE', country: 'Principado de Valorum', desc: 'Energia eólica valorense fictícia.' },
  { id: 'sakura', name: 'Lótus Robotics', sign: 'SAKURA ROBOTICS', icon: '🤖', color: '#db2777', zone: 'avenida', sector: 'Tecnologia', assetId: 'ROBO', country: 'Reino de Zefíria', desc: 'Robôs industriais de Zefíria: exportadora de alta tecnologia.' },
  { id: 'kaze', name: 'Zéfiro Motors', sign: 'KAZE MOTORS', icon: '🏎️', color: '#334155', zone: 'avenida', sector: 'Automotivo', assetId: 'KAZE', country: 'Reino de Zefíria', desc: 'Montadora tradicional, investimento de longo prazo.' },
  { id: 'galpoes', name: 'FII Galpões Logísticos', sign: 'GALPÕES LOG', icon: '📦', color: '#a16207', zone: 'avenida', sector: 'Imobiliário', assetId: 'LOGI11', country: 'República de Solara', desc: 'Fundo imobiliário dono de galpões: recebe aluguéis e divide entre os cotistas.' },
  { id: 'shoppingcentro', name: 'FII Shoppings Centro', sign: 'FII SHOPPINGS', icon: '🏬', color: '#9333ea', zone: 'avenida', sector: 'Imobiliário', assetId: 'SHOP11', country: 'República de Solara', desc: 'Fundo dono do Shopping da Cidade do Dinheiro: quem tem cotas recebe parte dos aluguéis das lojas.' },
  // ---------------- Shopping (marcas de consumo) ----------------
  { id: 'burger', name: 'Burger Planet', sign: 'BURGER PLANET', icon: '🍔', color: '#ea580c', zone: 'shopping', sector: 'Consumo', assetId: 'BURG', country: 'Federação de Techvânia', ownerIds: ['lu'], desc: 'Rede de lanchonetes. Você pode ser cliente e também acionista!' },
  { id: 'lumiere', name: 'Maison Lumière', sign: 'MAISON LUMIÈRE', icon: '👜', color: '#be185d', zone: 'shopping', sector: 'Luxo', assetId: 'LUXE', country: 'Principado de Valorum', desc: 'Grife de luxo: marca forte não significa ação sem risco.' },
  { id: 'varejo', name: 'Varejo Popular', sign: 'VAREJO POPULAR', icon: '🛍️', color: '#2563eb', zone: 'shopping', sector: 'Varejo', assetId: 'VARJ3', country: 'República de Solara', desc: 'Loja de departamentos: vende mais quando a economia vai bem.' },
  { id: 'pixel', name: 'Pixel Games Studio', sign: 'PIXEL GAMES', icon: '🎮', color: '#7c3aed', zone: 'shopping', sector: 'Games', cotaId: 'pixelgames', country: 'Federação de Techvânia', ownerIds: ['leo'], desc: 'Estúdio independente com cotas tokenizadas no Mercado de Cotas.' },
  // ---------------- Empresas donas dos lugares que você visita (Restaurante, Mercado e lojas do Shopping) ----------------
  { id: 'restaurante-co', name: 'Restaurantes Sabor & Cia', sign: 'SABOR & CIA', icon: '🍽️', color: '#f97316', zone: 'interno', sector: 'Consumo', assetId: 'REST3', country: 'República de Solara', desc: 'Dona do Restaurante da Cidade do Dinheiro. Quando você paga a conta, ajuda no faturamento da empresa; como acionista, você participa do lucro.' },
  { id: 'mercado-co', name: 'Supermercados Bom Preço', sign: 'BOM PREÇO', icon: '🛒', color: '#ef4444', zone: 'interno', sector: 'Varejo', assetId: 'MERC3', country: 'República de Solara', desc: 'Dona do Mercado. Vende itens essenciais, por isso costuma oscilar menos que outras ações.' },
  { id: 'moda-co', name: 'Moda Urbana', sign: 'MODA URBANA', icon: '👟', color: '#ec4899', zone: 'interno', sector: 'Varejo', assetId: 'MODA3', country: 'República de Solara', desc: 'Dona da loja de roupas e tênis do Shopping. Depende de tendências e da renda das famílias.' },
  { id: 'brinquedos-co', name: 'Brinquedos Alegria', sign: 'BRINQUEDOS ALEGRIA', icon: '🧸', color: '#f59e0b', zone: 'interno', sector: 'Consumo', assetId: 'BRIQ3', country: 'República de Solara', desc: 'Dona da loja de brinquedos. Receita sazonal: vende muito em datas comemorativas.' },
  { id: 'celulares-co', name: 'Conecta Celulares', sign: 'CONECTA', icon: '📱', color: '#2563eb', zone: 'interno', sector: 'Tecnologia', assetId: 'CONE3', country: 'República de Solara', desc: 'Dona da loja de celulares. O dólar siliciano alto encarece os aparelhos importados e pode reduzir as vendas.' },
  // ---------------- Rua do Bairro (pequenos negócios e startups) ----------------
  { id: 'paodemel', name: 'Padaria Pão de Mel', sign: 'PÃO DE MEL', icon: '🥐', color: '#d97706', zone: 'bairro', sector: 'Alimentação', cotaId: 'paodemel', country: 'República de Solara', ownerIds: ['jorge'], desc: 'Padaria de bairro: cresce devagar e é menos volátil.' },
  { id: 'mundotech', name: 'Mundo Tech', sign: 'MUNDO TECH', icon: '🌐', color: '#0891b2', zone: 'bairro', sector: 'Tecnologia', cotaId: 'mundotech', country: 'República de Solara', ownerIds: ['ana'], desc: 'Startup de apps: 100 cotas, a dona ficou com 60 e ofereceu 40.' },
  { id: 'ecobike', name: 'EcoBike Entregas', sign: 'ECOBIKE', icon: '🚲', color: '#16a34a', zone: 'bairro', sector: 'Sustentável', cotaId: 'ecobike', country: 'República de Solara', ownerIds: ['bia'], desc: 'Entregas de bicicleta. Cresce rápido, mas ainda dá prejuízo em alguns meses.' },
  { id: 'mercearia', name: 'Mercearia do Davi', sign: 'MERCEARIA', icon: '🧺', color: '#b45309', zone: 'bairro', sector: 'Varejo', country: 'República de Solara', ownerIds: ['davi'], desc: 'Pequena mercearia: o dono separa as contas da loja e as pessoais.' },
];

export const STOREFRONT_MAP = Object.fromEntries(STOREFRONTS.map((s) => [s.id, s])) as Record<string, Storefront>;

/** Local da empresa do jogador (de acordo com o ponto escolhido ao criar a empresa). */
export const zoneOfLocation = (loc: string): 'avenida' | 'shopping' | 'bairro' => (loc === 'shopping' ? 'shopping' : loc === 'centro' ? 'avenida' : 'bairro');

/** Empresa dona de cada lugar/painel dos interiores (para mostrar as ações dela). */
export function ownerOfPanel(place: string, panel: string): string | null {
  if (panel.startsWith('store:')) return `${panel.slice(6)}-co` in STOREFRONT_MAP ? `${panel.slice(6)}-co` : null;
  if (place === 'restaurante' && panel !== 'exit') return 'restaurante-co';
  if (place === 'mercado' && panel !== 'exit' && !panel.startsWith('lib') && panel !== 'budget' && panel !== 'inflation' && panel !== 'lessons') return 'mercado-co';
  return null;
}
