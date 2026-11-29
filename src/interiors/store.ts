import { STOREFRONT_MAP } from '../data/storefronts';
import type { Company } from '../types';
import type { Interior, Station } from './data';

/** Loja que o jogador está visitando: empresa da cidade/shopping (id da fachada) ou empresa própria ("my:<id>"). */
export interface StoreVisit {
  id: string;
  /** de onde veio: um prédio (ex.: shopping) ou a rua (null) */
  from: import('../types').PlaceId | null;
}

const exit = (from: StoreVisit['from']): Station => ({
  id: 'saida',
  label: 'Saída',
  icon: '🚪',
  verb: from === 'shopping' ? 'Voltar para o shopping' : 'Sair para a rua',
  hint: from === 'shopping' ? 'Volte para os corredores do shopping.' : 'Volte para a cidade.',
  model: 'door',
  pos: [0, 7.2],
  panel: 'exit',
});

/** Lojas do shopping que já têm vitrine própria de produtos. */
const STORE_PANEL: Record<string, string> = { 'moda-co': 'moda', 'brinquedos-co': 'brinquedos', 'celulares-co': 'celulares' };

export function storeName(v: StoreVisit, companies: Company[]) {
  if (v.id.startsWith('my:')) {
    const c = companies.find((x) => x.id === v.id.slice(3));
    return { name: c?.name ?? 'Minha empresa', icon: '⭐', color: c?.color ?? '#f59e0b', sector: 'Sua empresa' };
  }
  const sf = STOREFRONT_MAP[v.id];
  return { name: sf?.name ?? 'Loja', icon: sf?.icon ?? '🏢', color: sf?.color ?? '#64748b', sector: sf?.sector ?? 'Empresa' };
}

/** Monta o interior de qualquer empresa: dá para entrar em todas, inclusive nas suas. */
export function storeInterior(v: StoreVisit, companies: Company[]): Interior {
  if (v.id.startsWith('my:')) {
    const c = companies.find((x) => x.id === v.id.slice(3));
    const color = c?.color ?? '#f59e0b';
    const own = c?.products?.some((p) => p.production === 'propria') ?? c?.product.production === 'propria';
    return {
      id: 'shopping',
      env: 'empresarial',
      intro: `Bem-vindo à sua empresa, ${c?.name ?? ''}! Veja a vitrine com seus produtos, ${own ? 'visite a fábrica, ' : ''}confira o caixa e gerencie tudo no escritório.`,
      floor: '#f8fafc',
      wall: '#fff7ed',
      accent: color,
      stations: [
        { id: 'vitrine', label: 'Vitrine dos produtos', icon: '🛍️', verb: 'Ver a vitrine', hint: 'Seus produtos, preços e quanto tem pronto para vender.', model: 'shelf', pos: [-7, -6.4], panel: `myshelf:${c?.id}`, color },
        ...(own ? [{ id: 'fabrica', label: 'Fábrica', icon: '🏭', verb: 'Ver a fábrica', hint: 'Matéria-prima entra, produto pronto sai: a fábrica entrega um tanto por dia.', model: 'crates' as const, pos: [0, -6.4] as [number, number], panel: `myshelf:${c?.id}`, color }] : [{ id: 'estoque', label: 'Estoque', icon: '📦', verb: 'Ver o estoque', hint: 'O que o fornecedor entregou e está pronto para vender.', model: 'crates' as const, pos: [0, -6.4] as [number, number], panel: `myshelf:${c?.id}`, color }]),
        { id: 'caixa', label: 'Caixa da empresa', icon: '🧾', verb: 'Ver o caixa e os resultados', hint: 'Quanto a empresa tem e quanto lucrou.', model: 'counter', pos: [7.5, 2], panel: `myresults:${c?.id}`, staff: true },
        { id: 'escritorio', label: 'Escritório do dono', icon: '💼', verb: 'Gerenciar a empresa', hint: 'Produtos, preços, estoque, cotas, Bolsa e venda da empresa.', model: 'pc', pos: [-6, 3], panel: `mycompany:${c?.id}` },
        exit(v.from),
      ],
    };
  }
  const sf = STOREFRONT_MAP[v.id];
  const color = sf?.color ?? '#64748b';
  const shop = STORE_PANEL[v.id] ? `store:${STORE_PANEL[v.id]}` : `shopbuy:${v.id}`;
  const owner = sf?.ownerIds?.[0];
  return {
    id: 'shopping',
    env: sf?.zone === 'avenida' ? 'financeiro' : 'cidade',
    intro: `Bem-vindo à ${sf?.name ?? 'loja'}! Você pode comprar como cliente, conhecer a empresa${owner ? ', conversar com quem é dono' : ''} e ver como investir nela.`,
    floor: '#f1f5f9',
    wall: '#f8fafc',
    accent: color,
    stations: [
      { id: 'balcao', label: 'Produtos e serviços', icon: '🛒', verb: 'Comprar como cliente', hint: 'Toda compra vira faturamento da empresa. Cabe no seu orçamento?', model: 'shelf', pos: [-6, -6.4], panel: shop, color, staff: true },
      { id: 'sobre', label: 'Sobre a empresa', icon: sf?.icon ?? '🏢', verb: 'Conhecer a empresa e investir', hint: 'Veja ações ou cotas, donos e acionistas. Ser cliente não é o mesmo que ser sócio!', model: 'kiosk', pos: [4, -5.8], panel: `storeinfo:${v.id}` },
      ...(owner ? [{ id: 'dono', label: 'Dono(a) da empresa', icon: '🧑‍💼', verb: 'Conversar com quem é dono', hint: 'Pergunte a estratégia e o patrimônio.', model: 'counter' as const, pos: [7.5, 2] as [number, number], panel: `citizen:${owner}`, staff: true }] : []),
      exit(v.from),
    ],
  };
}

