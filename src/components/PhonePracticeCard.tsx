import { PHONE_PRACTICE } from '../data/phonePractice';
import { useUI } from '../store/ui';
import { stopSpeaking } from './Common';

/** Guia de uma atividade prática no celular: o que é, o passo a passo e o botão que abre o app certo. */
export default function PhonePracticeCard({ id, onOpen, compact = false }: { id: string; onOpen?: () => void; compact?: boolean }) {
  const p = PHONE_PRACTICE[id];
  if (!p) return null;
  const open = (app = p.app) => { stopSpeaking(); onOpen?.(); useUI.getState().openPhone(app); };
  return (
    <div className="phone-practice">
      <b>📱 {compact ? 'Se quiser, pratique' : 'Pratique'} no celular: {p.title}</b>
      {!compact && <div className="small">{p.intro}</div>}
      <ol className="small">{p.steps.map((s) => <li key={s}>{s}</li>)}</ol>
      <div className="row wrap" style={{ gap: 6 }}>
        <button className="btn xs yellow" onClick={() => open()}>📱 Abrir {p.appName}</button>
        {p.extra && <button className="btn xs light" onClick={() => open(p.extra!.app)}>{p.extra.appName}</button>}
      </div>
    </div>
  );
}
