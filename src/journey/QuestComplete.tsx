import { LumeSVG, CharacterArt } from '../components/Characters';
import { useGame } from '../store/game';
import { useSaves } from '../store/saves';
import { useUI } from '../store/ui';
import { ReportView } from '../screens/LearningTest';

/** Tela de fim da jornada curta: missão completa, conquista e relatório. */
export default function QuestComplete() {
  const profile = useGame((s) => s.profile);
  const track = useGame((s) => s.track);
  const close = (next: 'explore' | 'save') => {
    useGame.getState().setJourney({ endSeen: true });
    useUI.getState().enterBuilding(null);
    if (next === 'explore') useGame.getState().setMode('completa');
    else {
      useGame.getState().setMode('completa');
      useSaves.getState().checkpoint();
      useUI.getState().home();
    }
  };
  const learned = [
    'o que é uma cota e como ela representa uma parte de uma empresa',
    'tokenização e o registro digital (blockchain)',
    'como acompanhar uma carteira de investimentos',
    'o que é risco e por que diversificar',
    track === 'internacional' ? 'câmbio e como investir no exterior' : 'Tesouro Selic e a primeira ação do mercado local',
    'a diferença entre ação, cota e token',
  ];
  return (
    <div className="overlay" style={{ zIndex: 85 }}>
      <div className="panel modal wide quest-complete" role="dialog" aria-labelledby="qc-t">
        <div className="row" style={{ alignItems: 'flex-end', justifyContent: 'center' }}>
          <CharacterArt a={profile.avatar} height={170} />
          <div className="trophy">🏆</div>
          <LumeSVG size={110} mood="wow" />
        </div>
        <h2 id="qc-t" style={{ textAlign: 'center', fontSize: 30, color: 'var(--yellow)' }}>Jornada finalizada!</h2>
        <p style={{ textAlign: 'center', margin: '4px 0' }}>Parabéns, {profile.name}! Você aprendeu:</p>
        <ul style={{ margin: '0 auto', maxWidth: 520, display: 'grid', gap: 4 }}>
          {learned.map((l) => (
            <li key={l}>✅ {l}</li>
          ))}
        </ul>
        <details className="mt">
          <summary className="bold" style={{ cursor: 'pointer' }}>📊 Ver o relatório do teste inicial × final</summary>
          <ReportView />
        </details>
        <div className="row wrap mt">
          <button className="btn green big grow" onClick={() => close('explore')}>
            🌍 Continuar explorando
          </button>
          <button className="btn yellow big grow" onClick={() => close('save')}>
            💾 Salvar para outro momento
          </button>
        </div>
        <div className="tiny muted mt" style={{ textAlign: 'center' }}>Ao continuar explorando, todos os ambientes, aulas e o multiplayer ficam disponíveis. Salvando, você volta ao menu e retoma daqui depois.</div>
      </div>
    </div>
  );
}
