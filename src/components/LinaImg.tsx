import { useSpeech } from './Common';

/** Onde fica a boca em cada imagem da Lina (em % da imagem) e a cor da pele ao redor. */
const MOUTH: Record<string, { x: number; y: number; w: number; rot: number; skin: string }> = {
  '/lina/lina2.png': { x: 54.8, y: 32.8, w: 11.5, rot: -5, skin: 'rgb(237,194,170)' },
  '/lina/poster.png': { x: 52.8, y: 33.9, w: 12.5, rot: -8, skin: 'rgb(235,186,153)' },
};

/**
 * A Lina animada: balança de leve o tempo todo e, enquanto a voz dela toca,
 * abre e fecha a boca (sincronizado com a fala).
 */
export default function LinaImg({ src = '/lina/lina2.png', alt = 'Lina', className = '', talking }: { src?: string; alt?: string; className?: string; talking?: boolean }) {
  const speaking = useSpeech((s) => s.speaking && !s.paused && s.who === 'lina');
  const on = talking ?? speaking;
  const m = MOUTH[src];
  return (
    <span className={`lina-face ${on ? 'talking' : ''} ${className}`}>
      <img src={src} alt={alt} draggable={false} />
      {m && (
        <span className="lina-mouth" aria-hidden="true" style={{ left: `${m.x}%`, top: `${m.y}%`, width: `${m.w}%`, ['--rot' as string]: `${m.rot}deg`, ['--skin' as string]: m.skin }}>
          <i />
        </span>
      )}
    </span>
  );
}
