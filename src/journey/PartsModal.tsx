import { Modal } from '../components/Common';
import { useGame } from '../store/game';
import { useUI } from '../store/ui';
import { part1Progress } from './parts';

/** Checklist da Parte 1: o que falta para abrir o portal da Parte 2 (Wall Street Scape). */
export default function PartsModal({ onClose }: { onClose: () => void }) {
  const s = useGame();
  const pr = part1Progress(s);
  const unlocked = !!s.part2Unlocked;
  const group = (g: 'predio' | 'celular', title: string) => (
    <div style={{ marginTop: 10 }}>
      <div style={{ fontWeight: 800, marginBottom: 4 }}>{title}</div>
      {pr.items.filter((i) => i.group === g).map((i) => (
        <div key={i.id} className="tiny" style={{ display: 'flex', gap: 8, padding: '4px 0', opacity: i.done ? 0.7 : 1 }}>
          <span>{i.done ? '✅' : '⬜'}</span>
          <span>{i.icon} {i.label}</span>
        </div>
      ))}
    </div>
  );
  return (
    <Modal title={<span>🧭 Parte 1 · Aprendizado prático</span>} onClose={onClose}>
      <div className="tiny" style={{ marginBottom: 6 }}>
        Explore todos os prédios (cada um ensina um assunto) e use o celular para gerir o patrimônio. Quando tudo estiver feito, o portal da <b>Parte 2 · Wall Street Scape</b> se abre na praça. Você pode voltar à Parte 1 quando quiser.
      </div>
      <div className="bar" style={{ height: 10, background: '#e5e7eb', borderRadius: 6, overflow: 'hidden' }}>
        <div style={{ width: `${(pr.done / pr.total) * 100}%`, height: '100%', background: pr.complete ? '#22c55e' : '#3b82f6' }} />
      </div>
      <div className="tiny" style={{ textAlign: 'center', margin: '4px 0' }}>{pr.done} de {pr.total} etapas</div>
      {group('predio', '🏙️ Prédios da cidade')}
      {group('celular', '📱 No celular')}
      {!unlocked && (() => {
        const nb = pr.items.find((i) => i.group === 'predio' && !i.done);
        return nb ? (
          <div style={{ textAlign: 'center', marginTop: 10 }}>
            <button className="btn yellow" onClick={() => { useUI.getState().requestWalk({ place: nb.id.slice(2) }); onClose(); }}>🧭 Me leve até: {nb.label.replace('Explorar: ', '')}</button>
          </div>
        ) : null;
      })()}
      <div style={{ marginTop: 12, textAlign: 'center', fontWeight: 700 }}>
        {unlocked ? '🌀 Parte 2 liberada! Entre no portal roxo da praça.' : pr.complete ? '🎉 Tudo feito! O portal está abrindo…' : '🔒 Parte 2 bloqueada até concluir tudo acima.'}
      </div>
    </Modal>
  );
}
