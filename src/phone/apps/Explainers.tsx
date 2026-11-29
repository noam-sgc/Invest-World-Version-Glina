import { useState } from 'react';
import { EXCHANGES } from '../../data/assets';
import { MINIS } from '../../data/minis';
import { useUI } from '../../store/ui';

/** Cartão de mini-aula (usado nas abas "Como funciona" dos apps). */
export function MiniCard({ id, open: initial = false }: { id: string; open?: boolean }) {
  const m = MINIS[id];
  const [open, setOpen] = useState(initial);
  if (!m) return null;
  return (
    <section className="card-light col" aria-label={m.title} style={{ gap: 8 }}>
      <button className="row" style={{ background: 'none', border: 0, textAlign: 'left', padding: 0, cursor: 'pointer' }} onClick={() => setOpen(!open)} aria-expanded={open}>
        <span style={{ fontSize: 26 }} aria-hidden="true">{m.icon}</span>
        <b className="grow">{m.title}</b>
        <span className="chip">{open ? 'fechar' : 'abrir'}</span>
      </button>
      <div className="small">{m.simple}</div>
      {open && (
        <>
          <ul className="small" style={{ paddingLeft: 18, margin: 0, display: 'grid', gap: 4 }}>
            {m.points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
          {m.example && <div className="notice info small">💡 {m.example}</div>}
        </>
      )}
    </section>
  );
}

/** Aba "Como funciona" da Bolsa Mundial. */
export function GlobalExchangeGuide() {
  return (
    <div className="col" style={{ gap: 10 }}>
      <MiniCard id="bolsamundial" open />
      <MiniCard id="comprar" />
      <MiniCard id="internacional" />
      <MiniCard id="cambio" />
      <section className="card-light col" aria-label="As bolsas do Planeta Lume" style={{ gap: 6 }}>
        <b>🏛️ As bolsas do Planeta Lume</b>
        {Object.values(EXCHANGES).map((e) => (
          <div key={e.code} className="small">
            <b>{e.code} · {e.name}</b> <span className="muted">({e.country})</span>
            <br />
            <span className="muted">{e.kind}. {e.desc}</span>
          </div>
        ))}
      </section>
      <button className="btn xs light" onClick={() => useUI.getState().openLibrary('bolsas-internacionais', 'internacional')}>
        📚 Aprofundar na Biblioteca Financeira
      </button>
    </div>
  );
}
