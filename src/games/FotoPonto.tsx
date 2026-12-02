import { earn } from './earn';
import { useEffect, useState } from 'react';

const fotoPaid = new Set<string>();

/** Foto real do ponto turístico (Wikipédia): clique para ver o que ele ensina. */
export default function FotoPonto({ nome, tema }: { nome: string; tema: string }) {
  const clean = nome.replace(/^[①②③④⑤⑥]\s*/, '');
  const [d, setD] = useState<{ img?: string; text?: string } | null>(null);
  const [show, setShow] = useState(false);
  useEffect(() => {
    let off = false;
    fetch(`https://pt.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(clean.replace(/\s*\(.*\)/, '').replace(/ /g, '_'))}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => { if (!off) setD(j ? { img: j.thumbnail?.source, text: j.extract } : {}); })
      .catch(() => { if (!off) setD({}); });
    return () => { off = true; };
  }, [clean]);
  return (
    <div className="col" style={{ gap: 6 }}>
      <button className="foto-ponto" onClick={() => { setShow(true); if (!fotoPaid.has(clean)) { fotoPaid.add(clean); earn(20, 'Ponto turístico visitado'); } }} aria-label={`Foto de ${clean}`}>
        {d?.img ? <img src={d.img} alt={clean} /> : <div className="foto-fallback">🏛️<br />{clean}</div>}
      </button>
      <b>{clean}</b>
      {show && (
        <div className="notice dark small">
          {d?.text ? <p style={{ margin: '0 0 6px' }}>{d.text}</p> : null}
          <b>O que você aprende aqui:</b> {tema}
        </div>
      )}
      {!show && <small className="muted">Toque na foto para aprender.</small>}
    </div>
  );
}
