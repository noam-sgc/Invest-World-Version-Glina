import { LumeSVG } from '../components/Characters';
import { useGame } from '../store/game';
import { useUI } from '../store/ui';
import { useSaves } from '../store/saves';

export default function NewWorldScreen() {
  const newWorld = useGame((s) => s.newWorld);
  const profileName = useGame((s) => s.profile.name);
  const go = useUI((s) => s.go);

  const start = (mode: 'compacta' | 'completa') => {
    useSaves.getState().startNewSlot();
    newWorld(mode);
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
        <div className="container col" style={{ gap: 16 }}>
          <div className="row" style={{ alignItems: 'flex-end' }}>
            <LumeSVG size={90} talking />
            <div className="speech left" style={{ marginBottom: 30 }}>
              Olá{profileName !== 'Jogador(a)' ? `, ${profileName}` : ''}! Escolha sua jornada. As duas usam o mesmo mundo e começam com um teste rápido para medir o que você já sabe.
            </div>
          </div>
          {profileName === 'Jogador(a)' && (
            <div className="notice warn">
              Dica: antes de começar, <button className="btn xs" onClick={() => go('avatar')}>personalize seu avatar e nome</button>.
            </div>
          )}
          <div className="grid c2">
            <div className="panel col" style={{ borderColor: '#fbbf24' }}>
              <div style={{ fontSize: 44 }}>⏱️</div>
              <h3 style={{ fontSize: 24, color: 'var(--yellow)' }}>Jornada Curta</h3>
              <div className="chip" style={{ alignSelf: 'flex-start', background: '#b45309' }}>≈ 15 minutos · avaliadores</div>
              <p className="muted">
                Missão guiada <b>"Meu Primeiro Investimento Internacional"</b>: teste inicial, cotas, tokenização e registro digital, carteira, riscos, comparação entre ativos
                e teste final com relatório de aprendizagem.
              </p>
              <button className="btn yellow big block" onClick={() => start('compacta')}>
                Começar jornada curta
              </button>
              <p className="tiny muted">Depois você pode continuar explorando a cidade inteira.</p>
            </div>
            <div className="panel col">
              <div style={{ fontSize: 44 }}>🌍</div>
              <h3 style={{ fontSize: 24 }}>Jornada Completa</h3>
              <div className="chip" style={{ alignSelf: 'flex-start', background: '#1d4ed8' }}>sem limite de tempo · experiência completa</div>
              <p className="muted">
                Explore livremente a cidade com 9 ambientes, 20 aulas em 10 módulos, missões, conquistas, sua própria empresa, cotas tokenizadas, bolsa, câmbio, notícias diárias e multiplayer
                com amigos. Ambientes são liberados conforme você sobe de nível.
              </p>
              <button className="btn green big block" onClick={() => start('completa')}>
                Começar jornada completa
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
