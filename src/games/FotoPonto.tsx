import { earn } from './earn';
import { useEffect, useState } from 'react';
import { lookupCached, type Info } from '../data/wikiPhoto';

const fotoPaid = new Set<string>();

/** Foto real do ponto turístico (Wikipédia) com a descrição do guia: clique para ver o que ele ensina. */
export default function FotoPonto({ nome, tema, desc, cidade = '' }: { nome: string; tema: string; desc?: string; cidade?: string }) {
  const clean = nome.replace(/^[①②③④⑤⑥]\s*/, '');
  const [d, setD] = useState<Info | null>(null);
  const [show, setShow] = useState(false);
  useEffect(() => {
    let off = false;
    lookupCached(clean, cidade).then((j) => { if (!off) setD(j); });
    return () => { off = true; };
  }, [clean, cidade]);
  return (
    <div className="col" style={{ gap: 6 }}>
      <button className="foto-ponto" onClick={() => { setShow(true); if (!fotoPaid.has(clean)) { fotoPaid.add(clean); earn(20, 'Ponto turístico visitado'); } }} aria-label={`Foto de ${clean}`}>
        {d?.img ? <img src={d.img} alt={clean} /> : <div className="foto-fallback">🏛️<br />{clean}</div>}
      </button>
      <b>{clean}</b>
      {desc && <div className="small">{desc}</div>}
      {show && (
        <div className="notice dark small">
          {!desc && d?.text ? <p style={{ margin: '0 0 6px' }}>{d.text}</p> : null}
          <b>O que você aprende aqui:</b> {tema}
        </div>
      )}
      {!show && <small className="muted">Toque na foto para aprender.</small>}
    </div>
  );
}
