import { useGame } from '../store/game';
import { toast, useUI } from '../store/ui';
import { StepCompare, StepCota, StepExplain, StepInternational, StepRisk, StepToken, StepWallet } from '../screens/JourneyScreen';
import { QUEST, questStep } from './quest';
import { ASSET_MAP } from '../data/assets';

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
    case 'natinv':
      return <StepNational onNext={next} />;
    case 'compare':
      return <StepCompare onNext={next} />;
    case 'explain':
      return <StepExplain onNext={next} />;
  }
  return null;
}

/** Passo da jornada curta Nacional: feito no celular, com o Lume guiando. */
function StepNational({ onNext }: { onNext: () => void }) {
  const tesouro = useGame((s) => s.fixedIncome.some((h) => h.defId === 'tselic'));
  const acao = useGame((s) => Object.keys(s.positions).some((id) => ASSET_MAP[id]?.market === 'BR'));
  const ok = tesouro && acao;
  const open = (app: 'tesouro' | 'bolsa') => {
    useUI.getState().openPhone(app);
  };
  return (
    <div className="col" style={{ gap: 10 }}>
      <div className="notice info small">🏠 <b>Investimento Nacional:</b> tudo na moeda local. O Lume explica cada passo dentro do celular.</div>
      <div className="card-light row">
        <span style={{ fontSize: 26 }}>{tesouro ? '✅' : '⬜'}</span>
        <div className="grow small"><b>1. Tesouro Selic.</b> Empreste ao governo do jogo e receba juros pela Selic: é a base de uma reserva de emergência.</div>
        <button className="btn xs yellow" onClick={() => open('tesouro')}>Abrir Tesouro</button>
      </div>
      <div className="card-light row">
        <span style={{ fontSize: 26 }}>{acao ? '✅' : '⬜'}</span>
        <div className="grow small"><b>2. Uma ação do mercado local.</b> Abra o IW Investimentos, leia “🎓 Como funciona”, escolha uma empresa e compre 1 unidade.</div>
        <button className="btn xs yellow" onClick={() => open('bolsa')}>Abrir IW Invest</button>
      </div>
      <button className="btn green block" disabled={!ok} onClick={onNext}>
        {ok ? 'Concluir este passo ✓' : 'Faça os dois itens para concluir'}
      </button>
    </div>
  );
}
