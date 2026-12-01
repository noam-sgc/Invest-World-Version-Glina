import { LumeSVG } from '../components/Characters';
import { useGame } from '../store/game';
import { useUI } from '../store/ui';
import { useSaves } from '../store/saves';

export default function NewWorldScreen() {
  const newWorld = useGame((s) => s.newWorld);
  const profileName = useGame((s) => s.profile.name);
  const go = useUI((s) => s.go);

  const start = () => {
    useSaves.getState().startNewSlot();
    newWorld('compacta', 'internacional');
    useGame.getState().award('primeiro-passo');
    useUI.getState().setHint(null);
    go('worldmap');
  };

  return (
    <div className="page">
      <div className="page-head" role="banner">
        <button className="btn sm ghost" onClick={() => useUI.getState().back()} aria-label="Voltar">
          ←
        </button>
        <h1>Novo Mundo de Investidor</h1>
      </div>
      <div className="page-body" role="main" id="conteudo" tabIndex={-1}>
        <div className="container col newworld" style={{ gap: 16, alignItems: 'center' }}>
          <LumeSVG size={110} talking />
          <div className="speech" style={{ maxWidth: 560 }}>
            Olá{profileName !== 'Jogador(a)' ? `, ${profileName}` : ''}! Vamos viajar pelo mundo dos investimentos? São cerca de 15 minutos, com um teste rápido no começo e outro no fim.
          </div>
          {profileName === 'Jogador(a)' && (
            <div className="notice warn" style={{ maxWidth: 560 }}>
              Dica: antes de começar, <button className="btn xs" onClick={() => go('avatar')}>personalize seu avatar e nome</button>.
            </div>
          )}
          <div className="panel col" style={{ borderColor: '#fbbf24', maxWidth: 560, width: '100%', alignItems: 'center' }}>
            <div style={{ fontSize: 44 }}>🌍</div>
            <h2 style={{ fontSize: 24, color: 'var(--yellow)' }}>Jornada de Aprendizado Rápido</h2>
            <div className="chip" style={{ background: '#b45309' }}>≈ 15 minutos · investimento internacional</div>
            <p className="muted">
              O Lume te leva, lugar por lugar, com setas mostrando o que fazer: cotas, tokenização e registro digital, carteira, riscos, câmbio e o seu primeiro investimento no exterior.
            </p>
            <button className="btn yellow big block" onClick={start}>
              Começar a jornada
            </button>
            <p className="tiny muted">Depois você pode continuar explorando a cidade.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
