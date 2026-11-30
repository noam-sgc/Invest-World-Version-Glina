import { EXCHANGES } from '../data/assets';
import { MiniCard } from '../phone/apps/Explainers';
import { trailFor } from '../phone/guide';
import { useUI } from '../store/ui';
import { useGame } from '../store/game';

/** Na Biblioteca: o mesmo que o Lume ensina no celular, para quem quiser ver com calma. */
export default function PhoneGuideLibrary() {
  const track = useGame((s) => s.track ?? 'internacional');
  const started = useGame((s) => s.started);
  return (
    <div className="col" style={{ gap: 14 }}>
      <section className="col" aria-labelledby="pg-h1" style={{ gap: 6 }}>
        <h2 id="pg-h1" style={{ fontSize: 20 }}>📱 Guia do celular, passo a passo</h2>
        <div className="small muted">O Lume ensina tudo isto direto no celular virtual, na hora certa. Aqui você pode ler com calma. Sua modalidade: <b>{track === 'internacional' ? 'Investimento Internacional' : 'Investimento Nacional'}</b>.</div>
      </section>
      {(['nacional', 'internacional'] as const).map((tk) => (
        <section key={tk} className="card-light col" aria-label={`Trilha ${tk}`} style={{ gap: 6 }}>
          <b>{tk === 'nacional' ? '🏠 Trilha Nacional' : '🌍 Trilha Internacional (começa com a Nacional e segue para o exterior)'}</b>
          <ol className="small" style={{ margin: 0, paddingLeft: 20, display: 'grid', gap: 6 }}>
            {trailFor(tk).filter((st) => tk === 'internacional' || !st.id.startsWith('i-')).map((st) => (
              <li key={st.id}>
                <b>{st.title}</b> <span className="muted">· app {st.app}</span>
                <br />
                <span>{st.lume}</span>
                <br />
                <span className="muted">👉 {st.todo}</span>
                {started && (
                  <>
                    {' '}
                    <button className="btn xs light" onClick={() => useUI.getState().openPhone(st.app)}>Abrir no celular</button>
                  </>
                )}
              </li>
            ))}
          </ol>
        </section>
      ))}
      <section className="col" aria-labelledby="pg-h2" style={{ gap: 8 }}>
        <h2 id="pg-h2" style={{ fontSize: 20 }}>🎓 Mini-aulas para iniciantes</h2>
        <MiniCard id="mercado" open />
        <MiniCard id="comprar" />
        <MiniCard id="cotas" />
        <MiniCard id="cambio" />
        <MiniCard id="internacional" />
        <MiniCard id="bolsamundial" />
        <MiniCard id="cotasint" />
      </section>
      <section className="card-light col" aria-label="As bolsas do Planeta Lume" style={{ gap: 6 }}>
        <b>🏛️ As bolsas do Planeta Lume</b>
        <div className="small muted">Funcionam como as grandes bolsas mundiais (uma eletrônica de tecnologia e uma tradicional de grandes empresas), mas são fictícias.</div>
        {Object.values(EXCHANGES).map((e) => (
          <div key={e.code} className="small">
            <b>{e.code} · {e.name}</b> <span className="muted">({e.country})</span>
            <br />
            <span className="muted">{e.kind}. {e.desc}</span>
          </div>
        ))}
      </section>
    </div>
  );
}
