import { useState } from 'react';
import { Modal, speak } from './Common';
import { NPC_TALK } from '../journey/dialogues';

/** Conversa com a pessoa que trabalha no prédio: escolha o que quer saber (sem certo ou errado). */
export default function NpcTalk({ place, onClose }: { place: string; onClose: () => void }) {
  const npc = NPC_TALK[place];
  const [sel, setSel] = useState<number | null>(null);
  if (!npc) return null;
  const pick = (i: number) => { setSel(i); speak(npc.topics[i].a, true, 'main', { npc: place.length + i }); };
  return (
    <Modal title={<span>{npc.icon} Conversa</span>} onClose={onClose}>
      <div className="col" style={{ gap: 10 }}>
        <div className="speech left">Oi! O que você quer saber?</div>
        {npc.topics.map((t, i) => (
          <button key={i} className={`btn ${sel === i ? 'yellow' : 'light'} block`} onClick={() => pick(i)}>💬 {t.q}</button>
        ))}
        {sel !== null && (
          <div className="speech right" role="status">{npc.topics[sel].a}</div>
        )}
        <div className="tiny muted">Sem prova: é só uma conversa para entender melhor o assunto.</div>
      </div>
    </Modal>
  );
}
