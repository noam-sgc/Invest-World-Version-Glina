import type { AppId, EnvId, PlaceId } from '../types';
import { COURSE } from './course';

export interface Lesson {
  id: string;
  number: number;
  title: string;
  env: EnvId;
  topics: string[];
  activities: string[];
  apps: AppId[];
  compact: boolean; // faz parte da jornada compacta
  /** curso ao qual a aula pertence (numeração própria) */
  course?: 'Nacional' | 'Internacional';
}

export const LESSONS: Lesson[] = [
  { id: 'a1', number: 1, title: 'Dinheiro, economia e planejamento financeiro', env: 'cidade', topics: ['dinheiro-economia', 'orcamento', 'consumo-metas'], activities: ['Comprar produtos e comparar preços', 'Identificar gastos necessários e supérfluos', 'Organizar um orçamento fictício', 'Criar uma meta de economia', 'Comparar o poder de compra com inflação', 'Observar o efeito dos juros'], apps: ['carteira', 'banco', 'metas'], compact: false },
  { id: 'a2', number: 2, title: 'Renda fixa, juros e investimentos', env: 'banco', topics: ['renda-fixa', 'tesouro-cdb', 'rentabilidade-liquidez', 'riscos-renda-fixa'], activities: ['Comparar opções de renda fixa', 'Identificar taxas e prazos', 'Escolher uma aplicação fictícia', 'Acompanhar a evolução simulada'], apps: ['tesouro', 'carteira'], compact: false },
  { id: 'a3', number: 3, title: 'Bolsa de Valores, ações e mercado financeiro', env: 'financeiro', topics: ['bolsa-b3', 'acoes-dividendos'], activities: ['Explorar empresas fictícias', 'Comparar ações', 'Simular compras e vendas', 'Acompanhar mudanças nos preços'], apps: ['bolsa', 'carteira'], compact: false },
  { id: 'a4', number: 4, title: 'Fundos, ETFs e diversificação', env: 'financeiro', topics: ['etfs-fiis'], activities: ['Conhecer fundos fictícios', 'Comparar carteiras concentradas e diversificadas'], apps: ['bolsa', 'carteira'], compact: false },
  { id: 'a5', number: 5, title: 'Empreendedorismo e criação de empresas', env: 'empresarial', topics: ['criacao-empresas', 'produtos-precos'], activities: ['Escolher um segmento', 'Criar uma empresa e sua identidade', 'Escolher um terreno e montar a loja'], apps: ['empresa'], compact: false },
  { id: 'a6', number: 6, title: 'Gestão empresarial e resultados', env: 'empresarial', topics: ['custos-lucro'], activities: ['Definir preços', 'Abastecer a loja', 'Realizar vendas fictícias', 'Comprar melhorias', 'Analisar resultados'], apps: ['empresa', 'carteira'], compact: false },
  { id: 'a7', number: 7, title: 'Capital social, participação societária e cotas tokenizadas', env: 'empresarial', topics: ['capital-social', 'o-que-e-cota'], activities: ['Dividir a empresa em cotas', 'Disponibilizar cotas no mercado', 'Comprar cotas de outros jogadores', 'Acompanhar valorização e desvalorização'], apps: ['empresa', 'cotas', 'carteira'], compact: true },
  { id: 'a8', number: 8, title: 'Blockchain, tokens e comparação entre ativos', env: 'digital', topics: ['blockchain-registros', 'representacao-digital', 'acoes-cotas-tokens', 'emissor-custodia', 'direitos-riscos-tokens'], activities: ['Visualizar um registro em blockchain', 'Criar um token demonstrativo', 'Comparar formas de participação', 'Resolver situações de segurança digital'], apps: ['cotas', 'biblioteca', 'carteira'], compact: true },
  { id: 'a9', number: 9, title: 'Moedas, câmbio e comércio internacional', env: 'cambio', topics: ['moedas', 'cambio-conversao', 'spread-custos', 'comercio-internacional'], activities: ['Comparar moedas', 'Simular conversões', 'Observar o impacto do câmbio nos importados'], apps: ['cambio', 'carteira'], compact: true },
  { id: 'a10', number: 10, title: 'Economia mundial e empresas multinacionais', env: 'global', topics: ['economia-mundial'], activities: ['Explorar o mapa mundial', 'Acompanhar notícias econômicas', 'Observar impactos na cidade'], apps: ['noticias', 'bolsa', 'cambio'], compact: false },
  { id: 'a11', number: 11, title: 'Bolsas e índices internacionais', env: 'global', topics: ['bolsas-internacionais', 'indices-estrangeiros'], activities: ['Visitar bolsas internacionais', 'Consultar índices internacionais', 'Comparar mercados'], apps: ['bolsa'], compact: false },
  { id: 'a12', number: 12, title: 'Tipos de investimentos internacionais', env: 'global', topics: ['acoes-etfs-bdrs', 'titulos-fundos-imoveis', 'riscos-internacionais'], activities: ['Explorar ativos internacionais', 'Comparar empresas e fundos', 'Montar uma carteira internacional demonstrativa'], apps: ['bolsa', 'carteira'], compact: true },
  { id: 'a14', number: 14, title: 'Cenários econômicos e decisões estratégicas', env: 'conectada', topics: ['riscos-tipos', 'analise-informacoes'], activities: ['Receber notícia econômica', 'Avaliar efeitos na sua empresa', 'Comparar decisões e consequências'], apps: ['noticias', 'bolsa', 'carteira', 'empresa'], compact: true },
  { id: 'a15', number: 15, title: 'Juros compostos e inflação no dia a dia', env: 'banco', topics: ['inflacao-juros', 'juros-compostos-dia'], activities: ['Simular juros compostos', 'Comparar dívida e investimento', 'Calcular o ganho real'], apps: ['banco', 'tesouro', 'carteira'], compact: false },
  { id: 'a16', number: 16, title: 'Ltda × S.A.: cotas, ações e sócios', env: 'empresarial', topics: ['sociedades-ltda-sa'], activities: ['Comparar cotas e ações', 'Ver o contrato social da sua empresa', 'Abrir capital na Bolsa'], apps: ['empresa', 'bolsa'], compact: false },
  { id: 'a17', number: 17, title: 'Registro de propriedade e cotas tokenizadas', env: 'digital', topics: ['registro-propriedade', 'tokenizacao'], activities: ['Ver onde cada ativo é registrado', 'Inspecionar o registro em blocos', 'Comprar uma cota tokenizada'], apps: ['cotas', 'carteira'], compact: false },
  { id: 'a18', number: 18, title: 'Montando sua carteira', env: 'financeiro', topics: ['carteira-investimentos', 'indices-diversificacao', 'perfil-risco'], activities: ['Separar a reserva de emergência', 'Distribuir por objetivos', 'Rebalancear a carteira'], apps: ['carteira', 'bolsa', 'tesouro'], compact: false },
  { id: 'a19', number: 19, title: 'Offshore: investir fora do país com transparência', env: 'global', topics: ['offshore', 'tributacao'], activities: ['Entender o que é offshore', 'Ver obrigações de declaração', 'Comparar custos e riscos'], apps: ['cambio', 'bolsa', 'carteira'], compact: false },
  { id: 'a22', number: 22, title: 'Impostos internacionais: offshore, cotas tokenizadas e obrigações', env: 'cambio', topics: ['tax-offshore', 'tax-cotas-tokenizadas', 'tax-investimento-internacional', 'tax-obrigacoes-riscos'], activities: ['Calcular imposto sobre dividendos do exterior', 'Calcular ganho de capital de cotas tokenizadas', 'Decidir em situações fiscais simuladas'], apps: ['cambio', 'cotasint', 'carteira'], compact: false, course: 'Internacional' },
  { id: 'a20', number: 20, title: 'Básico para Investimento Internacional', env: 'cambio', topics: ['intl-primeiros-passos', 'intl-corretora-custodia', 'intl-custos-impostos'], activities: ['Trocar moeda no Câmbio', 'Comprar uma ação na Bolsa Mundial', 'Ver o patrimônio em várias moedas'], apps: ['cambio', 'bolsaint', 'cotasint', 'carteira'], compact: false },
  { id: 'a21', number: 21, title: 'Praticando no celular: câmbio, Bolsa Mundial e Cotas Mundiais', env: 'cambio', topics: ['intl-cambio-basico', 'intl-bolsas-cotas', 'intl-risco-diversificacao', 'intl-checklist-pratico'], activities: ['Converter moeda no Câmbio', 'Comparar bolsas BTT e BCN', 'Comprar uma cota mundial', 'Ver o patrimônio em várias moedas'], apps: ['cambio', 'bolsaint', 'cotasint', 'carteira'], compact: false },
  { id: 'i1', number: 0, title: 'Bolsa e ações no mundo', env: 'financeiro', topics: ['bolsa-b3', 'acoes-dividendos', 'intl-acoes-bolsa-mundial'], activities: ['Comparar BTT e BCN', 'Comprar uma ação estrangeira'], apps: ['bolsaint', 'cambio'], compact: false },
  { id: 'i2', number: 0, title: 'Blockchain e registros sem fronteiras', env: 'digital', topics: ['blockchain-registros', 'representacao-digital', 'custodia-seguranca', 'intl-blockchain-global'], activities: ['Explorar o registro', 'Alterar um bloco e ver a cadeia quebrar'], apps: ['cotasint', 'carteira'], compact: false },
  { id: 'i3', number: 0, title: 'Cotas tokenizadas internacionais', env: 'empresarial', topics: ['o-que-e-cota', 'emissor-custodia', 'direitos-riscos-tokens', 'acoes-cotas-tokens', 'intl-cotas-tokenizadas'], activities: ['Comprar uma cota mundial', 'Comparar cota e ação'], apps: ['cotasint', 'cambio'], compact: false },
  { id: 'i4', number: 0, title: 'Fundos, ETFs e FIIs globais', env: 'financeiro', topics: ['etfs-fiis', 'indices-diversificacao', 'intl-fundos-etfs-globais'], activities: ['Comparar ETFs e índices', 'Montar uma cesta'], apps: ['bolsaint'], compact: false },
  { id: 'i5', number: 0, title: 'Carteira e diversificação em várias moedas', env: 'financeiro', topics: ['carteira-investimentos', 'perfil-risco', 'diversificacao-segura', 'intl-carteira-multimoeda'], activities: ['Ver o patrimônio em várias moedas', 'Definir um teto para o exterior'], apps: ['carteira', 'cambio'], compact: false },
  { id: 'i6', number: 0, title: 'Empresas e sociedades: da loja à bolsa mundial', env: 'empresarial', topics: ['criacao-empresas', 'produtos-precos', 'custos-lucro', 'sociedades-ltda-sa', 'capital-social', 'intl-empresa-exterior'], activities: ['Criar uma empresa', 'Abrir capital numa bolsa estrangeira'], apps: ['empresa', 'bolsaint'], compact: false },
  { id: 'i7', number: 0, title: 'Tokenização e registro de ativos pelo mundo', env: 'digital', topics: ['registro-propriedade', 'tokenizacao', 'intl-tokenizacao-global'], activities: ['Comparar ação, cota e token', 'Ver o lastro'], apps: ['cotasint', 'carteira'], compact: false },
  { id: 'i8', number: 0, title: 'Dinheiro, economia e planejamento financeiro', env: 'cidade', topics: ['dinheiro-economia', 'orcamento', 'consumo-metas'], activities: ['Comprar produtos e comparar preços', 'Identificar gastos necessários e supérfluos', 'Organizar um orçamento fictício', 'Criar uma meta de economia', 'Comparar o poder de compra com inflação', 'Observar o efeito dos juros'], apps: ['carteira', 'banco', 'metas'], compact: false },
  { id: 'i9', number: 0, title: 'Juros compostos e inflação no dia a dia', env: 'banco', topics: ['inflacao-juros', 'juros-compostos-dia'], activities: ['Simular juros compostos', 'Comparar dívida e investimento', 'Calcular o ganho real'], apps: ['banco', 'tesouro', 'carteira'], compact: false },
  { id: 'i10', number: 0, title: 'Renda fixa, juros e investimentos', env: 'banco', topics: ['renda-fixa', 'tesouro-cdb', 'rentabilidade-liquidez', 'riscos-renda-fixa'], activities: ['Comparar opções de renda fixa', 'Identificar taxas e prazos', 'Escolher uma aplicação fictícia', 'Acompanhar a evolução simulada'], apps: ['tesouro', 'carteira'], compact: false },
];

