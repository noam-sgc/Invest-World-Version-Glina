import { useEffect, useRef } from 'react';
import { speakHint } from '../components/Common';
import { localSymbol } from '../utils';

export interface PhaseProps { onFinish: (stars: number, score: number, summary: string) => void; onExit: () => void }

export const fmt = (v: number, d = 0) => `${localSymbol()} ${v.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d })}`;
export const brl = (v: number, d = 2) => v.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });

/** O Lume fala (e mostra) a fala atual. */
export function LumeSays({ text }: { text: string }) {
  useEffect(() => { const t = setTimeout(() => speakHint(text), 250); return () => clearTimeout(t); }, [text]);
  return (
    <div className="escape-lume" role="status" aria-live="polite">
      <span className="escape-lume-ico" aria-hidden="true">🌍</span>
      <p>{text}</p>
    </div>
  );
}

export function Stars({ n, max = 3 }: { n: number; max?: number }) {
  return <span aria-label={`${n} de ${max} estrelas`}>{Array.from({ length: max }, (_, i) => (i < n ? '⭐' : '☆')).join('')}</span>;
}

/** Teclas de direção + botões na tela (celular). */
export function useArrowKeys(onDir: (dx: number, dy: number) => void, active = true) {
  useEffect(() => {
    if (!active) return;
    const h = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      const m: Record<string, [number, number]> = { arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1], arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0] };
      if (m[k]) { e.preventDefault(); onDir(...m[k]); }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [onDir, active]);
}

export function Dpad({ onDir }: { onDir: (dx: number, dy: number) => void }) {
  const B = ({ d, l, c }: { d: [number, number]; l: string; c: string }) => (
    <button className={`dpad-btn ${c}`} aria-label={l} onPointerDown={(e) => { e.preventDefault(); onDir(...d); }}>{l === 'Cima' ? '▲' : l === 'Baixo' ? '▼' : l === 'Esquerda' ? '◀' : '▶'}</button>
  );
  return (
    <div className="dpad" role="group" aria-label="Direções">
      <B d={[0, -1]} l="Cima" c="u" /><B d={[-1, 0]} l="Esquerda" c="l" /><B d={[1, 0]} l="Direita" c="r" /><B d={[0, 1]} l="Baixo" c="d" />
    </div>
  );
}

/** Shift (correr) e J (pular) para os jogos em grade; os botões de tela usam o mesmo estado. */
export function useRunJump(onJump: () => void) {
  const run = useRef(false);
  const cb = useRef(onJump);
  cb.current = onJump;
  useEffect(() => {
    const kd = (e: KeyboardEvent) => {
      if (e.key === 'Shift') run.current = true;
      if (e.key.toLowerCase() === 'j' && !e.repeat) cb.current();
    };
    const ku = (e: KeyboardEvent) => { if (e.key === 'Shift') run.current = false; };
    const bl = () => { run.current = false; };
    window.addEventListener('keydown', kd);
    window.addEventListener('keyup', ku);
    window.addEventListener('blur', bl);
    return () => { window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); window.removeEventListener('blur', bl); };
  }, []);
  return run;
}

/** Botões de tela: Correr (liga/desliga) e Pular. */
export function RunJumpButtons({ run, onJump, runOn, setRunOn }: { run: React.MutableRefObject<boolean>; onJump: () => void; runOn: boolean; setRunOn: (b: boolean) => void }) {
  void run;
  return (
    <div className="row" style={{ gap: 6 }}>
      <button className={`btn xs ${runOn ? 'yellow' : 'ghost'}`} aria-pressed={runOn} onClick={() => setRunOn(!runOn)}>🏃 Correr <kbd>Shift</kbd></button>
      <button className="btn xs ghost" onPointerDown={(e) => { e.preventDefault(); onJump(); }}>⤴️ Pular <kbd>J</kbd></button>
    </div>
  );
}
