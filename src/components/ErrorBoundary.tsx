import { Component, type ReactNode } from 'react';
import { useUI } from '../store/ui';

/** Se alguma tela quebrar, mostra uma mensagem com saída em vez de uma tela azul vazia. */
export default class ErrorBoundary extends Component<{ children: ReactNode; resetKey?: string }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  componentDidCatch(error: Error) {
    console.error('Invest World: erro na tela', error);
  }
  componentDidUpdate(prev: { resetKey?: string }) {
    if (prev.resetKey !== this.props.resetKey && this.state.error) this.setState({ error: null });
  }
  render() {
    if (!this.state.error) return this.props.children;
    const back = () => {
      const u = useUI.getState();
      u.closePhone();
      u.enterBuilding(null);
      this.setState({ error: null });
    };
    return (
      <div className="screen title-bg center" style={{ flexDirection: 'column', gap: 12, padding: 20, textAlign: 'center' }}>
        <div style={{ fontSize: 56 }}>🛠️</div>
        <h2 style={{ color: '#fff' }}>Ops, algo deu errado nesta tela</h2>
        <p style={{ color: '#e0e7ff', maxWidth: 480 }}>Seu progresso está salvo. Você pode voltar para a cidade e continuar jogando.</p>
        <div className="row wrap" style={{ justifyContent: 'center' }}>
          <button className="btn yellow big" onClick={back}>
            🏙️ Voltar para a cidade
          </button>
          <button className="btn" onClick={() => location.reload()}>
            🔄 Recarregar
          </button>
        </div>
        <code style={{ color: '#c7d2fe', fontSize: 12, maxWidth: 520, wordBreak: 'break-word' }}>Detalhe para o suporte: {this.state.error.message}</code>
      </div>
    );
  }
}
