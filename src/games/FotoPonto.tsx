import { earn } from './earn';
import { useMemo } from 'react';
import HqVideo, { type HqScene } from '../components/HqVideo';
import { paintLandmark } from '../interiors/landmarkArt';
import { ARRIVALS } from '../data/arrivals';
import { useGame } from '../store/game';
import type { Landmark } from '../data/landmarks';

const fotoPaid = new Set<string>();

/** assuntos da Biblioteca indicados no fim da HQ de cada edifício */
const LIB: Record<string, string[]> = {
  empresarial: ['intl-primeiros-passos', 'o-que-e-cota'],
  digital: ['tokenizacao', 'registro-propriedade'],
  conectada: ['riscos-internacionais', 'analise-informacoes'],
  global: ['bolsas-internacionais', 'intl-cambio-basico'],
  biblioteca: ['blockchain-registros', 'carteira-investimentos'],
};

/** O ponto turístico do edifício contado numa HQ da Lina e do Lume, com o desenho do monumento. */
export default function FotoPonto({ place, nome, tema, lm, cidade = '' }: { place: string; nome: string; tema: string; lm?: Landmark; cidade?: string }) {
  const clean = nome.replace(/^[①②③④⑤⑥]\s*/, '');
  const cityId = useGame((s) => s.city ?? '');
  const scenes = useMemo<HqScene[]>(() => {
    let art = '🏛️';
    try { const c = lm ? paintLandmark(lm) : null; if (c) art = c.toDataURL('image/jpeg', 0.82); } catch { /* sem desenho: fica o ícone */ }
    const topic = tema.replace(/^Aprender:\s*/, '');
    const talk = ARRIVALS[cityId]?.[place];
    const out: HqScene[] = [
      { who: 'lina', art, caption: `${clean}${cidade ? ` · ${cidade}` : ''}`, text: lm?.desc ? `Este é o ${clean}! ${lm.desc}` : `Este é o ${clean}, um dos lugares mais famosos de ${cidade || 'cidade'}!` },
    ];
    if (talk) talk.forEach((l, i) => out.push({ who: l.who, art: i === 0 ? art : '💡', text: l.text }));
    out.push({ who: 'lume', art: '🎓', caption: 'O que você aprende aqui', sfx: 'UAU!', text: `E neste prédio a gente aprende sobre ${topic}. Vamos lá?` });
    return out;
  }, [lm, clean, cidade, cityId, place, tema]);
  return (
    <HqVideo
      title={clean}
      scenes={scenes}
      library={LIB[place] ?? []}
      onFirstPlay={() => { if (!fotoPaid.has(clean)) { fotoPaid.add(clean); earn(20, 'Ponto turístico visitado'); } }}
      textSummary={<div className="small">{lm?.desc} <b>O que você aprende aqui:</b> {tema}</div>}
    />
  );
}
