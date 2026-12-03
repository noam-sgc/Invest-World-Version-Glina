import { useEffect, useState } from 'react';
import { LumeSVG } from './Characters';
import { speak, stopSpeaking } from './Common';
import { useGame } from '../store/game';

/**
 * Ao entrar numa cidade: a Lina e o Lume aparecem grandes, com balões de fala (e voz),
 * e somem sozinhos depois. Toque neles para fechar antes.
 */
export default function CityGreeting({ cityName, active }: { cityName: string; active: boolean }) {
  const [phase, setPhase] = useState<'lina' | 'lume' | 'end' | 'gone'>('gone');
  const linaText = `Bem-vindo a ${cityName}! Vamos visitar os pontos turísticos.`;
  const lumeText = 'E aprender sobre investimento!';

  // recomeça a cada cidade nova
  useEffect(() => { setPhase('gone'); }, [cityName]);
  const [shownFor, setShownFor] = useState<string | null>(null);
  useEffect(() => {
    if (!active || shownFor === cityName) return;
    setShownFor(cityName);
    setPhase('lina');
  }, [active, cityName, shownFor]);

  useEffect(() => {
    if (phase === 'gone') return;
    const voice = useGame.getState().settings.lumeSpeaks !== false;
    if (phase === 'lina') {
      if (voice) speak(linaText, true, 'main', { character: 'lina' });
      const t = setTimeout(() => setPhase('lume'), 4200);
      return () => clearTimeout(t);
    }
    if (phase === 'lume') {
      if (voice) speak(lumeText, true, 'main', { character: 'lume' });
      const t = setTimeout(() => setPhase('end'), 2800);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setPhase('gone'), 2500);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  if (phase === 'gone') return null;
  const close = () => { stopSpeaking(); setPhase('gone'); };
  return (
    <div className="city-greet" onClick={close} role="status" aria-live="polite">
      <div className={`cg-char cg-lina ${phase === 'lina' ? 'talking' : ''}`}>
        <div className="cg-say lina">{linaText}</div>
        <img src="/lina/poster.png" alt="Lina" draggable={false} />
      </div>
      <div className={`cg-char cg-lume ${phase === 'lume' ? 'talking' : ''}`}>
        {phase !== 'lina' && <div className="cg-say lume">{lumeText}</div>}
        <LumeSVG size={170} talking={phase === 'lume'} />
      </div>
    </div>
  );
}
