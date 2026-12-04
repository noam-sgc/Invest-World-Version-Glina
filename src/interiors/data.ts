import { LEAN } from '../edition';
import type { EnvId, PlaceId } from '../types';

// ------------------------------------------------------------------
// Produtos (Mercado), buffet (Restaurante) e lojas (Shopping) — fictícios
// ------------------------------------------------------------------

export interface Variant {
  brand: string;
  price: number;
  amount: number; // quantidade na embalagem (para preço por unidade)
  unit: string; // 'kg', 'L', 'un', '100 g'
}

export interface Product {
  id: string;
  name: string;
  icon: string;
  essential: boolean;
  variants: Variant[];
}

export const SHELVES: Record<string, { title: string; products: Product[] }> = {
  graos: {
    title: 'Grãos e mercearia',
    products: [
      { id: 'arroz', name: 'Arroz', icon: '🍚', essential: true, variants: [{ brand: 'Bom Grão 5 kg', price: 27.9, amount: 5, unit: 'kg' }, { brand: 'Premium 1 kg', price: 7.9, amount: 1, unit: 'kg' }, { brand: 'Atacado 5 kg', price: 24.9, amount: 5, unit: 'kg' }] },
      { id: 'feijao', name: 'Feijão', icon: '🫘', essential: true, variants: [{ brand: 'Carioca 1 kg', price: 8.49, amount: 1, unit: 'kg' }, { brand: 'Gourmet 500 g', price: 6.9, amount: 0.5, unit: 'kg' }, { brand: 'Econômico 2 kg', price: 15.5, amount: 2, unit: 'kg' }] },
      { id: 'macarrao', name: 'Macarrão', icon: '🍝', essential: true, variants: [{ brand: 'Massa Boa 500 g', price: 4.99, amount: 0.5, unit: 'kg' }, { brand: 'Italiana 500 g', price: 9.9, amount: 0.5, unit: 'kg' }] },
      { id: 'oleo', name: 'Óleo', icon: '🫗', essential: true, variants: [{ brand: 'Soja 900 ml', price: 7.49, amount: 0.9, unit: 'L' }, { brand: 'Girassol 900 ml', price: 11.9, amount: 0.9, unit: 'L' }] },
    ],
  },
  horti: {
    title: 'Hortifrúti',
    products: [
      { id: 'banana', name: 'Banana', icon: '🍌', essential: true, variants: [{ brand: 'Prata (kg)', price: 5.99, amount: 1, unit: 'kg' }, { brand: 'Orgânica (kg)', price: 9.9, amount: 1, unit: 'kg' }] },
      { id: 'maca', name: 'Maçã', icon: '🍎', essential: true, variants: [{ brand: 'Nacional (kg)', price: 8.9, amount: 1, unit: 'kg' }, { brand: 'Importada (kg)', price: 14.9, amount: 1, unit: 'kg' }] },
      { id: 'tomate', name: 'Tomate', icon: '🍅', essential: true, variants: [{ brand: 'Comum (kg)', price: 7.5, amount: 1, unit: 'kg' }, { brand: 'Cereja 250 g', price: 6.9, amount: 0.25, unit: 'kg' }] },
      { id: 'alface', name: 'Alface', icon: '🥬', essential: true, variants: [{ brand: 'Unidade', price: 3.49, amount: 1, unit: 'un' }, { brand: 'Hidropônica', price: 4.99, amount: 1, unit: 'un' }] },
    ],
  },
  frios: {
    title: 'Laticínios e bebidas',
    products: [
      { id: 'leite', name: 'Leite', icon: '🥛', essential: true, variants: [{ brand: 'Integral 1 L', price: 4.89, amount: 1, unit: 'L' }, { brand: 'Caixa 12 × 1 L', price: 52.8, amount: 12, unit: 'L' }] },
      { id: 'iogurte', name: 'Iogurte', icon: '🥣', essential: false, variants: [{ brand: 'Bandeja 6 un', price: 9.9, amount: 6, unit: 'un' }, { brand: 'Garrafa 1 L', price: 8.5, amount: 1, unit: 'L' }] },
      { id: 'refri', name: 'Refrigerante', icon: '🥤', essential: false, variants: [{ brand: 'Cola 2 L', price: 9.5, amount: 2, unit: 'L' }, { brand: 'Lata 350 ml', price: 4.5, amount: 0.35, unit: 'L' }] },
      { id: 'agua', name: 'Água', icon: '💧', essential: true, variants: [{ brand: 'Garrafa 1,5 L', price: 2.99, amount: 1.5, unit: 'L' }, { brand: 'Galão 5 L', price: 6.9, amount: 5, unit: 'L' }] },
    ],
  },
  doces: {
    title: 'Doces e lanches',
    products: [
      { id: 'chocolate', name: 'Chocolate', icon: '🍫', essential: false, variants: [{ brand: 'Barra 90 g', price: 6.99, amount: 0.09, unit: 'kg' }, { brand: 'Caixa de bombons 250 g', price: 14.9, amount: 0.25, unit: 'kg' }] },
      { id: 'salgadinho', name: 'Salgadinho', icon: '🥨', essential: false, variants: [{ brand: 'Pacote 100 g', price: 7.5, amount: 0.1, unit: 'kg' }, { brand: 'Família 300 g', price: 15.9, amount: 0.3, unit: 'kg' }] },
      { id: 'sorvete', name: 'Sorvete', icon: '🍨', essential: false, variants: [{ brand: 'Pote 1,5 L', price: 22.9, amount: 1.5, unit: 'L' }, { brand: 'Picolé', price: 5.5, amount: 0.07, unit: 'L' }] },
    ],
  },
  bebidas: {
    title: 'Bebidas e sobremesas',
    products: [
      { id: 'suco', name: 'Suco natural', icon: '🧃', essential: false, variants: [{ brand: 'Copo 300 ml', price: 8.0, amount: 0.3, unit: 'L' }, { brand: 'Jarra 1 L', price: 18.0, amount: 1, unit: 'L' }] },
      { id: 'refri-r', name: 'Refrigerante', icon: '🥤', essential: false, variants: [{ brand: 'Lata 350 ml', price: 6.5, amount: 0.35, unit: 'L' }, { brand: 'Garrafa 600 ml', price: 8.9, amount: 0.6, unit: 'L' }] },
      { id: 'agua-r', name: 'Água', icon: '💧', essential: true, variants: [{ brand: 'Garrafa 500 ml', price: 4.0, amount: 0.5, unit: 'L' }] },
      { id: 'pudim', name: 'Pudim', icon: '🍮', essential: false, variants: [{ brand: 'Fatia', price: 9.0, amount: 1, unit: 'un' }] },
    ],
  },
};

