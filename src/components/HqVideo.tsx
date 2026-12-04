import { useEffect, useRef, useState } from 'react';
import { LumeSVG } from './Characters';
import LinaVideo from './LinaVideo';
import { speak, stopSpeaking, whenSpeechDone } from './Common';
import { useGame } from '../store/game';
import { useUI } from '../store/ui';
import { TOPIC_MAP } from '../data/library';
import { PHONE_PRACTICE } from '../data/phonePractice';
import PhonePracticeCard from './PhonePracticeCard';
import HqPhoneLink from './HqPhoneLink';
import type { AppId } from '../types';

/** Um quadrinho do vídeo em HQ: quem fala, o que diz e a arte do fundo. */
export interface HqScene {
  who: 'lina' | 'lume';
  text: string;
  /** emoji grande ou endereço de imagem (desenho) no fundo do quadrinho */
  art?: string;
  /** caixa amarela de narração (recordatório) no canto do quadrinho */
  caption?: string;
  /** onomatopeia ("UAU!", "ZUUM!") */
  sfx?: string;
  /** cor do fundo do quadrinho */
  bg?: string;
  /** quadrinho-link: um celular com o botão que abre este app */
  phoneLink?: { app: AppId | null; appName: string };
}

const PER_PAGE = 3;
const BGS = ['#fde68a', '#bae6fd', '#fbcfe8', '#bbf7d0', '#ddd6fe', '#fed7aa'];
const isImg = (a?: string) => !!a && (a.startsWith('data:') || a.startsWith('/') || a.startsWith('http'));

/**
 * Vídeo em HQ (quadrinhos animados) da Lina e do Lume: os quadrinhos aparecem um a um, cada um com
 * balão de fala, e a voz de quem fala narra o texto. Dá para pausar, voltar, avançar e rever.
 */
