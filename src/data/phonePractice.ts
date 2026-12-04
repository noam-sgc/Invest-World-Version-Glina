import type { AppId } from '../types';

/**
 * Atividades práticas no CELULAR, ligadas ao tema de cada edifício.
 * Aparecem dentro dos prédios (ponto "📱 Celular") e no fim das HQs, antes da Biblioteca, com o guia do que fazer.
 */
export interface PhonePractice { title: string; app: AppId; appName: string; intro: string; steps: string[]; extra?: { app: AppId; appName: string } }

export const PHONE_PRACTICE: Record<string, PhonePractice> = {
  empresarial: {
    title: 'Mercado de Cotas no celular',
    app: 'cotas', appName: '🪙 Mercado de Cotas',
    intro: 'Cota é uma fatia de uma empresa. No Mercado de Cotas do celular você vê as empresas, o preço de cada cota e compra a sua primeira fatia.',
    steps: ['Abra o celular e toque em 🪙 Mercado de Cotas.', 'Escolha uma empresa e leia o que ela faz.', 'Veja o preço da cota e se subiu ou caiu.', 'Compre 1 cota e confira na 👛 Minha Carteira.'],
    extra: { app: 'carteira', appName: '👛 Minha Carteira' },
  },
  digital: {
    title: 'Cotas tokenizadas no celular',
    app: 'cotas', appName: '🪙 Mercado de Cotas',
    intro: 'Cotas tokenizadas são fatias registradas num certificado digital (token). No celular você compra, vende e acompanha essas fatias.',
    steps: ['Abra o celular e toque em 🪙 Mercado de Cotas.', 'Escolha uma empresa e compre 1 cota tokenizada.', 'Repare no registro da compra: é o seu "certificado digital".', 'Se quiser, venda a cota e veja o resultado.'],
    extra: { app: 'carteira', appName: '👛 Minha Carteira' },
  },
  conectada: {
    title: 'Cotas internacionais no celular',
    app: 'cotasint', appName: '🌍 Cotas Mundiais',
    intro: 'Também dá para comprar cotas de empresas de outros países. Elas são negociadas na moeda de lá, então primeiro você troca dinheiro no Câmbio.',
    steps: ['Abra o celular e toque em 💱 Câmbio: troque um pouco de dinheiro por outra moeda.', 'Volte e abra 🌍 Cotas Mundiais.', 'Escolha uma empresa de outro país e compre 1 cota.', 'Lembre: o risco é duplo, o da empresa e o da moeda.'],
    extra: { app: 'cambio', appName: '💱 Câmbio' },
  },
  global: {
    title: 'Mercado de cotas e impostos no celular',
    app: 'cotasint', appName: '🌍 Cotas Mundiais',
    intro: 'Quando você manda dinheiro para fora e vende uma cota com lucro, aparecem custos e impostos. No celular dá para ver isso acontecendo.',
    steps: ['Abra 💱 Câmbio e repare no custo da troca (spread e IOF de referência).', 'Abra 🌍 Cotas Mundiais e compre 1 cota.', 'Venda a cota depois de alguns dias e veja o lucro ou prejuízo.', 'Lembre: o imposto é só sobre o lucro.'],
    extra: { app: 'cambio', appName: '💱 Câmbio' },
  },
  biblioteca: {
    title: 'Sua carteira e a custódia no celular',
    app: 'carteira', appName: '👛 Minha Carteira',
    intro: 'A carteira reúne tudo o que você tem: dinheiro, ações e cotas, nacionais e internacionais. É como ver o registro (blockchain) dos seus investimentos.',
    steps: ['Abra o celular e toque em 👛 Minha Carteira.', 'Veja o gráfico de distribuição: está tudo numa coisa só ou bem dividido?', 'Abra 🪙 Mercado de Cotas e compre uma cota de outra empresa para diversificar.', 'Volte à carteira e veja a mudança.'],
    extra: { app: 'cotas', appName: '🪙 Mercado de Cotas' },
  },
  financeiro: {
    title: 'A Bolsa de Valores no celular',
    app: 'bolsaint', appName: '🌐 Bolsa Mundial',
    intro: 'Na bolsa se compram ações de empresas abertas. No celular, a Bolsa Mundial negocia ações de vários países, e o Mercado de Cotas negocia fatias de empresas que ainda não estão na bolsa.',
    steps: ['Abra o celular e toque em 🌐 Bolsa Mundial: leia a aba 🎓 Como funciona.', 'Escolha uma ação e veja o gráfico do preço.', 'Compare com uma empresa do 🪙 Mercado de Cotas: ação × cota.', 'Compre 1 ação ou 1 cota e acompanhe na 👛 Minha Carteira.'],
    extra: { app: 'cotas', appName: '🪙 Mercado de Cotas' },
  },
};
/** HQ → atividade no celular */
export const HQ_PHONE: Record<string, string> = { 'explica-cotas': 'digital', 'explica-ativos': 'biblioteca', impostos: 'global' };
