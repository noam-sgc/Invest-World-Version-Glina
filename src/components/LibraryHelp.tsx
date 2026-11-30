import { TOPIC_MAP } from '../data/library';
import { useUI } from '../store/ui';

/** Tema da Biblioteca Financeira que explica cada app do celular. */
export const APP_TOPIC: Record<string, string | null> = {
  carteira: 'indices-diversificacao',
  banco: 'renda-fixa',
  bolsa: 'bolsa-b3',
  tesouro: 'tesouro-cdb',
  cambio: 'cambio-conversao',
  empresa: 'criacao-empresas',
  cotas: 'o-que-e-cota',
  bolsaint: 'bolsas-internacionais',
  cotasint: 'acoes-cotas-tokens',
  passaporte: 'economia-mundial',
  lugares: null,
  noticias: 'analise-informacoes',
  metas: 'consumo-metas',
  jornada: null,
};

/** Tema da Biblioteca para cada painel dos prédios. */
export const PANEL_TOPIC: Record<string, string | null> = {
  shelf: 'consumo-metas', checkout: 'consumo-metas', store: 'consumo-metas', buffet: 'consumo-metas', menu: 'consumo-metas', eat: 'consumo-metas', imports: 'cambio-conversao',
  budget: 'orcamento', inflation: 'inflacao-juros', goals: 'consumo-metas',
  bank: 'renda-fixa', interest: 'inflacao-juros', treasury: 'tesouro-cdb',
  trading: 'bolsa-b3', stocks: 'bolsa-b3', portfolio: 'indices-diversificacao', wallet: 'indices-diversificacao', news: 'analise-informacoes',
  company: 'criacao-empresas', mycompany: 'criacao-empresas', myshelf: 'custos-lucro', myresults: 'custos-lucro', cotas: 'o-que-e-cota',
  ledger: 'blockchain-registros', token: 'tokenizacao', security: 'custodia-seguranca', compare: 'acoes-cotas-tokens',
  fx: 'cambio-conversao', worldmap: 'bolsas-internacionais', scenario: 'economia-mundial', mission: 'bolsas-internacionais',
  brand: 'acoes-dividendos', storeinfo: 'acoes-dividendos', shopbuy: 'consumo-metas',
};

/** "Dúvidas sobre o conceito? Ir para a Biblioteca": um botão em cada painel e aplicativo. */
export default function LibraryHelp({ topic, compact = false }: { topic: string | null | undefined; compact?: boolean }) {
  const t = topic && TOPIC_MAP[topic] ? TOPIC_MAP[topic] : null;
  return (
    <div className={`lib-help ${compact ? 'compact' : ''}`} role="note">
      <span className="grow">
        📚 <b>Dúvidas sobre o conceito?</b>
        {t && !compact && <span className="tiny muted"> · {t.title}</span>}
      </span>
      <button className="btn xs light" onClick={() => useUI.getState().openLibrary(t ? t.id : null, 'modulos')}>
        Ir para a Biblioteca
      </button>
    </div>
  );
}
