import { earn } from './earn';
import { useEffect, useMemo, useState } from 'react';
import { bigPhoto, lookupCached } from '../data/wikiPhoto';
import HqVideo, { type HqScene } from '../components/HqVideo';
import { paintLandmark } from '../interiors/landmarkArt';
import type { Landmark } from '../data/landmarks';
import { translate } from '../i18n';
import { useGame } from '../store/game';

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
  const lng = useGame((st) => st.settings.lang) ?? 'pt';
  const T = (pt: string, en: string, es: string) => (lng === 'en' ? en : lng === 'es' ? es : pt);
  const clean = translate(nome.replace(/^[①②③④⑤⑥]\s*/, ''));
  const city = translate(cidade);
  // foto real do ponto turístico (Wikipédia), mostrada dentro da HQ; sem internet, fica o desenho
  const [photo, setPhoto] = useState<{ img?: string; text?: string } | null>(null);
  useEffect(() => {
    let alive = true;
    if (lm) Promise.race([lookupCached(lm.name, cidade), new Promise<{}>((r) => setTimeout(() => r({}), 5000))]).then((i) => { if (alive) setPhoto(i ?? {}); }).catch(() => alive && setPhoto({}));
    else setPhoto({});
    return () => { alive = false; };
  }, [lm, cidade]);
  const scenes = useMemo<HqScene[]>(() => {
    let drawn = '🏛️';
    try { const c = lm ? paintLandmark(lm) : null; if (c) drawn = c.toDataURL('image/jpeg', 0.82); } catch { /* sem desenho: fica o ícone */ }
    const real = photo?.img ? bigPhoto(photo.img, 960) : undefined;
    const topic = translate(tema).replace(/^(Aprender|Learn|Aprender):\s*/, '');
    // a conversa da porta (lá fora) não se repete aqui dentro: aqui é a foto real, a história e o tema do prédio
    // resumo: só a primeira frase da curiosidade, curta
    const first = lng !== 'pt' ? '' : (photo?.text ?? '').split(/(?<=[.!?])\s+/).find((x) => x.length > 30) ?? '';
    const fact = first.length > 150 ? `${first.slice(0, first.lastIndexOf(' ', 147))}…` : first;
    const out: HqScene[] = [
      { who: 'lina', art: real ?? drawn, caption: `📷 ${clean}${city ? ` · ${city}` : ''}`, text: real ? T(`Olha a foto do ${clean}! É assim que ele é na vida real.`, `Look at the photo of ${clean}! This is what it looks like in real life.`, `¡Mira la foto de ${clean}! Así es en la vida real.`) : T(`Este é o ${clean}, um dos lugares mais famosos de ${cidade || 'cidade'}!`, `This is ${clean}, one of the most famous places in ${city || 'the city'}!`, `¡Este es ${clean}, uno de los lugares más famosos de ${city || 'la ciudad'}!`) },
    ];
    if (lm?.desc) out.push({ who: 'lume', art: real ?? drawn, caption: T('Sobre o lugar', 'About the place', 'Sobre el lugar'), text: translate(lm.desc) });
    if (fact) out.push({ who: 'lina', art: drawn, caption: T('Curiosidade', 'Fun fact', 'Curiosidad'), sfx: 'UAU!', text: fact });
    out.push({ who: 'lume', art: '🎓', caption: T('O que você aprende aqui', 'What you learn here', 'Lo que aprendes aquí'), text: T(`E neste prédio a gente aprende sobre ${topic}. Vamos lá?`, `And in this building we learn about ${topic}. Let's go?`, `Y en este edificio aprendemos sobre ${topic}. ¿Vamos?`) });
    return out;
  }, [lm, clean, cidade, city, tema, photo, lng]);
  if (lm && photo === null) return <div className="small">📷 {T(`Carregando a foto do ${clean}…`, `Loading the photo of ${clean}…`, `Cargando la foto de ${clean}…`)}</div>;
  return (
    <HqVideo
      title={clean}
      scenes={scenes}
      library={LIB[place] ?? []}
      phone={place}
      onFirstPlay={() => { if (!fotoPaid.has(clean)) { fotoPaid.add(clean); earn(20, 'Ponto turístico visitado'); } }}
      textSummary={<div className="small">{lm?.desc ? translate(lm.desc) : ''} <b>{T('O que você aprende aqui:', 'What you learn here:', 'Lo que aprendes aquí:')}</b> {translate(tema)}</div>}
    />
  );
}