export default function HqVideo({ title, scenes: base, onFirstPlay, textSummary, library = [], phone }: { title: string; scenes: HqScene[]; onFirstPlay?: () => void; textSummary?: React.ReactNode; /** assuntos da Biblioteca indicados no fim da HQ */ library?: string[]; /** atividade prática no celular indicada antes da Biblioteca */ phone?: string }) {
  const lib = library.filter((t) => TOPIC_MAP[t]);
  // no fim de toda HQ, o Lume indica a Biblioteca para aprender mais
  const pp = phone ? PHONE_PRACTICE[phone] : undefined;
  // antes da Biblioteca: a Lina leva para a prática no celular, com o passo a passo
  const withPhone: HqScene[] = pp ? [...base, { who: 'lina', art: '📱', caption: 'Se quiser: prática no celular', sfx: 'BIP!', text: `Se você quiser, dá para praticar no celular! É só abrir ${pp.appName.replace(/^\S+\s/, 'o app ')}. O passo a passo está aqui embaixo.` }, { who: 'lina', text: `Toque no celular aqui ao lado para abrir ${pp.appName.replace(/^\S+\s/, 'o app ')}.`, phoneLink: { app: pp.app, appName: pp.appName } }] : base;
  const scenes: HqScene[] = lib.length ? [...withPhone, { who: 'lume', art: '📚', caption: 'Se quiser: Biblioteca', text: 'E se quiser saber mais, na Biblioteca dá para ler tudo com calma, com exemplos e quiz. Os botões estão aqui embaixo.' }] : withPhone;
  const phoneAt = pp ? base.length : -1;
  const voice = useGame((g) => g.settings.lumeSpeaks !== false);
  const [k, setK] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [done, setDone] = useState(false);
  const started = useRef(false);
  const page = Math.floor(k / PER_PAGE);
  const onPage = scenes.slice(page * PER_PAGE, page * PER_PAGE + PER_PAGE);

  useEffect(() => {
    if (!started.current) { started.current = true; onFirstPlay?.(); }
    return () => stopSpeaking();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // narra o quadrinho atual e passa para o próximo quando a fala termina
  useEffect(() => {
    if (!playing || done) return;
    const sc = scenes[k];
    if (!sc) return;
    let cancel = () => {};
    const next = () => { if (k + 1 < scenes.length) setK(k + 1); else { setDone(true); setPlaying(false); } };
    if (voice) {
      speak(sc.text, true, 'main', { character: sc.who });
      const t = setTimeout(() => { cancel = whenSpeechDone(() => setTimeout(next, 700), 40000); }, 500);
      return () => { clearTimeout(t); cancel(); };
    }
    const t = setTimeout(next, Math.max(3200, sc.text.length * 65));
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [k, playing, done, voice]);

  const go = (i: number) => { stopSpeaking(); setDone(false); setK(Math.max(0, Math.min(scenes.length - 1, i))); };
  const toggle = () => {
    if (done) { go(0); setPlaying(true); return; }
    if (playing) stopSpeaking();
    setPlaying(!playing);
  };

  return (
    <div className="hq-video" role="region" aria-label={`Vídeo em quadrinhos: ${title}`}>
      <div className="hq-title"><span>🎬 HQ da Lina e do Lume</span> <b>{title}</b></div>
      <div className="hq-page" key={page}>
        {onPage.map((sc, i) => {
          const idx = page * PER_PAGE + i;
          if (idx > k) return <div key={idx} className={`hq-panel hq-p${i} hq-wait`} aria-hidden="true" />;
          const cur = idx === k;
          if (sc.phoneLink) return <HqPhoneLink key={idx} app={sc.phoneLink.app} appName={sc.phoneLink.appName} />;
          return (
            <div key={idx} className={`hq-panel hq-p${i} ${cur ? 'hq-cur' : ''} hq-${sc.who}`} style={{ ['--hq-bg' as string]: sc.bg ?? BGS[idx % BGS.length] }} onClick={() => go(idx)}>
              {sc.art && (isImg(sc.art) ? <img className="hq-art-img" src={sc.art} alt="" /> : <span className="hq-art" aria-hidden="true">{sc.art}</span>)}
              {sc.caption && <div className="hq-caption">{sc.caption}</div>}
              {sc.sfx && <div className="hq-sfx" aria-hidden="true">{sc.sfx}</div>}
              <div className="hq-char">
                {sc.who === 'lina' ? <LinaVideo clip="busto" talking={cur && playing} /> : <LumeSVG size={92} talking={cur && playing} mood={sc.sfx ? 'wow' : 'happy'} />}
              </div>
              <div className="hq-balloon"><b>{sc.who === 'lina' ? 'Lina' : 'Lume'}</b>{sc.text}</div>
            </div>
          );
        })}
      </div>
      <div className="hq-controls">
        <button className="btn xs light" onClick={() => go(k - 1)} disabled={k === 0} aria-label="Quadrinho anterior">⏮</button>
        <button className="btn xs yellow" onClick={toggle} aria-label={done ? 'Ver de novo' : playing ? 'Pausar' : 'Continuar'}>{done ? '↺ Ver de novo' : playing ? '⏸ Pausar' : '▶ Continuar'}</button>
        <button className="btn xs light" onClick={() => go(k + 1)} disabled={k >= scenes.length - 1} aria-label="Próximo quadrinho">⏭</button>
        <div className="hq-bar" aria-hidden="true"><i style={{ width: `${((k + (done ? 1 : 0.5)) / scenes.length) * 100}%` }} /></div>
        <span className="tiny muted">{k + 1}/{scenes.length}</span>
      </div>
      {pp && phoneAt >= 0 && (done || k >= phoneAt) && <PhonePracticeCard id={phone!} compact />}
      {lib.length > 0 && (done || k === scenes.length - 1) && (
        <div className="hq-library hq-library-on">
          <b>📚 Se quiser saber mais, continue na Biblioteca:</b>
          <div className="row wrap" style={{ gap: 6 }}>
            {lib.map((t) => (
              <button key={t} className="btn xs yellow" onClick={() => { stopSpeaking(); useUI.getState().openLibrary(t); }}>
                {TOPIC_MAP[t].icon} {TOPIC_MAP[t].title}
              </button>
            ))}
          </div>
        </div>
      )}
      {textSummary && (
        <details className="hq-text">
          <summary>Ver em texto</summary>
          {textSummary}
        </details>
      )}
    </div>
  );
}
