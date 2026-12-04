import { LumeSVG } from './Characters';
import LinaImg from './LinaImg';
import type { HqScene } from './HqVideo';

const BGS = ['#fde68a', '#bae6fd', '#fbcfe8', '#bbf7d0', '#ddd6fe', '#fed7aa'];

/**
 * História em quadrinhos estática (sem vídeo e sem áudio): todos os quadrinhos ficam na página,
 * com a Lina e o Lume falando em balões, para ler no próprio ritmo. Usada na Biblioteca.
 */
export default function HqComic({ title, scenes }: { title: string; scenes: HqScene[] }) {
  return (
    <div className="hq-video hq-static" role="region" aria-label={`História em quadrinhos: ${title}`}>
      <div className="hq-title"><span>📖 HQ da Lina e do Lume</span> <b>{title}</b></div>
      <div className="hq-page">
        {scenes.map((sc, i) => (
          <div key={i} className={`hq-panel ${i === 0 ? 'hq-p0' : ''} hq-${sc.who}`} style={{ ['--hq-bg' as string]: sc.bg ?? BGS[i % BGS.length] }}>
            {sc.art && <span className="hq-art" aria-hidden="true">{sc.art}</span>}
            {sc.caption && <div className="hq-caption">{sc.caption}</div>}
            {sc.sfx && <div className="hq-sfx" aria-hidden="true">{sc.sfx}</div>}
            <div className="hq-char" aria-hidden="true">
              {sc.who === 'lina' ? <LinaImg alt="" /> : <LumeSVG size={84} talking={false} mood={sc.sfx ? 'wow' : 'happy'} />}
            </div>
            <div className="hq-balloon"><b>{sc.who === 'lina' ? 'Lina' : 'Lume'}</b>{sc.text}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
