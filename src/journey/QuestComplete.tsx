import { LumeSVG, CharacterArt } from '../components/Characters';
import { useGame } from '../store/game';
import { useUI } from '../store/ui';
import { ReportView } from '../screens/LearningTest';

/** Tela de fim da jornada curta: missão completa, conquista e relatório. */
export default function QuestComplete() {
  const profile = useGame((s) => s.profile);
  const close = (next: 'explore' | 'menu') => {
    useGame.getState().setJourney({ endSeen: true });
    useUI.getState().enterBuilding(null);
    if (next === 'explore') useGame.getState().setMode('completa');
    else useUI.getState().home();
  };
  return (
    <div className="overlay" style={{ zIndex: 85 }}>
      <div className="panel modal wide quest-complete">
        <div className="row" style={{ alignItems: 'flex-end', justifyContent: 'center' }}>
          <CharacterArt a={profile.avatar} height={170} />
          <div className="trophy">🏆</div>
          <LumeSVG size={110} mood="wow" />
        </div>
        <h2 style={{ textAlign: 'center', fontSize: 30, color: 'var(--yellow)' }}>Missão completa!</h2>
        <p style={{ textAlign: 'center' }}>
          Parabéns, {profile.name}! Você concluiu <b>Meu Primeiro Investimento Internacional</b> e ganhou a conquista <b>Investidor Global</b>. Veja quanto você evoluiu:
        </p>
        <ReportView />
        <div className="row wrap mt">
          <button className="btn green big grow" onClick={() => close('explore')}>
            🌍 Continuar explorando a cidade
          </button>
          <button className="btn ghost" onClick={() => close('menu')}>
            🏠 Voltar ao menu
          </button>
        </div>
        <div className="tiny muted mt" style={{ textAlign: 'center' }}>Sua jornada fica salva. Ao continuar explorando, todos os ambientes, aulas e o multiplayer ficam disponíveis.</div>
      </div>
    </div>
  );
}