export const BUFFET_PRICE_KG = 69.9;
export const BUFFET_ITEMS = [
  { id: 'arroz', name: 'Arroz', icon: '🍚', group: 'carboidrato' },
  { id: 'feijao', name: 'Feijão', icon: '🫘', group: 'proteína vegetal' },
  { id: 'salada', name: 'Salada', icon: '🥗', group: 'vegetais' },
  { id: 'legumes', name: 'Legumes', icon: '🥕', group: 'vegetais' },
  { id: 'frango', name: 'Frango grelhado', icon: '🍗', group: 'proteína' },
  { id: 'carne', name: 'Carne assada', icon: '🥩', group: 'proteína' },
  { id: 'peixe', name: 'Peixe', icon: '🐟', group: 'proteína' },
  { id: 'massa', name: 'Massa', icon: '🍝', group: 'carboidrato' },
  { id: 'batata', name: 'Batata frita', icon: '🍟', group: 'fritura' },
];
export const PRATO_FEITO = { name: 'Prato feito (arroz, feijão, salada e frango)', price: 24.0 };

export interface StoreItem {
  id: string;
  name: string;
  icon: string;
  price: number;
  essential: boolean;
  note?: string;
}

export const STORES: Record<string, { title: string; icon: string; items: StoreItem[]; tip: string }> = {
  brinquedos: {
    title: 'Loja de Brinquedos',
    icon: '🧸',
    tip: 'Antes de comprar: é um desejo ou uma necessidade? Cabe no orçamento depois da poupança?',
    items: [
      { id: 'quebra', name: 'Quebra-cabeça 500 peças', icon: '🧩', price: 59.9, essential: false },
      { id: 'bola', name: 'Bola de futebol', icon: '⚽', price: 89.9, essential: false },
      { id: 'blocos', name: 'Kit de blocos de montar', icon: '🧱', price: 249.9, essential: false },
      { id: 'pelucia', name: 'Pelúcia gigante', icon: '🧸', price: 149.9, essential: false },
      { id: 'portatil', name: 'Videogame portátil', icon: '🎮', price: 1299.0, essential: false, note: 'Compra grande: compare à vista × parcelado' },
    ],
  },
  celulares: {
    title: 'Loja de Celulares',
    icon: '📱',
    tip: 'Celular caro parcelado com juros pode custar bem mais que o preço da etiqueta. Compare o custo total!',
    items: [
      { id: 'cel-basico', name: 'Celular básico', icon: '📱', price: 899.0, essential: true },
      { id: 'cel-medio', name: 'Celular intermediário', icon: '📱', price: 1799.0, essential: false },
      { id: 'cel-top', name: 'Celular top de linha', icon: '📲', price: 4999.0, essential: false },
      { id: 'capinha', name: 'Capinha protetora', icon: '🛡️', price: 49.9, essential: false },
      { id: 'fone-bt', name: 'Fone sem fio', icon: '🎧', price: 239.0, essential: false },
    ],
  },
  moda: {
    title: 'Moda e Tênis',
    icon: '👟',
    tip: 'Marca famosa nem sempre significa melhor custo-benefício. Compare qualidade e preço.',
    items: [
      { id: 'camiseta', name: 'Camiseta básica', icon: '👕', price: 59.9, essential: true },
      { id: 'calca', name: 'Calça jeans', icon: '👖', price: 149.9, essential: true },
      { id: 'tenis-basico', name: 'Tênis básico', icon: '👟', price: 199.0, essential: true },
      { id: 'tenis-marca', name: 'Tênis de marca famosa', icon: '👟', price: 549.0, essential: false },
      { id: 'jaqueta', name: 'Jaqueta', icon: '🧥', price: 229.0, essential: false },
    ],
  },
};

