import { useGame } from '../store/game';
import { useUI } from '../store/ui';

/** Edifício 1 · Primeiro passo para investir no exterior: a imagem do celular abre o celular do jogo na abertura de conta. */
export default function ContaCorretora() {
  const seen = useGame((g) => g.dlgSeen ?? []);
  const done = seen.includes('conta-acao');
  const stage = done ? 'Concluído ✅' : seen.includes('conta-cambio') ? 'Compre uma ação' : seen.includes('conta-aberta') ? 'Faça o câmbio' : 'Abra sua conta';
  return (
    <button className="phone-mock" onClick={() => useUI.getState().openPhone('conta')} aria-label="Abrir o celular do jogo: abra sua conta">
      <div className="phone-mock-frame"><div className="phone-mock-screen"><span style={{ fontSize: 34 }} aria-hidden="true">📲</span><b>{stage}</b><small>Toque para abrir o celular</small></div></div>
      <div className="small muted" style={{ marginTop: 6 }}>Abra uma conta em uma corretora (experiências no celular), faça seu primeiro câmbio de moedas e compre uma ação estrangeira.</div>
    </button>
  );
}
