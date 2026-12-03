import { useEffect, useState } from 'react';
import { LumeSVG } from './Characters';
import { speak, stopSpeaking, useSpeech, whenSpeechDone } from './Common';
import { useGame } from '../store/game';
import LinaVideo from './LinaVideo';

export interface TalkLine { who: 'lina' | 'lume'; text: string }

/**
 * Conversa curta da Lina e do Lume na porta de um edifício: falam com o avatar, uma fala por vez
 * (com voz e balão), e somem sozinhos no fim. Toque para pular.
 */
export default function ArrivalTalk({ lines, onDone }: { lines: TalkLine[]; onDone: () => void }) {
  const [k, setK] = useState(0);
  const voice = useGame((g) => g.settings.lumeSpeaks !== false);
  const sp = useSpeech();
  const line = lines[Math.min(k, lines.length - 1)];

  useEffect(() => {
    if (!voice) return;
    lines.forEach((l) => speak(l.text, true, 'main', { character: l.who }));
    return () => stopSpeaking();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // o balão acompanha quem está falando
  useEffect(() => {
    if (!voice || !sp.speaking) return;
    const i = lines.findIndex((l, j) => j >= k && l.who === sp.who);
    if (i > k) setK(i);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sp.speaking, sp.who]);
  useEffect(() => {
    if (k < lines.length - 1) {
      if (voice) return;
      const t = setTimeout(() => setK(k + 1), Math.max(3500, line.text.length * 60));
      return () => clearTimeout(t);
    }
    if (!voice) { const t = setTimeout(onDone, Math.max(3500, line.text.length * 60)); return () => clearTimeout(t); }
    let cancel = () => {};
    const t = setTimeout(() => { cancel = whenSpeechDone(() => setTimeout(onDone, 1200), 30000); }, 600);
    return () => { clearTimeout(t); cancel(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [k, voice]);

  return (
    <div className="city-greet arrival-talk" onClick={() => { stopSpeaking(); onDone(); }} role="status" aria-live="polite">
      <div className={`cg-char cg-lina ${line.who === 'lina' ? 'talking' : 'quiet'}`}>
        {line.who === 'lina' && <div className="cg-say lina" key={k}>{line.text}</div>}
        <LinaVideo clip="inteira" talking={voice ? undefined : line.who === 'lina'} />
      </div>
      <div className={`cg-char cg-lume ${line.who === 'lume' ? 'talking' : 'quiet'}`}>
        {line.who === 'lume' && <div className="cg-say lume" key={k}>{line.text}</div>}
        <LumeSVG size={170} talking={line.who === 'lume'} />
      </div>
      <div className="arrival-skip">Toque para pular ▶</div>
    </div>
  );
}