/** Opções de pagamento parcelado (fictícias, para comparar custo total). */
export const INSTALLMENTS = [
  { id: 'avista', label: 'À vista (Pix) com 5% de desconto', n: 1, rate: 0, discount: 0.05 },
  { id: '3x', label: '3× sem juros no cartão', n: 3, rate: 0, discount: 0 },
  { id: '12x', label: '12× com juros (2,99% ao mês)', n: 12, rate: 0.0299, discount: 0 },
];

export function installmentPlan(price: number, opt: (typeof INSTALLMENTS)[number]) {
  const base = price * (1 - opt.discount);
  if (opt.rate === 0) return { parcela: base / opt.n, total: base };
  const i = opt.rate;
  const pmt = (base * i) / (1 - Math.pow(1 + i, -opt.n));
  return { parcela: pmt, total: pmt * opt.n };
}

// ------------------------------------------------------------------
// Ambientes internos: pontos de interação
// ------------------------------------------------------------------

export type StationModel =
  | 'shelf'
  | 'crates'
  | 'fridge'
  | 'counter'
  | 'buffet'
  | 'table'
  | 'screen'
  | 'kiosk'
  | 'board'
  | 'desk'
  | 'store'
  | 'globe'
  | 'vault'
  | 'blocks'
  | 'portal'
  | 'bookshelf'
  | 'boutique'
  | 'bed'
  | 'wardrobe'
  | 'piggy'
  | 'pc'
  | 'door';

export interface Station {
  id: string;
  label: string;
  icon: string;
  verb: string; // ação mostrada no botão (ex.: "Servir-se")
  hint: string; // o que fazer aqui
  model: StationModel;
  pos: [number, number];
  panel: string;
  color?: string;
  staff?: boolean; // atendente atrás do balcão
}

export interface Interior {
  id: PlaceId;
  env: EnvId;
  intro: string;
  floor: string;
  wall: string;
  accent: string;
  stations: Station[];
}

const exit: Station = { id: 'saida', label: 'Saída', icon: '🚪', verb: 'Sair para a rua', hint: 'Volte para a cidade.', model: 'door', pos: [0, 7.2], panel: 'exit' };
const lesson = (env: EnvId, pos: [number, number], label = 'Lousa da aula'): Station => ({ id: 'aula', label, icon: '🎬', verb: 'Assistir à mini-aula', hint: 'Assista à aula narrada pela Lina e pelo Lume e responda ao quiz.', model: 'board', pos, panel: `lessons:${env}` });

