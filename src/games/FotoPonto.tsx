import { earn } from './earn';
import { useEffect, useState } from 'react';

const fotoPaid = new Set<string>();
/** Títulos da Wikipédia para nomes que pedem ajuda para achar a página certa. */
const WIKI: Record<string, string> = {
  'Mercado Municipal (Mercadão)': 'Mercado Municipal Paulistano', 'Big Ben e Palácio de Westminster': 'Palácio de Westminster',
  'Museu Frida Kahlo (Casa Azul)': 'Museu Frida Kahlo', 'Zócalo (Praça da Constituição)': 'Zócalo da Cidade do México',
  'Ponte da Baía de Sydney (Harbour Bridge)': 'Ponte da Baía de Sydney', 'Caminito (La Boca)': 'Caminito', 'The Rocks': 'The Rocks (Sydney)',
  'Catedral de Frankfurt (Kaiserdom)': 'Catedral de Frankfurt', 'Vilakazi Street (Soweto)': 'Vilakazi Street', 'Portal da Índia (Gateway of India)': 'Portal da Índia',
  'Museu de Arte de São Paulo': 'Museu de Arte de São Paulo', 'MASP (Museu de Arte de São Paulo)': 'Museu de Arte de São Paulo', 'Royal Ontario Museum (ROM)': 'Royal Ontario Museum',
  'Torre de Xangai': 'Torre de Xangai', 'Torre Pérola Oriental': 'Torre Pérola Oriental', 'Albert Park': 'Albert Park (Suva)', 'Marine Drive': 'Marine Drive (Mumbai)',
};
type Info = { img?: string; text?: string };
async function summary(title: string): Promise<Info | null> {
  try {
    const r = await fetch(`https://pt.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g, '_'))}`);
    if (!r.ok) return null;
    const j = await r.json();
    return { img: j.thumbnail?.source ?? j.originalimage?.source, text: j.extract };
  } catch { return null; }
}
async function lookup(name: string, city: string): Promise<Info> {
  const direct = WIKI[name] ?? name.replace(/\s*\(.*\)/, '');
  const a = await summary(direct);
  if (a?.img) return a;
  try { // busca o melhor título quando o nome direto não tem página ou foto
    const r = await fetch(`https://pt.wikipedia.org/w/rest.php/v1/search/title?q=${encodeURIComponent(`${name.replace(/\s*\(.*\)/, '')} ${city}`)}&limit=3`);
    if (r.ok) for (const p of (await r.json()).pages ?? []) { const b = await summary(p.key); if (b?.img) return b; }
  } catch { /* sem busca */ }
  return a ?? {};
}

/** Foto real do ponto turístico (Wikipédia) com a descrição do guia: clique para ver o que ele ensina. */
export default function FotoPonto({ nome, tema, desc, cidade = '' }: { nome: string; tema: string; desc?: string; cidade?: string }) {
  const clean = nome.replace(/^[①②③④⑤⑥]\s*/, '');
  const [d, setD] = useState<Info | null>(null);
  const [show, setShow] = useState(false);
  useEffect(() => {
    let off = false;
    lookup(clean, cidade).then((j) => { if (!off) setD(j); });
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
