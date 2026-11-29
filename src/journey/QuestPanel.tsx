import { useState } from 'react';
import { useGame } from '../store/game';
import { toast, useUI } from '../store/ui';
import { LearningTest } from '../screens/LearningTest';
import { Intro, StepCompare, StepCota, StepExplain, StepInternational, StepRisk, StepToken, StepWallet } from '../screens/JourneyScreen';
import { QUEST, questStep } from './quest';

/** Abre a etapa atual da missão e avança para o próximo passo ao concluir. */
export default function QuestPanel({ onClose }: { onClose: () => void }) {
  const j = useGame((s) => s.journey);
  const step = questStep(j.step);
  const [introSeen, setIntroSeen] = useState(!!useGame.getState().preTest);

  const next = () => {
    const n = j.step + 1;
    useGame.getState().setJourney({ step: n, started: true });
    onClose();
    if (n < QUEST.length) {
      const ns = QUEST[n];
      toast({ icon: '⭐', title: `Passo concluído! Próximo: ${ns.title}`, body: ns.instruction, kind: 'success' });
      useUI.getState().setHint(ns.lume);
    }
  };

  switch (step.id) {
    case 'pretest':
      if (!introSeen) return <Intro onNext={() => setIntroSeen(true)} />;
      return (
        <LearningTest
          kind="pre"
          onDone={(r) => {
            useGame.getState().savePreTest(r);
            next();
          }}
        />
      );
    case 'cota':
      return <StepCota onNext={next} />;
    case 'token':
      return <StepToken onNext={next} />;
    case 'wallet':
      return <StepWallet onNext={next} />;
    case 'risk':
      return <StepRisk onNext={next} />;
    case 'intl':
      return <StepInternational onNext={next} />;
    case 'compare':
      return <StepCompare onNext={next} />;
    case 'explain':
      return <StepExplain onNext={next} />;
    case 'final':
      return (
        <LearningTest
          kind="post"
          onDone={(r) => {
            useGame.getState().savePostTest(r);
            useGame.getState().setJourney({ done: true, step: QUEST.length });
            useGame.getState().award('investidor-global');
            onClose();
          }}
        />
      );
  }
  return null;
}
