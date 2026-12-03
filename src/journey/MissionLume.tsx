import { useEffect, useState } from 'react';
import { speak, whenSpeechDone } from '../components/Common';
import { LumeSVG } from '../components/Characters';
import { PLACE_MAP } from '../data/lessons';
import { useGame } from '../store/game';
import { QUEST, questStep } from './quest';
import LinaImg from '../components/LinaImg';


/** A Lina completa a fala do Lume com uma explicação simples de cada passo. */
const LINA_TIPS: Record<string, string> = {
  pretest: 'Sem medo do teste! Ele só mostra o que você já sabe e o que vamos aprender juntos.',
  cota: 'Cota é um pedacinho de uma empresa. Se a empresa vai bem, a sua fatia vale mais!',
  token: 'Tokenizar é guardar o registro da cota no formato digital, como uma impressão digital que ninguém consegue falsificar.',
  wallet: 'A carteira mostra tudo o que é seu num lugar só. Dê uma olhada com frequência!',
  risk: 'Todo investimento pode oscilar. Entender o risco ajuda a manter a calma.',
  intl: 'Investir fora do país significa trocar de moeda e conhecer outras bolsas. Vamos devagar!',
  compare: 'Ação, cota e token parecem iguais, mas cada um tem as suas regras. Compare com calma.',
  explain: 'Explicar com as suas palavras é a melhor forma de aprender. Eu e o Lume ajudamos!',
  natinv: 'Seu primeiro investimento é só um treino com dinheiro de mentira. Pode ousar!',
  final: 'Última etapa! Mostre tudo o que aprendeu. Eu estou torcendo por você!',
};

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
  // logo depois do desafio relâmpago, na hora de começar o jogo
  const afterTest = step.id === 'cota';
  const linaSays = afterTest ? 'Vamos começar?' : first ? 'Oi! Eu sou a Lina e vou junto com o Lume. Se tiver dúvida, pergunte!' : LINA_TIPS[step.id] ?? 'Vamos com calma, um passo de cada vez!';
  useEffect(() => {
    if (useGame.getState().settings.lumeSpeaks === false) return;
    let cancel = () => {};
    const t = setTimeout(() => { cancel = whenSpeechDone(() => { speak(linaSays, true, 'hint', { character: 'lina' }); if (afterTest) speak('Vamos juntos!', true, 'main', { character: 'lume' }); }, 12000); }, 3500);
    return () => { clearTimeout(t); cancel(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [j.step]);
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
              {afterTest && <><b>Vamos juntos!</b> </>}<b>Próximo: {step.title}.</b> {step.place ? <>Vou te levar até <b>{where}</b>.</> : <>É rapidinho: vamos fazer aqui mesmo.</>}
            </>
          )}
        </div>
        <div className="lq-lina">
          <LinaImg src="/lina/lina2.png" />
          <div className="lq-bubble lina"><b className="guide-name">Lina</b>{linaSays}</div>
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
