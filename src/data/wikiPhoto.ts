/** Busca a foto real e o resumo de um ponto turístico na Wikipédia (com cache). */
/** Títulos da Wikipédia para nomes que pedem ajuda para achar a página certa. */
const WIKI: Record<string, string> = {
  'Mercado Municipal (Mercadão)': 'Mercado Municipal Paulistano', 'Big Ben e Palácio de Westminster': 'Palácio de Westminster',
  'Museu Frida Kahlo (Casa Azul)': 'Museu Frida Kahlo', 'Zócalo (Praça da Constituição)': 'Zócalo da Cidade do México',
  'Ponte da Baía de Sydney (Harbour Bridge)': 'Ponte da Baía de Sydney', 'Caminito (La Boca)': 'Caminito', 'The Rocks': 'The Rocks (Sydney)',
  'Catedral de Frankfurt (Kaiserdom)': 'Catedral de Frankfurt', 'Vilakazi Street (Soweto)': 'Vilakazi Street', 'Portal da Índia (Gateway of India)': 'Portal da Índia',
  'Museu de Arte de São Paulo': 'Museu de Arte de São Paulo', 'MASP (Museu de Arte de São Paulo)': 'Museu de Arte de São Paulo', 'Royal Ontario Museum (ROM)': 'Royal Ontario Museum',
  'Torre de Xangai': 'Torre de Xangai', 'Torre Pérola Oriental': 'Torre Pérola Oriental', 'Albert Park': 'Albert Park (Suva)', 'Marine Drive': 'Marine Drive (Mumbai)',
};
export type Info = { img?: string; text?: string };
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
  // último recurso: busca de imagem de página (pt e en), funciona mesmo sem título exato
  for (const lang of ['pt', 'en']) {
    try {
      const q = encodeURIComponent(`${name.replace(/\s*\(.*\)/, '')} ${city}`);
      const r = await fetch(`https://${lang}.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrsearch=${q}&gsrlimit=4&prop=pageimages&piprop=thumbnail&pithumbsize=700`);
      if (r.ok) {
        const pages = Object.values((await r.json()).query?.pages ?? {}) as { index: number; thumbnail?: { source: string } }[];
        pages.sort((x, y) => x.index - y.index);
        const hit = pages.find((x) => x.thumbnail?.source);
        if (hit) return { img: hit.thumbnail!.source, text: a?.text };
      }
    } catch { /* tenta o próximo */ }
  }
  return a ?? {};
}
const cache = new Map<string, Promise<Info>>();
export const lookupCached = (n: string, c: string) => { const k = n + '|' + c; if (!cache.has(k)) cache.set(k, lookup(n, c)); return cache.get(k)!; };

/** URL da foto em alta resolução (a miniatura da Wikipédia aceita outra largura no nome do arquivo). */
export const bigPhoto = (url: string, px = 1280) => url.replace(/\/(\d+)px-([^/]+)$/, (_m, w, f) => (Number(w) >= px ? `/${w}px-${f}` : `/${px}px-${f}`));
