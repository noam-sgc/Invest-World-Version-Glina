import { translate } from '../i18n';
import { useMemo, useState } from 'react';
import { earn } from './earn';
import { GQS, mixed } from './qbank';
import { INICIAL_KEY, TEST_TOPICS } from './TesteInicial';

/** Palavras-chave que a pessoa deve lembrar de cada tema (e que aparecem nas perguntas). */
const KEYWORDS: Record<string, string[]> = {
  'Cota tokenizada': ['cota', 'token', 'fatia', 'registro digital', 'emissor'],
  Cota: ['cota', 'fatia', 'fundo', 'valor da cota'],
  Token: ['token', 'tokenização', 'representação digital', 'direito'],
  Offshore: ['offshore', 'exterior', 'câmbio', 'impostos'],
  Riscos: ['risco', 'diversificar', 'perder', 'emissor', 'liquidez'],
  Golpe: ['golpe', 'chave privada', 'promessa de lucro', 'desconfiar'],
  'Primeiro passo': ['perfil', 'objetivo', 'prazo', 'reserva'],
  Corretora: ['corretora', 'ordem', 'custódia', 'regulada'],
  Impostos: ['imposto', 'IOF', 'declarar', 'ganho de capital'],
  Ações: ['ação', 'sócio', 'empresa', 'oscilação'],
  Blockchain: ['blockchain', 'registro', 'rede', 'carteira', 'contrato inteligente'],
};
const BLUE = '#2563eb', RED = '#dc2626';

/** Teste final dos Invest Games: mesmas ideias do teste inicial + relatório comparando os dois. */
export default function TesteFinal({ onExit }: { onExit: () => void }) {
  const [qs] = useState(() => TEST_TOPICS.map((t) => GQS.find((q) => q.topic === t)).filter(Boolean).map((q) => mixed(q!)));
  const ini = useMemo<Record<string, boolean>>(() => { try { return JSON.parse(localStorage.getItem(INICIAL_KEY) ?? '{}'); } catch { return {}; } }, []);
  const [started, setStarted] = useState(false);
  const [i, setI] = useState(0);
  const [sel, setSel] = useState<number | null>(null);
  const [res, setRes] = useState<Record<string, boolean>>({});

  if (!started) {
    return (
      <div className="panel col" style={{ maxWidth: 580, margin: '16px auto', gap: 8 }}>
        <h2 style={{ margin: 0 }}>🎓 Teste final</h2>
        <p>Vamos ver o que você aprendeu! São {qs.length} perguntas, uma de cada tema do teste inicial. No fim você recebe um relatório comparando o começo e o fim.</p>
        <div className="notice dark small" style={{ textAlign: 'left' }}>
          <b>🔑 Lembre das palavras-chave de cada tema:</b>
          <ul style={{ margin: '6px 0 0', paddingLeft: 18 }}>
            {TEST_TOPICS.map((t) => <li key={t}><b>{t}:</b> {KEYWORDS[t]?.join(' · ')}</li>)}
          </ul>
        </div>
        <button className="btn yellow big" onClick={() => setStarted(true)}>Começar o teste final</button>
        <button className="btn ghost" onClick={onExit}>← Voltar aos jogos</button>
      </div>
    );
  }

  if (i >= qs.length) {
    const total = qs.length;
    const fin = qs.filter((q) => res[q.topic]).length;
    const hasIni = Object.keys(ini).length > 0;
    const inic = qs.filter((q) => ini[q.topic]).length;
    const diff = fin - inic;
    const weak = qs.filter((q) => !res[q.topic]);
    return (
      <div className="panel col" style={{ maxWidth: 620, margin: '16px auto', gap: 8 }}>
        <h2 style={{ margin: 0 }}>📊 Relatório: teste inicial × teste final</h2>
        <div>
          Inicial: <b>{hasIni ? `${inic}/${total}` : 'não feito'}</b> · Final: <b>{fin}/{total}</b>
          {hasIni && <> · Evolução: <b style={{ color: diff < 0 ? RED : BLUE }}>{diff > 0 ? '+' : ''}{diff}</b></>}
        </div>
        <div className="tf-bars" aria-hidden="true">
          {hasIni && <div><small>Inicial</small><div className="tf-bar"><i style={{ width: `${(inic / total) * 100}%`, background: inic / total < 0.5 ? RED : BLUE }} /></div></div>}
          <div><small>Final</small><div className="tf-bar"><i style={{ width: `${(fin / total) * 100}%`, background: fin / total < 0.5 ? RED : BLUE }} /></div></div>
        </div>
        <table className="tab-table">
          <thead><tr><th>Tema</th><th>Inicial</th><th>Final</th><th>Resultado</th></tr></thead>
          <tbody>
            {qs.map((q) => {
              const a = ini[q.topic], b = res[q.topic];
              const status = a === undefined ? '—' : !a && b ? '⬆ Melhorou' : a && !b ? '⬇ Revisar' : b ? '✔ Manteve' : '✖ Ainda errou';
              return (
                <tr key={q.topic}>
                  <td>{q.topic}</td>
                  <td style={{ color: a === undefined ? undefined : a ? BLUE : RED }}>{a === undefined ? '—' : a ? '✔' : '✖'}</td>
                  <td style={{ color: b ? BLUE : RED }}>{b ? '✔' : '✖'}</td>
                  <td>{status}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <h3 style={{ margin: '6px 0 0' }}>🔑 Palavras-chave para revisar</h3>
        {weak.length === 0
          ? <div>Você acertou todos os temas. Parabéns! 🎉</div>
          : weak.map((q) => <div key={q.topic} className="notice dark small" style={{ textAlign: 'left' }}><b>{q.topic}:</b> {KEYWORDS[q.topic]?.join(' · ')}<br /><small>{q.why}</small></div>)}
        <button className="btn yellow" onClick={() => { setI(0); setRes({}); setSel(null); setStarted(false); }}>↻ Refazer o teste final</button>
        <button className="btn ghost" onClick={onExit}>← Voltar aos jogos</button>
      </div>
    );
  }

  const q = qs[i];
  return (
    <div className="panel col" style={{ maxWidth: 580, margin: '16px auto', gap: 8 }}>
      <div className="tiny muted">{translate(`Pergunta ${i + 1} de ${qs.length} · tema:`)} <b>{q.topic}</b></div>
      <div className="small">🔑 Palavras-chave: {KEYWORDS[q.topic]?.join(' · ')}</div>
      <h2 style={{ fontSize: 18, margin: 0 }}>{q.q}</h2>
      {q.options.map((o, k) => (
        <button key={o} className="btn light" disabled={sel !== null}
          style={sel === null ? undefined : k === q.answer ? { background: BLUE, color: '#fff' } : k === sel ? { background: RED, color: '#fff' } : { opacity: 0.6 }}
          onClick={() => { setSel(k); setRes((r) => ({ ...r, [q.topic]: k === q.answer })); }}>{o}</button>
      ))}
      {sel !== null && (
        <>
          <div className="notice dark small"><b>{sel === q.answer ? '✅ Acertou!' : '❌ Veja a explicação:'}</b> {q.why}</div>
          <button className="btn yellow" onClick={() => { setSel(null); if (i + 1 >= qs.length) earn(100, 'Teste final concluído'); setI(i + 1); }}>{i + 1 >= qs.length ? 'Ver relatório' : 'Próxima ➜'}</button>
        </>
      )}
    </div>
  );
}
