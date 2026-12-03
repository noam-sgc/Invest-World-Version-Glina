import { useEffect, useState } from 'react';
import { LumeSVG } from './Characters';
import { speak, stopSpeaking, useSpeech, whenSpeechDone } from './Common';
import { useGame } from '../store/game';
import LinaVideo from './LinaVideo';

/**
 * Ao entrar numa cidade: a Lina e o Lume aparecem grandes, com balões de fala (e voz),
 * e somem sozinhos depois. Toque neles para fechar antes.
 */
/** cidades já saudadas nesta sessão (ao sair de um prédio a saudação não se repete) */
const GREETED = new Set<string>();

export default function CityGreeting({ cityName, active }: { cityName: string; active: boolean }) {
  const [phase, setPhase] = useState<'lina' | 'lume' | 'end' | 'gone'>('gone');
  const linaText = `Bem-vindo a ${cityName}! Vamos visitar os pontos turísticos.`;
  const lumeText = 'E aprender sobre investimento!';

  // recomeça a cada cidade nova
  useEffect(() => { setPhase('gone'); }, [cityName]);
  useEffect(() => {
    if (!active || GREETED.has(cityName)) return;
    GREETED.add(cityName);
    setPhase('lina');
  }, [active, cityName]);

  // com voz: a Lina fala inteira, depois o Lume (fila de fala); os balões seguem quem está falando
  const sp = useSpeech();
  const voice = useGame((g) => g.settings.lumeSpeaks !== false);
  useEffect(() => {
    if (phase !== 'lina') return;
    if (!voice) { const t = setTimeout(() => setPhase('lume'), 4200); return () => clearTimeout(t); }
    speak(linaText, true, 'main', { character: 'lina' });
    speak(lumeText, true, 'main', { character: 'lume' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);
  useEffect(() => { if (voice && phase === 'lina' && sp.speaking && sp.who === 'lume') setPhase('lume'); }, [voice, phase, sp.speaking, sp.who]);
  useEffect(() => {
    if (phase !== 'lume') return;
    if (!voice) { const t = setTimeout(() => setPhase('end'), 2800); return () => clearTimeout(t); }
    return whenSpeechDone(() => setPhase('end'), 15000);
  }, [phase, voice]);
  useEffect(() => {
    if (phase !== 'end') return;
    const t = setTimeout(() => setPhase('gone'), 2500);
    return () => clearTimeout(t);
  }, [phase]);

  if (phase === 'gone') return null;
  const close = () => { stopSpeaking(); setPhase('gone'); };
  return (
    <div className="city-greet" onClick={close} role="status" aria-live="polite">
      <div className={`cg-char cg-lina ${phase === 'lina' ? 'talking' : ''}`}>
        <div className="cg-say lina">{linaText}</div>
        <LinaVideo clip="inteira" />
      </div>
      <div className={`cg-char cg-lume ${phase === 'lume' ? 'talking' : ''}`}>
        {phase !== 'lina' && <div className="cg-say lume">{lumeText}</div>}
        <LumeSVG size={170} talking={phase === 'lume'} />
      </div>
    </div>
  );
}
