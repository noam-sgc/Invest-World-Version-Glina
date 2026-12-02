import { Suspense, lazy } from 'react';
import { PLACE_MAP } from '../data/lessons';
import FotoPonto from './FotoPonto';
import type { PlaceId } from '../types';

const ContaCorretora = lazy(() => import('./ContaCorretora'));
const Cruzadinha = lazy(() => import('./Cruzadinha'));
const TetrisFinanceiro = lazy(() => import('./TetrisFinanceiro'));
const BlockchainDesafio = lazy(() => import('./BlockchainDesafio'));
const BatalhaFinanceira = lazy(() => import('./BatalhaFinanceira'));

const TAXES: [string, string, string][] = [
  ['Enviar dinheiro para investir', 'IOF (câmbio)', '0,38% sobre o valor enviado'],
  ['Vender ação ou cota com lucro', 'Imposto de Renda (Brasil)', '15% apenas sobre o lucro'],
  ['Receber dividendos (EUA)', 'Imposto retido (EUA)', '30% descontado automaticamente lá fora'],
];

/** Jogo ou atividade de cada edifício (painel dentro do prédio). */
export default function GameStation({ id }: { id: string }) {
  if (id.startsWith('foto-')) {
    const p = PLACE_MAP[id.slice(5) as PlaceId];
    return <FotoPonto nome={p?.name ?? ''} tema={p?.subtitle ?? ''} />;
  }
  return (
    <Suspense fallback={<div className="small">Carregando…</div>}>
      {id === 'conta' && <ContaCorretora />}
      {id === 'cruza' && <Cruzadinha />}
      {id === 'tetris' && <TetrisFinanceiro />}
      {id === 'arcade' && <BlockchainDesafio />}
      {id === 'batalha' && <BatalhaFinanceira onExit={() => undefined} />}
      {id === 'impostos' && (
        <div className="col" style={{ gap: 8 }}>
          <b>🧾 Quais impostos eu pago?</b>
          <div style={{ overflowX: 'auto' }}>
            <table className="tax-table">
              <thead><tr><th>Momento</th><th>Qual imposto paga?</th><th>Quanto custa?</th></tr></thead>
              <tbody>{TAXES.map(([a, b, c]) => <tr key={a}><td>{a}</td><td>{b}</td><td>{c}</td></tr>)}</tbody>
            </table>
          </div>
          <small className="muted">Valores de referência para a simulação. Na vida real, confira as regras atuais.</small>
        </div>
      )}
    </Suspense>
  );
}