// numeração sequencial: segue a ordem dos cursos e módulos (Módulo 1 → Aula 1…, Módulo 2 → próximas aulas…)
{
  // cada curso tem a sua numeração (Curso Nacional: Aula 1…; Curso Internacional: Aula 1…)
  const count: Record<string, number> = {};
  let order = 0;
  const ord: Record<string, number> = {};
  for (const m of COURSE)
    for (const id of m.lessons) {
      const l = LESSONS.find((x) => x.id === id);
      if (!l) continue;
      count[m.course] = (count[m.course] ?? 0) + 1;
      l.number = count[m.course];
      l.course = m.course === 'nacional' ? 'Nacional' : 'Internacional';
      ord[id] = order++;
    }
  LESSONS.sort((a, b) => (ord[a.id] ?? 99) - (ord[b.id] ?? 99));
}

/** Faixa de aulas de um módulo, ex.: "Aulas 3 a 5". */
export const lessonRange = (ids: string[]) => {
  const nums = ids.map((id) => LESSONS.find((l) => l.id === id)?.number ?? 0).sort((a, b) => a - b);
  if (!nums.length) return '';
  return nums.length === 1 ? `Aula ${nums[0]}` : `Aulas ${nums[0]} a ${nums[nums.length - 1]}`;
};

export const LESSON_MAP: Record<string, Lesson> = Object.fromEntries(LESSONS.map((l) => [l.id, l]));

