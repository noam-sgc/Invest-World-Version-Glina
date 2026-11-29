import { useGame } from '../store/game';
import { toast, useUI } from '../store/ui';
import { StepCompare, StepCota, StepExplain, StepInternational, StepRisk, StepToken, StepWallet } from '../screens/JourneyScreen';
import { QUEST, questStep } from './quest';

/** Abre a etapa atual da missão e avança para o próximo passo ao concluir. */
export default function QuestPanel({ onClose }: { onClose: () => void }) {
  const j = useGame((s) => s.journey);
  const step = questStep(j.step);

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
  }
  return null;
}