const BASE_INTERIORS: Record<Exclude<PlaceId, 'escape1' | 'escape2' | 'escape3' | 'escape4' | 'portal1' | 'portal2'>, Interior> = {
  mercado: {
    id: 'mercado',
    env: 'cidade',
    intro: 'Bem-vindo ao Mercado! Aqui é só compra: pegue produtos nas prateleiras comparando o preço por quilo ou litro e depois pague no caixa. As aulas e o planejamento ficam no Banco.',
    floor: '#e7e5e4',
    wall: '#fef2f2',
    accent: '#ef4444',
    stations: [
      { id: 'graos', label: 'Grãos e mercearia', icon: '🍚', verb: 'Pegar produtos', hint: 'Compare marcas pelo preço por kg.', model: 'shelf', pos: [-8.5, -6.4], panel: 'shelf:graos', color: '#f59e0b' },
      { id: 'horti', label: 'Hortifrúti', icon: '🍎', verb: 'Escolher frutas e verduras', hint: 'Frutas da estação costumam ser mais baratas.', model: 'crates', pos: [-3, -6.4], panel: 'shelf:horti', color: '#16a34a' },
      { id: 'frios', label: 'Laticínios e bebidas', icon: '🥛', verb: 'Pegar bebidas', hint: 'Embalagem maior nem sempre é mais barata por litro.', model: 'fridge', pos: [2.5, -6.6], panel: 'shelf:frios', color: '#38bdf8' },
      { id: 'doces', label: 'Doces e lanches', icon: '🍫', verb: 'Ver doces', hint: 'Supérfluos: cabem no orçamento?', model: 'shelf', pos: [8, -6.4], panel: 'shelf:doces', color: '#ec4899' },
      { id: 'caixa', label: 'Caixa', icon: '🧾', verb: 'Pagar as compras', hint: 'Confira o carrinho e escolha como pagar.', model: 'counter', pos: [7.5, 2], panel: 'checkout:mercado', staff: true },
      exit,
    ],
  },
  shopping: {
    id: 'shopping',
    env: 'cidade',
    intro: 'Bem-vindo ao Shopping! Entre nas lojas, compare o custo total (à vista × parcelado) e pense se a compra cabe no orçamento.',
    floor: '#f5f3ff',
    wall: '#ede9fe',
    accent: '#a855f7',
    stations: [
      { id: 'brinquedos', label: 'Loja de Brinquedos', icon: '🧸', verb: 'Comprar brinquedo', hint: 'Desejo ou necessidade?', model: 'store', pos: [-8, -6.2], panel: 'store:brinquedos', color: '#f59e0b', staff: true },
      { id: 'celulares', label: 'Loja de Celulares', icon: '📱', verb: 'Comprar celular', hint: 'Compare o custo total do parcelado.', model: 'store', pos: [0, -6.6], panel: 'store:celulares', color: '#2563eb', staff: true },
      { id: 'moda', label: 'Moda e Tênis', icon: '👟', verb: 'Comprar roupa ou tênis', hint: 'Marca famosa × custo-benefício.', model: 'store', pos: [8, -6.2], panel: 'store:moda', color: '#ec4899', staff: true },
      { id: 'burger', label: 'Big Lanche', icon: '🍔', verb: 'Conhecer a Big Lanche', hint: 'Você pode ser cliente e também acionista (BURG).', model: 'boutique', pos: [-10, 0.2], panel: 'brand:burger', color: '#ea580c', staff: true },
      { id: 'lumiere', label: 'Louis Vuitron', icon: '👜', verb: 'Conhecer a Louis Vuitron', hint: 'Marca forte não é ação sem risco (LUXE).', model: 'boutique', pos: [-5, 0.2], panel: 'brand:lumiere', color: '#be185d' },
      { id: 'varejo', label: 'Magazine Lucila', icon: '🛍️', verb: 'Conhecer o Magazine Lucila', hint: 'Vende mais quando a economia vai bem (VARJ3).', model: 'boutique', pos: [5, 0.2], panel: 'brand:varejo', color: '#2563eb' },
      { id: 'pixel', label: 'Pixel Games', icon: '🎮', verb: 'Conhecer o Pixel Games', hint: 'Estúdio com cotas tokenizadas.', model: 'boutique', pos: [10, 0.2], panel: 'brand:pixel', color: '#7c3aed', staff: true },
      { id: 'atm', label: 'Caixa eletrônico', icon: '🏧', verb: 'Ver minha carteira', hint: 'Confira saldo e histórico de compras.', model: 'kiosk', pos: [6, 4.6], panel: 'wallet' },
      exit,
    ],
  },
  restaurante: {
    id: 'restaurante',
    env: 'cidade',
    intro: 'Bem-vindo ao Restaurante! Sirva-se no buffet por quilo, escolha uma bebida, coma à mesa e pague a conta no caixa.',
    floor: '#fef3c7',
    wall: '#ffedd5',
    accent: '#f97316',
    stations: [
      { id: 'buffet', label: 'Buffet por quilo', icon: '🍽️', verb: 'Servir-se no buffet', hint: `Monte seu prato: cada 100 g custa R$ ${(BUFFET_PRICE_KG / 10).toFixed(2)}.`, model: 'buffet', pos: [-4.5, -6.4], panel: 'buffet', staff: true },
      { id: 'bebidas', label: 'Bebidas e sobremesas', icon: '🧃', verb: 'Escolher bebida ou sobremesa', hint: 'Bebidas aumentam bastante a conta!', model: 'fridge', pos: [3.5, -6.6], panel: 'shelf:bebidas', color: '#f97316' },
      { id: 'cardapio', label: 'Cardápio do dia', icon: '📋', verb: 'Comparar prato feito × buffet', hint: 'Qual sai mais em conta para você?', model: 'board', pos: [9, -5.5], panel: 'menu' },
      { id: 'mesa', label: 'Mesa', icon: '🪑', verb: 'Sentar e comer', hint: 'Coma o que você se serviu.', model: 'table', pos: [-2, 1.5], panel: 'eat' },
      { id: 'caixa', label: 'Caixa', icon: '🧾', verb: 'Pagar a conta', hint: 'Confira a conta e a taxa de serviço opcional.', model: 'counter', pos: [7.5, 2], panel: 'checkout:restaurante', staff: true },
      exit,
    ],
  },
  banco: {
    id: 'banco',
    env: 'banco',
    intro: 'Bem-vindo ao Banco e Tesouro! Planeje o orçamento e as metas, assista à aula de planejamento, deposite no guichê, aplique em renda fixa no totem do Tesouro e simule juros no telão.',
    floor: '#e2e8f0',
    wall: '#eff6ff',
    accent: '#1d4ed8',
    stations: [
      { id: 'guiche', label: 'Guichê do caixa', icon: '🏦', verb: 'Depositar ou sacar', hint: 'Use a poupança e veja o saldo da conta.', model: 'counter', pos: [-6.5, -6], panel: 'bank', staff: true },
      { id: 'tesouro', label: 'Totem do Tesouro', icon: '📜', verb: 'Aplicar em renda fixa', hint: 'Compare taxa, prazo, liquidez e impostos.', model: 'kiosk', pos: [0, -6.4], panel: 'treasury' },
      { id: 'juros', label: 'Simulador de juros', icon: '❄️', verb: 'Simular juros compostos', hint: 'Veja a bola de neve dos juros.', model: 'screen', pos: [6.5, -7.3], panel: 'interest' },
      { id: 'cofre', label: 'Cofre da reserva', icon: '🔐', verb: 'Entender a reserva de emergência', hint: 'Para que serve e onde guardar.', model: 'vault', pos: [9.5, -2], panel: 'topic:consumo-metas' },
      { id: 'carteira', label: 'Extrato', icon: '👛', verb: 'Ver minha carteira', hint: 'Acompanhe aplicações e resultados.', model: 'kiosk', pos: [-3.5, 3], panel: 'wallet' },
      { id: 'orcamento', label: 'Mural do orçamento', icon: '📒', verb: 'Organizar orçamento', hint: 'Planeje receitas e despesas do mês.', model: 'kiosk', pos: [3.5, 3], panel: 'budget' },
      { id: 'inflacao', label: 'Painel da inflação', icon: '📈', verb: 'Ver poder de compra', hint: 'Veja quanto o dinheiro parado perde.', model: 'kiosk', pos: [7.5, 3], panel: 'inflation' },
      { id: 'metas', label: 'Totem de Metas', icon: '🎯', verb: 'Criar uma meta', hint: 'Quer algo caro? Planeje e guarde aos poucos.', model: 'kiosk', pos: [-6.2, 5.6], panel: 'goals' },
      { ...lesson('cidade', [-9.7, 3.4], 'Lousa do planejamento (aula 1)'), id: 'aula1', verb: 'Assistir à aula de planejamento' },
      { ...lesson('banco', [-9.7, 0.2], 'Lousa da renda fixa (aula 2)'), verb: 'Assistir à aula de renda fixa' },
      exit,
    ],
  },
  financeiro: {
    id: 'financeiro',
    env: 'financeiro',
    intro: 'Este é o Centro Financeiro! Acompanhe o telão do pregão, negocie na mesa de operações e compare carteiras.',
    floor: '#1e293b',
    wall: '#312e81',
    accent: '#7c3aed',
    stations: [
      { id: 'pregao', label: 'Telão do pregão', icon: '📊', verb: 'Ver cotações ao vivo', hint: 'Os preços mudam todo dia com as notícias.', model: 'screen', pos: [0, -7.3], panel: 'trading' },
      { id: 'mesa', label: 'Mesa de operações', icon: '📈', verb: 'Comprar e vender ações', hint: 'Pesquise empresas, gráficos e negocie.', model: 'desk', pos: [-6, -5.5], panel: 'stocks' },
      { id: 'carteiras', label: 'Simulador de carteiras', icon: '🧺', verb: 'Comparar carteiras', hint: 'Concentrada × diversificada numa crise.', model: 'kiosk', pos: [6, -5.8], panel: 'portfolio' },
      { id: 'noticias', label: 'Terminal de notícias', icon: '📰', verb: 'Ler notícias', hint: 'Identifique os setores afetados.', model: 'kiosk', pos: [10, -1.5], panel: 'news' },
      ...(LEAN ? [
        { id: 'cotasboard', label: 'Painel de cotas', icon: '🪙', verb: 'Ver cotas e variações', hint: 'Cotas tokenizadas fictícias: preços e variações.', model: 'kiosk' as const, pos: [-9.8, 3.6] as [number, number], panel: 'cotasboard' },
        { id: 'mycotas', label: 'Minhas cotas', icon: '🧾', verb: 'Ver minhas cotas', hint: 'Quanto você tem e quanto vale.', model: 'kiosk' as const, pos: [-5, 5.6] as [number, number], panel: 'mycotas' },
        { id: 'taxlab', label: 'Guichê fiscal', icon: '🧮', verb: 'Impostos internacionais', hint: 'Situações simuladas de tributação.', model: 'desk' as const, pos: [8.5, 4.2] as [number, number], panel: 'taxlab' },
        { id: 'celular', label: 'Celular', icon: '📱', verb: 'Praticar: a Bolsa e as cotas no celular', hint: 'Bolsa Mundial, Mercado de Cotas e Cotas Mundiais no celular, com o guia do que fazer.', model: 'kiosk' as const, pos: [3.5, 2.5] as [number, number], panel: 'phone:financeiro', color: '#22d3ee' },
      ] : []),
      lesson('financeiro', [-10.6, -2.4], 'Auditório (aulas 3 e 4)'),
      exit,
    ],
  },
  cotasmkt: {
    id: 'cotasmkt',
    env: 'cidade',
    intro: 'Bem-vindo ao Mercado de Cotas! Aqui você compra e vende cotas tokenizadas de empresas FICTÍCIAS do jogo, vê preços e variações e acompanha sua participação em cada empresa. Atenção: cota tokenizada fictícia não é ação real da bolsa!',
    floor: '#ecfeff',
    wall: '#155e75',
    accent: '#0891b2',
    stations: [
      { id: 'balcao', label: 'Balcão de cotas', icon: '🪙', verb: 'Comprar e vender cotas', hint: 'Cotas de empresas do seu país e de outros jogadores.', model: 'counter', pos: [-6, -5], panel: 'cotas', staff: true },
      { id: 'mundo', label: 'Balcão internacional', icon: '🌐', verb: 'Cotas em outras moedas', hint: 'Compre a moeda no Câmbio antes.', model: 'counter', pos: [6, -5], panel: 'cotasint', staff: true },
      { id: 'painel', label: 'Painel de preços e variações', icon: '📊', verb: 'Ver preços e variações', hint: 'Veja quem sobe, quem cai e a participação nas empresas.', model: 'screen', pos: [0, -7.3], panel: 'cotasboard' },
      { id: 'minhas', label: 'Minhas cotas', icon: '🧾', verb: 'Ver minhas cotas e valores', hint: 'Quanto você tem e quanto vale cada participação.', model: 'kiosk', pos: [6.5, 1], panel: 'mycotas' },
      { id: 'imposto', label: 'Guichê fiscal', icon: '🧮', verb: 'Impostos sobre cotas', hint: 'Situações simuladas de tributação internacional.', model: 'desk', pos: [-6.5, 1], panel: 'taxlab' },
      lesson('empresarial', [-9.5, 4.5], 'Auditório (cotas tokenizadas)'),
      exit,
    ],
  },
  empresarial: {
    id: 'empresarial',
    env: 'empresarial',
    intro: 'Bem-vindo ao Distrito Empresarial! Crie e gerencie sua empresa no escritório, tokenize-a na sala de reunião e negocie cotas no balcão.',
    floor: '#f1f5f9',
    wall: '#fff7ed',
    accent: '#ea580c',
    stations: [
      { id: 'escritorio', label: 'Meu escritório', icon: '🏢', verb: 'Gerenciar minha empresa', hint: 'Preço, estoque, melhorias e resultados.', model: 'desk', pos: [-6.5, -5.5], panel: 'company' },
      { id: 'reuniao', label: 'Sala de reunião', icon: '🪙', verb: 'Tokenizar a empresa', hint: 'Divida a empresa em cotas e ofereça.', model: 'table', pos: [1.5, -5], panel: 'company' },
      { id: 'cotas', label: 'Balcão do Mercado de Cotas', icon: '🏪', verb: 'Comprar cotas', hint: 'Compare empresas e participações.', model: 'counter', pos: [8, -3], panel: 'cotas', staff: true },
      { id: 'socios', label: 'Rede de sócios', icon: '👥', verb: 'Chamar amigos', hint: 'Multiplayer: negocie cotas com amigos.', model: 'kiosk', pos: [-3, 3], panel: 'friends' },
      lesson('empresarial', [-9.5, 1.5], 'Auditório (aulas 5 a 7)'),
      exit,
    ],
  },
  digital: {
    id: 'digital',
    env: 'digital',
    intro: 'Bem-vindo ao Mundo Digital! Inspecione a parede de blocos, emita um token demonstrativo e treine segurança digital.',
    floor: '#0f172a',
    wall: '#082f49',
    accent: '#06b6d4',
    stations: [
      { id: 'blocos', label: 'Parede do registro', icon: '⛓️', verb: 'Inspecionar blocos', hint: 'Tente alterar um bloco e veja a cadeia quebrar.', model: 'blocks', pos: [0, -7.3], panel: 'ledger' },
      { id: 'emissao', label: 'Estação de emissão', icon: '🪙', verb: 'Emitir token demonstrativo', hint: 'Emissor, contrato, rede e custódia.', model: 'kiosk', pos: [-6.5, -3.5], panel: 'token' },
      { id: 'seguranca', label: 'Terminal de segurança', icon: '🛡️', verb: 'Resolver situações', hint: 'Identifique golpes.', model: 'desk', pos: [6.5, -3.5], panel: 'security' },
      { id: 'comparar', label: 'Painel comparativo', icon: '🔀', verb: 'Comparar ação × cota × token', hint: 'Direitos, riscos e limitações.', model: 'screen', pos: [9.5, 1.5], panel: 'compare' },
      lesson('digital', [-9.5, 1.5]),
      exit,
    ],
  },
  cambio: {
    id: 'cambio',
    env: 'cambio',
    intro: 'Bem-vindo ao Centro de Câmbio! Troque moedas no guichê e veja na vitrine como o dólar muda o preço dos importados.',
    floor: '#fefce8',
    wall: '#fef9c3',
    accent: '#ca8a04',
    stations: [
      { id: 'guiche', label: 'Guichê de câmbio', icon: '💱', verb: 'Trocar moedas', hint: 'Repare no spread entre compra e venda.', model: 'counter', pos: [0, -6], panel: 'fx', staff: true },
      { id: 'vitrine', label: 'Vitrine de importados', icon: '📦', verb: 'Ver preços em dólar', hint: 'Câmbio muda o preço em reais.', model: 'store', pos: [7.5, -5.5], panel: 'imports', color: '#ca8a04' },
      { id: 'carteira', label: 'Saldos em moedas', icon: '👛', verb: 'Ver minha carteira', hint: 'Seus saldos fictícios em cada moeda.', model: 'kiosk', pos: [4, 3], panel: 'wallet' },
      { id: 'imposto', label: 'Guichê fiscal internacional', icon: '🧮', verb: 'Impostos internacionais', hint: 'Situações simuladas: offshore, cotas tokenizadas e obrigações.', model: 'desk', pos: [-6, 4], panel: 'taxlab' },
      lesson('cambio', [-9.5, -2]),
      exit,
    ],
  },
  global: {
    id: 'global',
    env: 'global',
    intro: 'Bem-vindo ao Centro Global! Explore o globo das bolsas, opere ativos internacionais e entre no portal da missão.',
    floor: '#ecfeff',
    wall: '#ccfbf1',
    accent: '#0d9488',
    stations: [
      { id: 'globo', label: 'Globo das bolsas', icon: '🌍', verb: 'Explorar mercados', hint: 'Nova York, Londres, Tóquio e São Paulo.', model: 'globe', pos: [0, -4], panel: 'worldmap' },
      { id: 'missao', label: 'Portal da missão', icon: '🏆', verb: 'Iniciar a missão internacional', hint: 'Meu Primeiro Investimento Internacional.', model: 'portal', pos: [7.5, -6.5], panel: 'mission' },
      { id: 'terminal', label: 'Terminal internacional', icon: '🌎', verb: 'Operar ativos internacionais', hint: 'Ações, ETFs e RSDRs.', model: 'desk', pos: [-7, -5.5], panel: 'stocks' },
      { id: 'cambio', label: 'Câmbio rápido', icon: '💱', verb: 'Converter moedas', hint: 'Ativos lá fora pedem moeda estrangeira.', model: 'kiosk', pos: [5, 3], panel: 'fx' },
      lesson('global', [-9.5, 1.5], 'Auditório (aulas 10 a 13)'),
      exit,
    ],
  },
  conectada: {
    id: 'conectada',
    env: 'conectada',
    intro: 'Bem-vindo à Economia Global Conectada! Leia o telão de notícias e tome decisões na mesa de cenários.',
    floor: '#fdf2f8',
    wall: '#fce7f3',
    accent: '#db2777',
    stations: [
      { id: 'telao', label: 'Telão de notícias', icon: '📡', verb: 'Ler notícias do dia', hint: 'Quais setores foram afetados?', model: 'screen', pos: [0, -7.3], panel: 'news' },
      { id: 'cenario', label: 'Mesa de cenários', icon: '♟️', verb: 'Tomar uma decisão', hint: 'Compare decisões e consequências.', model: 'table', pos: [-5, -2], panel: 'scenario' },
      { id: 'empresa', label: 'Efeitos na empresa', icon: '🏢', verb: 'Analisar minha empresa', hint: 'Resultados e histórico de decisões.', model: 'desk', pos: [6.5, -3.5], panel: 'company' },
      lesson('conectada', [-9.5, 2]),
      exit,
    ],
  },
  casa: {
    id: 'casa',
    env: 'cidade',
    intro: 'Bem-vindo ao seu quarto! Aqui você descansa, organiza o orçamento, guarda dinheiro no cofrinho e acompanha seus investimentos.',
    floor: '#fef9c3',
    wall: '#e0f2fe',
    accent: '#f59e0b',
    stations: [
      { id: 'cama', label: 'Cama', icon: '🛏️', verb: 'Dormir (avança 1 semana)', hint: 'Descansar também é importante. O tempo passa e seus investimentos rendem (ou oscilam).', model: 'bed', pos: [-8, -5.6], panel: 'rest', color: '#60a5fa' },
      { id: 'escrivaninha', label: 'Escrivaninha', icon: '📒', verb: 'Organizar o orçamento', hint: 'Anote quanto entra e quanto sai. Gaste menos do que ganha!', model: 'desk', pos: [0, -6.2], panel: 'budget' },
      { id: 'computador', label: 'Computador', icon: '💻', verb: 'Ver meus investimentos', hint: 'Acompanhe a carteira e a Bolsa sem sair de casa.', model: 'pc', pos: [8, -5.8], panel: 'portfolio', color: '#2563eb' },
      { id: 'cofrinho', label: 'Cofrinho', icon: '🐷', verb: 'Guardar para uma meta', hint: 'Um pouquinho todo mês vira muito: crie uma meta.', model: 'piggy', pos: [-6, 3.6], panel: 'goals', color: '#ec4899' },
      { id: 'guardaroupa', label: 'Guarda-roupa', icon: '👕', verb: 'Trocar de visual', hint: 'Mude a roupa, o cabelo e as cores do seu avatar.', model: 'wardrobe', pos: [10.5, 1.5], panel: 'avatar', color: '#b45309' },
      { id: 'mural', label: 'Mural de conquistas', icon: '🏆', verb: 'Ver meu progresso', hint: 'Suas conquistas e o relatório de aprendizagem.', model: 'board', pos: [5, 3.6], panel: 'report' },
      exit,
    ],
  },
  biblioteca: {
    id: 'biblioteca',
    env: 'biblioteca',
    intro: 'Bem-vindo à Biblioteca Financeira! Escolha uma estante ou terminal para estudar.',
    floor: '#f0fdf4',
    wall: '#dcfce7',
    accent: '#16a34a',
    stations: [
      { id: 'estantes', label: 'Estante de módulos', icon: '📚', verb: 'Estudar um módulo', hint: '8 módulos com 39 conteúdos.', model: 'bookshelf', pos: [-7, -6.6], panel: 'lib:modulos' },
      { id: 'videos', label: 'Sala de mini-aulas', icon: '🎬', verb: 'Assistir mini-aulas', hint: 'Aulas narradas pela Lina e pelo Lume, com quiz.', model: 'screen', pos: [0, -7.3], panel: 'lib:videos' },
      { id: 'quizzes', label: 'Terminal de quizzes', icon: '❓', verb: 'Fazer um quiz', hint: 'Teste o que aprendeu.', model: 'desk', pos: [7, -5], panel: 'lib:quizzes' },
      { id: 'glossario', label: 'Glossário', icon: '🔤', verb: 'Consultar termos', hint: 'Significados de termos financeiros.', model: 'kiosk', pos: [-4, 3], panel: 'lib:glossario' },
      { id: 'simuladores', label: 'Simuladores', icon: '🧮', verb: 'Usar simuladores', hint: 'Juros, inflação, câmbio e cotas.', model: 'kiosk', pos: [4, 3], panel: 'lib:simuladores' },
      exit,
    ],
  },
};