export interface EnvDef {
  id: EnvId;
  name: string;
  subtitle: string;
  icon: string;
  color: string;
  accent: string;
  unlockLevel: number;
  guide: 'Lume';
  welcome: string;
  // posição da porta no mundo 3D
  pos: [number, number];
}

export const ENVS: EnvDef[] = [
  { id: 'cidade', name: 'Cidade do Dinheiro', subtitle: 'Aprenda a administrar seus recursos!', icon: '🛒', color: '#ef4444', accent: '#fde68a', unlockLevel: 1, guide: 'Lume', welcome: 'Bem-vindo à Cidade do Dinheiro! Aqui ficam o mercado, o shopping e o restaurante. Vamos aprender a comparar preços, montar um orçamento e criar metas.', pos: [-16, -8] },
  { id: 'banco', name: 'Banco e Tesouro', subtitle: 'Descubra a renda fixa!', icon: '🏦', color: '#1d4ed8', accent: '#e0e7ff', unlockLevel: 1, guide: 'Lume', welcome: 'No Banco e Tesouro você vai conhecer CDB, LCI, LCA e títulos públicos — e entender rentabilidade, liquidez e riscos.', pos: [0, -18] },
  { id: 'financeiro', name: 'Centro Financeiro', subtitle: 'Explore a Bolsa de Valores!', icon: '📈', color: '#7c3aed', accent: '#ede9fe', unlockLevel: 2, guide: 'Lume', welcome: 'Este é o Centro Financeiro, onde fica a Bolsa do jogo. Conheça empresas fictícias, ETFs e FIIs, e veja como a diversificação muda os resultados.', pos: [16, -8] },
  { id: 'empresarial', name: 'Distrito Empresarial', subtitle: 'Crie e gerencie sua empresa!', icon: '🏢', color: '#ea580c', accent: '#ffedd5', unlockLevel: 3, guide: 'Lume', welcome: 'Aqui você pode criar sua empresa e lançar cotas tokenizadas fictícias para outros jogadores!', pos: [20, 8] },
  { id: 'digital', name: 'Mundo Digital', subtitle: 'Conheça blockchain e tokens!', icon: '🧊', color: '#0891b2', accent: '#cffafe', unlockLevel: 4, guide: 'Lume', welcome: 'Bem-vindo ao Mundo Digital! Vamos ver como um registro em blockchain funciona, criar um token demonstrativo e aprender a se proteger de golpes.', pos: [8, 20] },
  { id: 'cambio', name: 'Centro de Câmbio', subtitle: 'Explore moedas do mundo!', icon: '💱', color: '#ca8a04', accent: '#fef9c3', unlockLevel: 5, guide: 'Lume', welcome: 'No Centro de Câmbio você troca moedas fictícias, entende cotação e spread e vê como o câmbio mexe com os preços dos importados.', pos: [-8, 20] },
  { id: 'global', name: 'Centro Global', subtitle: 'Invista no mundo!', icon: '🌍', color: '#0d9488', accent: '#ccfbf1', unlockLevel: 6, guide: 'Lume', welcome: 'Vamos explorar investimentos no exterior? Aqui ficam as bolsas internacionais e a missão Meu Primeiro Investimento Internacional!', pos: [-20, 8] },
  { id: 'conectada', name: 'Economia Global Conectada', subtitle: 'Acompanhe os cenários!', icon: '📡', color: '#db2777', accent: '#fce7f3', unlockLevel: 7, guide: 'Lume', welcome: 'Aqui os acontecimentos do mundo chegam em tempo real. Analise cenários, tome decisões e veja as consequências.', pos: [0, 30] },
  { id: 'biblioteca', name: 'Biblioteca Financeira', subtitle: 'Revise e pratique!', icon: '📚', color: '#16a34a', accent: '#dcfce7', unlockLevel: 1, guide: 'Lume', welcome: 'A Biblioteca tem mini-aulas, glossário, simuladores, comparadores e quizzes.', pos: [-4, -30] },
];

