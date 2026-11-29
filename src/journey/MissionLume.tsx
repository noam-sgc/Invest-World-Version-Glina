import { useEffect, useState } from 'react';
import { LumeSVG } from '../components/Characters';
import { PLACE_MAP } from '../data/lessons';
import { useGame } from '../store/game';
import { QUEST, questStep } from './quest';

/**
 * Jornada de Aprendizado Rápido na rua: o Lume pergunta se pode começar e o botão "Vamos lá!"
 * leva (ou abre) o próximo passo. Ao sair de um edifício, aparece de novo para ir ao próximo.
 */
export default function MissionLume({ onGo, resetKey }: { onGo: () => void; resetKey: string }) {
  const j = useGame((s) => s.journey);
  const step = questStep(j.step);
  const [hidden, setHidden] = useState(false);
  useEffect(() => setHidden(false), [resetKey, j.step]);
  const first = j.step === 0;
  const last = step.id === 'final';
  const where = step.place ? PLACE_MAP[step.place]?.name : null;

  if (hidden)
    return (
      <button className="mission-pill" onClick={() => setHidden(false)} aria-label="Voltar à missão">
        🎯 Jornada de Aprendizado Rápido · passo {Math.min(j.step + 1, QUEST.length)}/{QUEST.length}
      </button>
    );
  return (
    <div className="lume-quiz" role="dialog" aria-label="Jornada de Aprendizado Rápido">
      <LumeSVG size={72} mood={first ? 'happy' : 'wow'} talking />
      <div className="grow col" style={{ gap: 8 }}>
        <div className="lq-title">🎯 Jornada de Aprendizado Rápido</div>
        <div className="lq-bubble">
          {first ? (
            <>Vamos começar a missão? São cerca de <b>15 minutos</b>: um teste rápido, uma visita a alguns lugares da cidade (eu te levo até lá, com setas mostrando o que fazer) e um teste final.</>
          ) : last ? (
            <>Último passo! Vamos fazer o <b>desafio final</b> para ver o quanto você aprendeu?</>
          ) : (
            <>
              <b>Próximo: {step.title}.</b> {step.place ? <>Vou te levar até <b>{where}</b>.</> : <>É rapidinho: vamos fazer aqui mesmo.</>}
            </>
          )}
        </div>
        <div className="row wrap">
          <button className="btn green" onClick={onGo} autoFocus>
            Vamos lá!
          </button>
          <button className="btn ghost sm" onClick={() => setHidden(true)}>
            Agora não, quero ver a cidade
          </button>
        </div>
      </div>
    </div>
  );
}
