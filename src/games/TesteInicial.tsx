import { translate } from '../i18n';
import { earn } from './earn';
import { useState } from 'react';
import { GQS, mixed, shuffle } from './qbank';

/** Guarda o que foi respondido (tema → acertou?) para o relatório do teste final comparar. */
export const INICIAL_KEY = 'iw-teste-inicial';
function saveInicial(topic: string, ok: boolean, first: boolean) {
  try {
    const cur: Record<string, boolean> = first ? {} : JSON.parse(localStorage.getItem(INICIAL_KEY) ?? '{}');
    cur[topic] = ok; try { localStorage.setItem(INICIAL_KEY, JSON.stringify(cur)); } catch { /* sem espaço */ }
  } catch { /* sem armazenamento */ }
}
export const TEST_TOPICS = ['Cota tokenizada', 'Cota', 'Token', 'Offshore', 'Riscos', 'Golpe', 'Primeiro passo', 'Corretora', 'Impostos', 'Ações', 'Blockchain'];

/** Teste inicial dos Invest Games: um tema por pergunta, com explicação depois de cada resposta. */
export default function TesteInicial({ onExit, onDone }: { onExit: () => void; onDone?: () => void }) {
  const [qs] = useState(() => TEST_TOPICS.map((t) => GQS.find((q) => q.topic === t || (t === 'Cota tokenizada' && q.topic === 'Cota tokenizada'))).filter(Boolean).map((q) => mixed(q!)));
  const [i, setI] = useState(0);
  const [sel, setSel] = useState<number | null>(null);
  const [order] = useState(() => shuffle(qs.map((_, k) => k)));
  const q = qs[order[i]];
  if (!q) {
    if (onDone) setTimeout(onDone, 0);
    return (
      <div className="panel col" style={{ alignItems: 'center', maxWidth: 520, margin: '20px auto' }}>
        <div style={{ fontSize: 44 }}>🏁</div>
        <h2>Teste inicial concluído!</h2>
        <p>Você registrou todas as respostas. Sem gabarito por aqui: cada jogo ensina um desses temas, e depois você pode testar de novo.</p>
        <button className="btn yellow big" onClick={onExit}>Escolher um jogo</button>
      </div>
    );
  }
  return (
    <div className="panel col" style={{ maxWidth: 560, margin: '16px auto', gap: 10 }}>
      <div className="tiny muted">{translate(`Pergunta ${i + 1} de ${qs.length} · tema:`)} <b>{q.topic}</b></div>
      <h2 style={{ fontSize: 18, margin: 0 }}>{q.q}</h2>
      {q.options.map((o, k) => (
        <button
          key={o}
          className={`btn light ${sel !== null ? (k === sel ? 'yellow' : 'ghost') : ''}`}
          disabled={sel !== null}
          onClick={() => { setSel(k); saveInicial(q.topic, k === q.answer, i === 0); }}
        >
          {o}
        </button>
      ))}
      {sel !== null && (
        <>
          <div className="notice dark small">Resposta registrada. O gabarito não aparece no teste inicial: você vai aprender cada tema nos jogos!</div>
          <button className="btn yellow" onClick={() => { setSel(null); if (i + 1 >= qs.length) earn(100, 'Teste inicial concluído'); setI(i + 1); }}>{i + 1 >= qs.length ? 'Ver resultado' : 'Próxima ➜'}</button>
        </>
      )}
      <button className="btn xs ghost" onClick={onExit}>← Sair do teste (precisa terminar para liberar os jogos)</button>
    </div>
  );
}
