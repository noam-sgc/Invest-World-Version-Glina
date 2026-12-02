import { useMemo, useState } from 'react';
import { GQS, mixed, shuffle, type GQ } from './qbank';

/**
 * Labirinto das Cotas — visão em primeira pessoa: cada pergunta tem uma porta por alternativa.
 * Porta certa: segue o caminho. Porta errada: caminho errado, e é preciso responder mais perguntas para voltar à rota.
 */
export default function LabirintoCotas({ onExit }: { onExit: () => void }) {
  const ROOMS = 6;
  const [deck] = useState(() => shuffle(GQS).map(mixed));
  const [pos, setPos] = useState(0); // salas vencidas
  const [lost, setLost] = useState(0); // perguntas que faltam para voltar à rota
  const [walk, setWalk] = useState<'' | 'fwd' | 'bad'>('');
  const [cursor, setCursor] = useState(0);
  const [msg, setMsg] = useState('Escolha a porta que tem a resposta certa. Você está em primeira pessoa!');
  const [mistakes, setMistakes] = useState(0);
  const q: GQ | undefined = deck[cursor % deck.length];
  const done = pos >= ROOMS;
  const door = useMemo(() => q, [q]);

  const pick = (k: number) => {
    if (!door || walk) return;
    const ok = k === door.answer;
    setWalk(ok ? 'fwd' : 'bad');
    setTimeout(() => {
      setWalk('');
      setCursor((c) => c + 1);
      if (lost > 0) {
        if (ok) { setLost(lost - 1); setMsg(lost - 1 > 0 ? `✅ Certo! Faltam ${lost - 1} para voltar à rota. ${door.why}` : `🎉 De volta à rota certa! ${door.why}`); }
        else { setMistakes((m) => m + 1); setLost(lost + 1); setMsg(`❌ Esse caminho se afastou mais. ${door.why}`); }
      } else if (ok) {
        setPos(pos + 1); setMsg(`✅ Porta certa! ${door.why}`);
      } else {
        setMistakes((m) => m + 1); setLost(2); setMsg(`❌ Caminho errado! Responda 2 perguntas certas para voltar à rota. ${door.why}`);
      }
    }, 650);
  };

  if (done) {
    return (
      <div className="panel col" style={{ alignItems: 'center', maxWidth: 520, margin: '20px auto' }}>
        <div style={{ fontSize: 44 }}>🏆</div>
        <h2>Você saiu do Labirinto das Cotas!</h2>
        <p>Salas vencidas: {ROOMS} · portas erradas: {mistakes}</p>
        <button className="btn yellow" onClick={() => { setPos(0); setLost(0); setMistakes(0); setCursor(0); setMsg('Vamos de novo!'); }}>↻ Jogar de novo</button>
        <button className="btn ghost" onClick={onExit}>← Voltar aos jogos</button>
      </div>
    );
  }
  return (
    <div className="lab-root">
      <div className="lab-hud">
        <span>{lost > 0 ? '⚠️ Caminho errado' : '🧭 Na rota'} · sala {Math.min(pos + 1, ROOMS)}/{ROOMS}{lost > 0 ? ` · faltam ${lost} acertos para voltar` : ''}</span>
        <button className="btn xs ghost" onClick={onExit}>← Sair</button>
      </div>
      <div className={`lab-view ${lost > 0 ? 'wrong' : ''} ${walk}`} aria-label="Corredor em primeira pessoa">
        <div className="lab-ceiling" /><div className="lab-floor" />
        <div className="lab-question" role="heading" aria-level={2}>{door?.q}</div>
        <div className="lab-doors">
          {door?.options.map((o, k) => (
            <button key={o} className="lab-door" onClick={() => pick(k)} disabled={!!walk} aria-label={`Porta ${k + 1}: ${o}`}>
              <span className="lab-knob" /><span className="lab-door-label">{o}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="notice dark small" role="status">{msg}</div>
    </div>
  );
}
