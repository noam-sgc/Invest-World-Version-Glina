import { Suspense, lazy } from 'react';
import { PLACE_MAP } from '../data/lessons';
import FotoPonto from './FotoPonto';
import { landmarkOf, currentCityName } from '../data/landmarks';
import type { PlaceId } from '../types';
import HqVideo from '../components/HqVideo';
import { HQ } from '../data/hqScripts';
import { HQ_PHONE } from '../data/phonePractice';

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

const EXPLICA: Record<string, { title: string; items: [string, string, string][] }> = {
  'explica-cotas': { title: 'Conceitos do Edifício 2', items: [
    ['🍕', 'Cota', 'É um "pedacinho" de um fundo de investimento. Imagine uma pizza inteira: cada fatia é uma cota. Quando você compra uma cota, vira dono de uma pequena parte de tudo o que aquele fundo tem.'],
    ['🔖', 'Token', 'É um registro digital de algo do mundo real. Funciona como um certificado digital.'],
    ['🪙', 'Cotas tokenizadas', 'São cotas representadas por um certificado digital (um token). Elas permitem comprar e vender pedacinhos pela internet, de forma muito mais rápida e com valores menores.'],
    ['🏝️', 'Offshore', 'Na prática, é apenas uma conta bancária ou empresa aberta em outro país para guardar ou investir dinheiro, de forma legal.'],
  ] },
  'explica-ativos': { title: 'Conceitos do Edifício 5', items: [
    ['⛓️', 'Blockchain', 'Significa "corrente de blocos": é um grande livro de registros digital, público e super seguro, usado no mundo todo.'],
    ['📈', 'Ação', 'É o menor pedaço de uma empresa que pode ser comprado. Quando você compra uma ação, vira sócio daquela empresa (um acionista).'],
    ['👛', 'Carteira', 'É o lugar onde ficam reunidos todos os seus ativos, para você acompanhar tudo de uma vez.'],
    ['🔐', 'Custódia', 'É a guarda dos seus ativos: uma instituição autorizada protege o que é seu.'],
  ] },
};

/** Jogo ou atividade de cada edifício (painel dentro do prédio). */
export default function GameStation({ id }: { id: string }) {
  if (id.startsWith('foto-')) {
    const p = PLACE_MAP[id.slice(5) as PlaceId];
    return <FotoPonto place={id.slice(5)} nome={p?.name ?? ''} tema={p?.subtitle ?? ''} lm={landmarkOf(id.slice(5))} cidade={currentCityName()} />;
  }
  const ex = EXPLICA[id];
  if (ex) {
    const hq = HQ[id];
    return (
      <HqVideo title={hq.title} scenes={hq.scenes} library={hq.library} phone={HQ_PHONE[id]} textSummary={
        <div className="col" style={{ gap: 6 }}>
          {ex.items.map(([ico, t, d]) => <div key={t} className="small"><span aria-hidden="true">{ico}</span> <b>{t}:</b> {d}</div>)}
        </div>
      } />
    );
  }
  if (id === 'impostos') {
    const hq = HQ.impostos;
    return (
      <HqVideo title={hq.title} scenes={hq.scenes} library={hq.library} phone={HQ_PHONE[id]} textSummary={
        <div style={{ overflowX: 'auto' }}>
          <table className="tax-table">
            <thead><tr><th>Momento</th><th>Qual imposto paga?</th><th>Quanto custa?</th></tr></thead>
            <tbody>{TAXES.map(([a, b, c]) => <tr key={a}><td>{a}</td><td>{b}</td><td>{c}</td></tr>)}</tbody>
          </table>
        </div>
      } />
    );
  }
  return (
    <Suspense fallback={<div className="small">Carregando…</div>}>
      {id === 'conta' && <ContaCorretora />}
      {id === 'cruza' && <Cruzadinha />}
      {id === 'tetris' && <TetrisFinanceiro />}
      {id === 'arcade' && <BlockchainDesafio />}
      {id === 'batalha' && <BatalhaFinanceira onExit={() => undefined} />}
    </Suspense>
  );
}
