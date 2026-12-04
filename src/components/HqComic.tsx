import { Fragment, useEffect, useState } from 'react';
import { LumeSVG } from './Characters';
import LinaImg from './LinaImg';
import type { HqScene } from './HqVideo';
import HqPhoneLink from './HqPhoneLink';

/** o gibi fica dividido em 3 páginas (ou 4, quando é grande), com botão para virar a folha */
const pagesFor = (n: number) => Math.min(n, n >= 12 ? 4 : 3);
const BGS = ['#fde68a', '#bae6fd', '#fbcfe8', '#bbf7d0', '#ddd6fe', '#fed7aa'];

/**
 * História em quadrinhos estática (sem vídeo e sem áudio): todos os quadrinhos ficam na página,
 * com a Lina e o Lume falando em balões, para ler no próprio ritmo. Usada na Biblioteca.
 */
export default function HqComic({ title, scenes, art }: { title: string; scenes: HqScene[]; /** desenho da aula: um quadrinho largo logo depois do primeiro, como no cartão antigo */ art?: React.ReactNode }) {
  const artAt = Math.min(1, scenes.length - 1);
  const PER_PAGE = Math.max(1, Math.ceil(scenes.length / Math.max(1, pagesFor(scenes.length))));
  const pages = Math.max(1, Math.ceil(scenes.length / PER_PAGE)); // nunca sobra página vazia
  const [pg, setPg] = useState(0);
  const [dir, setDir] = useState<'next' | 'prev'>('next');
  useEffect(() => setPg(0), [scenes]);
  const turn = (d: number) => { setDir(d > 0 ? 'next' : 'prev'); setPg((p) => Math.min(pages - 1, Math.max(0, p + d))); document.querySelector('.hq-static')?.scrollIntoView({ block: 'start', behavior: 'smooth' }); };
  const onPage = scenes.slice(pg * PER_PAGE, pg * PER_PAGE + PER_PAGE);
  // o quadrinho-link do celular fica AO LADO da fala: se ele cair numa posição ímpar, o primeiro quadrinho não ocupa a linha inteira
  const wideFirst = (!!art && pg === 0) || !onPage.some((s, j) => s.phoneLink && j % 2 === 1);
  const nav = pages > 1 && (
    <div className="hq-turn">
      <button className="btn sm light" disabled={pg === 0} onClick={() => turn(-1)}>◀ Folha anterior</button>
      <span className="hq-pgnum">Página {pg + 1} de {pages}</span>
      <button className="btn sm yellow" disabled={pg === pages - 1} onClick={() => turn(1)}>Virar a folha ▶</button>
    </div>
  );
  return (
    <div className="hq-video hq-static" role="region" aria-label={`História em quadrinhos: ${title}`}>
      <div className="hq-title"><span>📖 HQ da Lina e do Lume</span> <b>{title}</b></div>
      <div className={`hq-page hq-flip-${dir}`} key={pg}>
        {onPage.map((sc, j) => { const i = pg * PER_PAGE + j; return (<Fragment key={i}>
          {art && i === artAt && <div className="hq-panel hq-artpanel" style={{ ['--hq-bg' as string]: '#fff' }}><div className="hq-caption">🎨 Ilustração</div>{art}</div>}
          {sc.phoneLink ? <HqPhoneLink app={sc.phoneLink.app} appName={sc.phoneLink.appName} /> : <div className={`hq-panel ${j === 0 && wideFirst ? 'hq-p0' : ''} hq-${sc.who}`} style={{ ['--hq-bg' as string]: sc.bg ?? BGS[i % BGS.length] }}>
            {sc.art && <span className="hq-art" aria-hidden="true">{sc.art}</span>}
            {sc.caption && <div className="hq-caption">{sc.caption}</div>}
            {sc.sfx && <div className="hq-sfx" aria-hidden="true">{sc.sfx}</div>}
            <div className="hq-char" aria-hidden="true">
              {sc.who === 'lina' ? <LinaImg alt="" /> : <LumeSVG size={84} talking={false} mood={sc.sfx ? 'wow' : 'happy'} />}
            </div>
            <div className="hq-balloon"><b>{sc.who === 'lina' ? 'Lina' : 'Lume'}</b>{sc.text}</div>
          </div>}
        </Fragment>); })}
      </div>
      {nav}
    </div>
  );
}
