import { useState } from 'react';
import { shuffle } from './qbank';
import { earn } from './earn';

const BLOCKS: { t: string; to: 'acao' | 'cota' }[] = [
  { t: 'Você vira sócio de uma empresa (acionista)', to: 'acao' },
  { t: 'Negociada na bolsa de valores', to: 'acao' },
  { t: 'Pode receber dividendos da empresa', to: 'acao' },
  { t: 'Compra feita por uma corretora', to: 'acao' },
  { t: 'Representada por um token (certificado digital)', to: 'cota' },
  { t: 'Pode ser comprada em pedacinhos menores', to: 'cota' },
  { t: 'Registrada em blockchain', to: 'cota' },
  { t: 'Negociada pela internet de forma rápida', to: 'cota' },
];
const GOAL = 4;

/** Tetris Financeiro: encaixe cada característica na coluna certa (Ação ou Cotas Tokenizadas). */
export default function TetrisFinanceiro() {
  const [deck, setDeck] = useState(() => shuffle(BLOCKS));
  const [cols, setCols] = useState<{ acao: string[]; cota: string[] }>({ acao: [], cota: [] });
  const [msg, setMsg] = useState('Escolha o bloco, leia a característica e coloque na coluna certa.');
  const [paid, setPaid] = useState(false);
  const cur = deck[0];
  const done = !cur;
  const put = (to: 'acao' | 'cota') => {
    if (!cur) return;
    if (cur.to === to) {
      setCols((c) => ({ ...c, [to]: [...c[to], cur.t] }));
      setDeck(deck.slice(1)); setMsg('✅ Encaixou! Sua coluna cresceu.');
      if (deck.length === 1 && !paid) { setPaid(true); earn(150, 'Tetris Financeiro completo!'); }
    } else { setMsg('❌ Essa não é dessa coluna. Leia de novo e tente outra vez!'); }
  };
  const reset = () => { setDeck(shuffle(BLOCKS)); setCols({ acao: [], cota: [] }); setMsg('De novo!'); setPaid(false); };
  const Col = ({ id, title, color }: { id: 'acao' | 'cota'; title: string; color: string }) => (
    <button className="tt-col" style={{ borderColor: color }} onClick={() => put(id)} disabled={done} aria-label={`Colocar em ${title}`}>
      <b style={{ color }}>{title}</b>
      <div className="tt-stack">{cols[id].map((t) => <div key={t} className="tt-block" style={{ background: color }}>{t}</div>)}</div>
    </button>
  );
  return (
    <div className="col" style={{ gap: 8 }}>
      <b>🧱 Tetris Financeiro — Ação ou Cotas Tokenizadas?</b>
      <div className="small muted">Encaixe cada bloco na coluna certa. Se errar, pode tentar de novo.</div>
      {cur && <div className="tt-current">{cur.t}</div>}
      <div className="row" style={{ gap: 8 }}>
        <Col id="acao" title="🟦 AÇÃO" color="#2563eb" />
        <Col id="cota" title="🟪 COTAS TOKENIZADAS" color="#9333ea" />
      </div>
      <div className="notice dark small" role="status">{done ? '🏆 Todos os blocos encaixados! +150 para investir.' : msg}</div>
      <small className="muted">Blocos restantes: {deck.length} (meta: {GOAL} por coluna)</small>
      {done && <button className="btn yellow" onClick={reset}>↻ Jogar de novo</button>}
    </div>
  );
}