export const ENV_MAP: Record<string, EnvDef> = Object.fromEntries(ENVS.map((e) => [e.id, e]));

/** Ilustrações de cada ambiente (recortadas da arte de referência do projeto). */
export const ENV_ART: Partial<Record<EnvId, { card: string; scene: string }>> = {
  cidade: { card: '/art/card-cidade.webp', scene: '/art/scene-cidade.webp' },
  banco: { card: '/art/card-banco.webp', scene: '/art/scene-banco.webp' },
  financeiro: { card: '/art/card-financeiro.webp', scene: '/art/scene-financeiro.webp' },
  empresarial: { card: '/art/card-empresarial.webp', scene: '/art/card-empresarial.webp' },
  digital: { card: '/art/card-digital.webp', scene: '/art/card-digital.webp' },
  cambio: { card: '/art/card-cambio.webp', scene: '/art/card-cambio.webp' },
  global: { card: '/art/card-global.webp', scene: '/art/scene-global.webp' },
  conectada: { card: '/art/card-conectada.webp', scene: '/art/card-conectada.webp' },
};

export interface PlaceDef {
  id: PlaceId;
  env: EnvId; // ambiente/aulas a que pertence
  name: string;
  subtitle: string;
  icon: string;
  color: string;
}

const CITY_PLACES: PlaceDef[] = [
  { id: 'mercado', env: 'cidade', name: 'Mercado', subtitle: 'Compare preços e faça suas compras', icon: '🛒', color: '#ef4444' },
  { id: 'shopping', env: 'cidade', name: 'Shopping', subtitle: 'Brinquedos, celulares e roupas', icon: '🛍️', color: '#a855f7' },
  { id: 'restaurante', env: 'cidade', name: 'Restaurante', subtitle: 'Buffet por quilo e conta', icon: '🍽️', color: '#f97316' },
  { id: 'cotasmkt', env: 'cidade', name: 'Mercado de Cotas', subtitle: 'Compre e venda cotas tokenizadas (fictícias) e acompanhe suas participações', icon: '🪙', color: '#0891b2' },
  { id: 'portal2', env: 'cidade', name: 'Portal Wall Street Scape', subtitle: 'Parte 2 · liberado ao concluir a Parte 1', icon: '🌀', color: '#8b5cf6' },
  { id: 'portal1', env: 'cidade', name: 'Portal de volta à Praça', subtitle: 'Voltar à Parte 1 (prédios e celular)', icon: '🌀', color: '#22d3ee' },
  { id: 'escape1', env: 'cidade', name: 'Toca do Monstro do Câmbio', subtitle: 'Escape Room · Fase 1: dólar comercial, IOF e spread', icon: '👾', color: '#7c3aed' },
  { id: 'escape2', env: 'cidade', name: 'Torre do Labirinto dos Impostos', subtitle: 'Escape Room · Fase 2: declaração anual e dividendos no exterior', icon: '🧭', color: '#d97706' },
  { id: 'escape3', env: 'cidade', name: 'Torre da Grande Crise', subtitle: 'Wall Street Scape · Mãos de Diamante', icon: '💎', color: '#0891b2' },
  { id: 'escape4', env: 'cidade', name: 'Fliperama dos Impostos', subtitle: 'Wall Street Scape · Pac-Man dos Impostos', icon: '🟡', color: '#eab308' },
  { id: 'casa', env: 'cidade', name: 'Minha Casa', subtitle: 'Seu quarto: descanse, planeje e organize', icon: '🏠', color: '#f59e0b' },
];

export const PLACES: PlaceDef[] = [
  ...CITY_PLACES,
  ...ENVS.filter((e) => e.id !== 'cidade').map((e) => ({ id: e.id as PlaceId, env: e.id, name: e.name, subtitle: e.subtitle, icon: e.icon, color: e.color })),
];
export const PLACE_MAP: Record<string, PlaceDef> = Object.fromEntries(PLACES.map((p) => [p.id, p]));
export const placeArt = (id: PlaceId) => (id === 'mercado' ? ENV_ART.cidade : (ENV_ART as Record<string, { card: string; scene: string } | undefined>)[id]);
