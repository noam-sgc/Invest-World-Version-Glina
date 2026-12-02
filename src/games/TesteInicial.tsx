import { useState } from 'react';
import { GQS, mixed, shuffle } from './qbank';

const TEST_TOPICS = ['Cota tokenizada', 'Cota', 'Token', 'Offshore', 'Riscos', 'Golpe', 'Primeiro passo', 'Corretora', 'Impostos', 'Ações', 'Blockchain'];

/** Teste inicial dos Invest Games: um tema por pergunta, com explicação depois de cada resposta. */
export default function TesteInicial({ onExit, onDone }: { onExit: () => void; onDone?: () => void }) {
  const [qs] = useState(() => TEST_TOPICS.map((t) => GQS.find((q) => q.topic === t || (t === 'Cota tokenizada' && q.topic === 'Cota tokenizada'))).filter(Boolean).map((q) => mixed(q!)));
  const [i, setI] = useState(0);
  const [sel, setSel] = useState<number | null>(null);
  const [hits, setHits] = useState(0);
  const [order] = useState(() => shuffle(qs.map((_, k) => k)));
  const q = qs[order[i]];
  if (!q) {
    if (onDone) setTimeout(onDone, 0);
    return (
      <div className="panel col" style={{ alignItems: 'center', maxWidth: 520, margin: '20px auto' }}>
        <div style={{ fontSize: 44 }}>🏁</div>
        <h2>Teste inicial concluído!</h2>
        <p>Você acertou <b>{hits} de {qs.length}</b>. {hits >= qs.length * 0.7 ? 'Mandou bem!' : 'Sem problema: cada jogo ensina um desses temas.'}</p>
        <button className="btn yellow big" onClick={onExit}>Escolher um jogo</button>
      </div>
    );
  }
  return (
    <div className="panel col" style={{ maxWidth: 560, margin: '16px auto', gap: 10 }}>
      <div className="tiny muted">Pergunta {i + 1} de {qs.length} · tema: <b>{q.topic}</b></div>
      <h2 style={{ fontSize: 18, margin: 0 }}>{q.q}</h2>
      {q.options.map((o, k) => (
        <button
          key={o}
          className={`btn light ${sel !== null ? (k === q.answer ? 'green' : k === sel ? 'red' : 'ghost') : ''}`}
          disabled={sel !== null}
          onClick={() => { setSel(k); if (k === q.answer) setHits((h) => h + 1); }}
        >
          {o}
        </button>
      ))}
      {sel !== null && (
        <>
          <div className="notice dark small">{sel === q.answer ? '✅ Acertou! ' : '❌ Quase! '}{q.why}</div>
          <button className="btn yellow" onClick={() => { setSel(null); setI(i + 1); }}>{i + 1 >= qs.length ? 'Ver resultado' : 'Próxima ➜'}</button>
        </>
      )}
      <button className="btn xs ghost" onClick={onExit}>← Sair do teste (precisa terminar para liberar os jogos)</button>
    </div>
  );
}