/** Itens à venda em cada setor (preços fictícios). */
export function shopItems(storeId: string): { id: string; name: string; icon: string; price: number; essential: boolean }[] {
  const sector = (STOREFRONT_MAP[storeId]?.sector ?? '').toLowerCase();
  const pick = (list: [string, string, number, boolean][]) => list.map(([icon, name, price, essential], i) => ({ id: `${storeId}-${i}`, icon, name, price, essential }));
  if (/financeiro/.test(sector)) return pick([['🧾', 'Consultoria de 30 minutos', 40, false], ['💳', 'Tarifa de cartão (1 mês)', 12, false], ['📘', 'Guia "Investir sem cair em golpes"', 18, true]]);
  if (/energia/.test(sector)) return pick([['💡', 'Kit de lâmpadas LED', 35, true], ['🔋', 'Carregador solar portátil', 90, false]]);
  if (/agro/.test(sector)) return pick([['🌾', 'Cesta de grãos 5 kg', 32, true], ['🌽', 'Pipoca orgânica', 9, false]]);
  if (/saúde/.test(sector)) return pick([['💊', 'Vitamina C', 22, true], ['🩹', 'Kit de primeiros socorros', 45, true], ['🧴', 'Protetor solar', 38, true]]);
  if (/mineração/.test(sector)) return pick([['💎', 'Coleção de minerais', 28, false], ['⛑️', 'Visita guiada à mina', 15, false]]);
  if (/automotivo/.test(sector)) return pick([['🚗', 'Carrinho em miniatura', 25, false], ['🛞', 'Revisão da bicicleta', 50, true]]);
  if (/imobili/.test(sector)) return pick([['🏢', 'Visita guiada ao imóvel', 0, false], ['📄', 'Relatório do fundo (impresso)', 5, false]]);
  if (/luxo/.test(sector)) return pick([['👜', 'Bolsa de grife', 980, false], ['🧣', 'Lenço de seda', 260, false], ['🕶️', 'Óculos de sol', 420, false]]);
  if (/games/.test(sector)) return pick([['🎮', 'Jogo indie', 28, false], ['🪙', 'Pacote de itens do jogo', 8, false]]);
  if (/tecnologia/.test(sector)) return pick([['🔌', 'Cabo USB-C', 25, true], ['🎧', 'Fone sem fio', 120, false], ['☁️', 'Plano de nuvem (1 mês)', 15, false]]);
  if (/alimenta|consumo/.test(sector)) return pick([['🍔', 'Lanche', 22, false], ['🥐', 'Pão de queijo', 6, true], ['🧃', 'Suco natural', 9, false]]);
  if (/sustent/.test(sector)) return pick([['🚲', 'Entrega de bicicleta', 12, true], ['♻️', 'Garrafa reutilizável', 28, false]]);
  return pick([['🧺', 'Compras do dia', 30, true], ['🍬', 'Doces', 7, false], ['🧼', 'Produtos de limpeza', 18, true]]);
}
