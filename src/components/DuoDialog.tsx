import { useEffect, useRef, useState, type ReactNode } from 'react';
import { LumeSVG } from './Characters';
import { speak, stopSpeaking } from './Common';
import { useGame } from '../store/game';
import { LEAN } from '../edition';
import type { DuoLine } from '../journey/dialogues';
import LinaImg from './LinaImg';

/**
 * Cena de conversa entre a Lina (esquerda) e o Lume (direita), em balões com o nome de cada um.
 * Toque no balão ou em "Próximo" para avançar; cada um fala com a sua voz.
 */
export default function DuoDialog({ lines, title, lock = false, doneLabel = 'Vamos lá!', onDone, extra, linaSrc = '/lina/lina2.png' }: { linaSrc?: string; lines: DuoLine[]; title?: string; lock?: boolean; doneLabel?: string; onDone: () => void; extra?: ReactNode }) {
  const [i, setI] = useState(0);
  const line = lines[Math.min(i, lines.length - 1)];
  const last = i >= lines.length - 1;
  const prev = i > 0 ? lines[i - 1] : null;
  const alive = useRef(true);
  useEffect(() => () => { alive.current = false; stopSpeaking(); }, []);
  useEffect(() => {
    if (useGame.getState().settings.lumeSpeaks === false) return;
    const t = setTimeout(() => speak(line.text, true, 'main', { character: line.who }), 250);
    return () => clearTimeout(t);
  }, [i, line.text, line.who]);
  const chatEnd = useRef<HTMLDivElement>(null);
  useEffect(() => { chatEnd.current?.scrollIntoView({ block: 'end', behavior: 'smooth' }); }, [i]);
  const next = () => { if (last) { stopSpeaking(); onDone(); } else setI(i + 1); };
  if (LEAN) {
    // conversa na lateral, em balõezinhos, sem tampar o jogo
    return (
      <aside className="duo-side" role="dialog" aria-label="Conversa entre a Lina e o Lume">
        <div className="duo-side-head">
          <span>{lock && '🔒 '}{title ?? 'Lina e Lume'}</span>
          <button className="duo-side-x" onClick={() => { stopSpeaking(); onDone(); }} aria-label="Fechar conversa">✕</button>
        </div>
        <div className="duo-chat" aria-live="polite">
          {lines.slice(0, i + 1).map((l, k) => (
            <div key={k} className={`duo-row ${l.who} ${k === i ? 'now' : ''}`}>
              {l.who === 'lina' ? <LinaImg className="duo-av" src={linaSrc} talking={k === i ? undefined : false} /> : <span className="duo-av"><LumeSVG size={44} talking={k === i} /></span>}
              <div className="duo-sb"><b>{l.who === 'lina' ? 'Lina' : 'Lume'}</b>{l.text}</div>
            </div>
          ))}
          <div ref={chatEnd} />
        </div>
        <div className="duo-actions">
          <span className="tiny" style={{ opacity: .8 }}>{i + 1}/{lines.length}</span>
          {extra}
          <button className="btn green sm" onClick={next} autoFocus>{last ? doneLabel : 'Próximo ▶'}</button>
        </div>
      </aside>
    );
  }
  return (
    <div className="duo-overlay" role="dialog" aria-label="Conversa entre a Lina e o Lume" onClick={next}>
      <div className="duo-card" onClick={(e) => e.stopPropagation()}>
        {title && <div className="duo-title">{lock && <span aria-hidden="true">🔒 </span>}{title}</div>}
        <button className="duo-skip" onClick={() => { stopSpeaking(); onDone(); }} aria-label="Fechar conversa">✕</button>
        <div className="duo-stage">
          <div className={`duo-lina ${line.who === 'lina' ? 'talking' : ''}`}><LinaImg src={linaSrc} /></div>
          <div className="duo-bubbles" onClick={next}>
            {prev && <div className={`duo-bubble prev ${prev.who}`}><b>{prev.who === 'lina' ? 'Lina' : 'Lume'}</b>{prev.text}</div>}
            <div key={i} className={`duo-bubble now ${line.who}`}><b>{line.who === 'lina' ? 'Lina' : 'Lume'}</b>{line.text}</div>
          </div>
          <div className={`duo-lume ${line.who === 'lume' ? 'talking' : ''}`}><LumeSVG size={130} talking={line.who === 'lume'} /></div>
        </div>
        <div className="duo-actions">
          <span className="tiny" style={{ opacity: .8 }}>{i + 1}/{lines.length}</span>
          {extra}
          <button className="btn green big" onClick={next} autoFocus>{last ? doneLabel : 'Próximo ▶'}</button>
        </div>
      </div>
    </div>
  );
}