/** As fases do Escape Room abrem a própria tela; aqui só há um interior reserva para manter os tipos completos. */
export const INTERIORS: Record<PlaceId, Interior> = { ...BASE_INTERIORS, escape1: BASE_INTERIORS.casa, escape2: BASE_INTERIORS.casa, escape3: BASE_INTERIORS.casa, escape4: BASE_INTERIORS.casa, portal1: BASE_INTERIORS.casa, portal2: BASE_INTERIORS.casa };

/** Versão Glina: cada edifício ganha o jogo do seu tema e a foto do ponto turístico. */
if (LEAN) {
  // Versão Glina: nos 5 edifícios (em todas as cidades) o conteúdo antigo é TROCADO pelo do tema de cada um.
  // 📱 celular de parede: a atividade prática do tema no celular, com o passo a passo
  const cel = (id: string, verb: string, pos: [number, number] = [-4, 3]): Station => ({ id: 'celular', label: 'Celular', icon: '📱', verb, hint: 'Pratique no celular com o guia do que fazer.', model: 'kiosk', pos, panel: `phone:${id}`, color: '#22d3ee' });
  const set = (id: 'empresarial' | 'digital' | 'conectada' | 'global' | 'biblioteca', intro: string, list: Station[]) => { BASE_INTERIORS[id].intro = intro; BASE_INTERIORS[id].stations = [...list, exit]; };
  const foto = (id: string, pos: [number, number] = [7, -3]): Station => ({ id: 'foto', label: 'Foto do ponto turístico', icon: '📷', verb: 'Assistir à HQ do ponto turístico', hint: 'A Lina e o Lume mostram a foto real do ponto turístico e o tema deste prédio numa HQ.', model: 'screen', pos, panel: `game:foto-${id}` });
  set('empresarial', 'Edifício 1 · Primeiro passo para investir no exterior. Toque no celular da parede: abra sua conta, faça o primeiro câmbio e compre uma ação estrangeira.', [
    { id: 'jogo', label: 'Celular: abra sua conta', icon: '📲', verb: 'Abrir conta numa corretora', hint: 'Abra uma conta em uma corretora (experiências no celular), faça seu primeiro câmbio de moedas e compre uma ação estrangeira.', model: 'kiosk', pos: [-5, -3], panel: 'game:conta' },
    cel('empresarial', 'Praticar: Mercado de Cotas no celular'),
    foto('empresarial'),
  ]);
  set('digital', 'Edifício 2 · Conceitos importantes: cota, token, cotas tokenizadas e offshore. Assista à HQ da Lina e do Lume e monte a cruzadinha na tela grande.', [
    { id: 'explica', label: 'HQ: conceitos explicados', icon: '🎬', verb: 'Assistir à HQ dos 4 conceitos', hint: 'A Lina e o Lume explicam cota, token, cotas tokenizadas e offshore numa HQ.', model: 'board', pos: [-8, -3], panel: 'game:explica-cotas' },
    { id: 'jogo', label: 'Tela grande: cruzadinha', icon: '🧩', verb: 'Montar a cruzadinha', hint: 'A cruzadinha é editável: você pode colocar suas próprias palavras.', model: 'screen', pos: [0, -7], panel: 'game:cruza' },
    cel('digital', 'Praticar: cotas tokenizadas no celular'),
    foto('digital', [8, -3]),
  ]);
  set('conectada', 'Edifício 3 · Tetris Financeiro: Ação ou Cotas Tokenizadas? Encaixe cada bloco na coluna certa.', [
    { id: 'jogo', label: 'Tetris Financeiro', icon: '🧱', verb: 'Jogar: Ação ou Cotas Tokenizadas?', hint: 'Escolha um bloco, leia a característica e coloque no recipiente correto.', model: 'screen', pos: [-4, -3], panel: 'game:tetris' },
    cel('conectada', 'Praticar: cotas internacionais no celular'),
    foto('conectada'),
  ]);
  set('global', 'Edifício 4 · Impostos (quando paga, qual imposto e quanto custa) e a Batalha Financeira (batalha naval retrô com tesouros).', [
    { id: 'jogo', label: 'HQ dos impostos', icon: '🎬', verb: 'Assistir à HQ dos impostos', hint: 'A Lina e o Lume mostram quando se paga imposto, qual e quanto custa.', model: 'board', pos: [-6, -3], panel: 'game:impostos' },
    { id: 'batalha', label: 'Batalha Financeira', icon: '⚓', verb: 'Jogar a Batalha Financeira', hint: 'Batalha naval retrô: ache os 5 tesouros financeiros e responda às perguntas.', model: 'screen', pos: [1, -6.5], panel: 'game:batalha' },
    cel('global', 'Praticar: mercado de cotas e impostos no celular'),
    foto('global'),
  ]);
  set('biblioteca', 'Edifício 5 · Blockchain, ação, carteira e custódia. Clique na máquina de fliperama para começar o jogo.', [
    { id: 'explica', label: 'HQ: conceitos explicados', icon: '🎬', verb: 'Assistir à HQ dos 4 conceitos', hint: 'A Lina e o Lume explicam blockchain, ação, carteira e custódia numa HQ.', model: 'board', pos: [-8, -3], panel: 'game:explica-ativos' },
    { id: 'arcade', label: 'Fliperama: Blockchain – O Desafio', icon: '🕹️', verb: 'Jogar o fliperama', hint: 'Clique na máquina de fliperama para jogar.', model: 'kiosk', pos: [5, -4], panel: 'game:arcade' },
    cel('biblioteca', 'Praticar: carteira e custódia no celular'),
    foto('biblioteca', [9, 2]),
  ]);
}
