import type { AvatarConfig } from '../types';
import { useEffect, useId, useState } from 'react';
import { BASES, useCharacterImage } from '../art/characters';

/** Avatar do jogador desenhado em SVG (retrato ou corpo inteiro). */
export function AvatarSVG({ a, size = 200, full = true, wave = false }: { a: AvatarConfig; size?: number; full?: boolean; wave?: boolean }) {
  const vb = full ? '0 0 200 330' : '30 0 140 140';
  const h = full ? size * 1.65 : size;
  return (
    <svg width={size} height={h} viewBox={vb} aria-label="Avatar">
      {full && (
        <g>
          {/* pernas */}
          <rect x="72" y="200" width="24" height="95" rx="10" fill={a.pants} />
          <rect x="104" y="200" width="24" height="95" rx="10" fill={a.pants} />
          {/* sapatos */}
          <ellipse cx="82" cy="300" rx="19" ry="10" fill={a.shoes} stroke="#0f172a" strokeOpacity="0.25" strokeWidth="2" />
          <ellipse cx="118" cy="300" rx="19" ry="10" fill={a.shoes} stroke="#0f172a" strokeOpacity="0.25" strokeWidth="2" />
          {/* braços */}
          <rect x="40" y="128" width="22" height="78" rx="11" fill={a.shirt} stroke="#0f172a" strokeOpacity="0.12" strokeWidth="2" />
          <g transform={wave ? 'rotate(-140 149 134)' : undefined}>
            <rect x="138" y="128" width="22" height="78" rx="11" fill={a.shirt} stroke="#0f172a" strokeOpacity="0.12" strokeWidth="2" />
            <circle cx="149" cy="210" r="11" fill={a.skin} />
          </g>
          <circle cx="51" cy="210" r="11" fill={a.skin} />
          {/* tronco */}
          <path d="M60 128 Q100 112 140 128 L136 215 Q100 222 64 215 Z" fill={a.shirt} stroke="#0f172a" strokeOpacity="0.12" strokeWidth="2" />
          <path d="M88 122 L100 140 L112 122" fill="none" stroke="#0f172a" strokeOpacity="0.2" strokeWidth="3" />
          <rect x="64" y="200" width="72" height="12" rx="4" fill="#0f172a" opacity="0.25" />
          {/* pescoço */}
          <rect x="90" y="104" width="20" height="20" rx="6" fill={a.skin} />
        </g>
      )}
      <Head a={a} />
    </svg>
  );
}

function Head({ a }: { a: AvatarConfig }) {
  const hair = a.hairColor;
  return (
    <g>
      {/* cabelo de trás */}
      {a.hairStyle === 'longo' && <path d="M50 60 Q48 130 70 130 L130 130 Q152 130 150 60 Z" fill={hair} />}
      {a.hairStyle === 'trancas' && (
        <g fill={hair}>
          <path d="M52 60 Q50 110 60 150 Q66 160 72 150 Q70 110 72 70 Z" />
          <path d="M148 60 Q150 110 140 150 Q134 160 128 150 Q130 110 128 70 Z" />
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <circle cx="62" cy={100 + i * 14} r="6" />
              <circle cx="138" cy={100 + i * 14} r="6" />
            </g>
          ))}
        </g>
      )}
      {a.hairStyle === 'cacheado' && (
        <g fill={hair}>
          {Array.from({ length: 16 }).map((_, i) => {
            const ang = (Math.PI * (i / 15)) * 1.25 - Math.PI * 1.12;
            return <circle key={i} cx={100 + Math.cos(ang) * 50} cy={62 + Math.sin(ang) * 46} r="17" />;
          })}
          <circle cx="56" cy="80" r="15" />
          <circle cx="144" cy="80" r="15" />
        </g>
      )}
      {/* orelhas e rosto */}
      <circle cx="56" cy="68" r="9" fill={a.skin} />
      <circle cx="144" cy="68" r="9" fill={a.skin} />
      <ellipse cx="100" cy="64" rx="44" ry="48" fill={a.skin} />
      {/* cabelo da frente */}
      {a.hairStyle === 'curto' && <path d="M56 58 Q58 14 100 14 Q142 14 144 58 Q128 36 100 38 Q72 36 56 58 Z" fill={hair} />}
      {a.hairStyle === 'raspado' && <path d="M58 52 Q62 18 100 18 Q138 18 142 52 Q120 34 100 34 Q80 34 58 52 Z" fill={hair} opacity="0.8" />}
      {a.hairStyle === 'cacheado' && (
        <g fill={hair}>
          {[62, 78, 94, 110, 126, 140].map((x, i) => (
            <circle key={x} cx={x} cy={i % 2 ? 30 : 36} r="14" />
          ))}
        </g>
      )}
      {(a.hairStyle === 'longo' || a.hairStyle === 'trancas') && <path d="M54 62 Q52 16 100 14 Q148 16 146 62 Q134 34 104 34 Q90 46 54 62 Z" fill={hair} />}
      {a.hairStyle === 'coque' && (
        <g fill={hair}>
          <circle cx="100" cy="10" r="18" />
          <path d="M56 56 Q58 18 100 18 Q142 18 144 56 Q126 36 100 36 Q74 36 56 56 Z" />
        </g>
      )}
      {/* rosto */}
      <ellipse cx="82" cy="70" rx="6" ry="7.5" fill="#1f2937" />
      <ellipse cx="118" cy="70" rx="6" ry="7.5" fill="#1f2937" />
      <circle cx="84" cy="67" r="2" fill="#fff" />
      <circle cx="120" cy="67" r="2" fill="#fff" />
      <path d="M74 56 Q82 52 90 56" stroke={a.hairColor} strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <path d="M110 56 Q118 52 126 56" stroke={a.hairColor} strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <ellipse cx="72" cy="86" rx="7" ry="4" fill="#f87171" opacity="0.3" />
      <ellipse cx="128" cy="86" rx="7" ry="4" fill="#f87171" opacity="0.3" />
      <path d="M84 90 Q100 106 116 90 Q100 98 84 90 Z" fill="#7f1d1d" />
      <path d="M88 91 Q100 96 112 91" stroke="#fff" strokeWidth="3" fill="none" />
      {/* acessórios */}
      {a.accessory === 'oculos' && (
        <g fill="none" stroke="#111827" strokeWidth="3.5">
          <rect x="68" y="60" width="26" height="20" rx="7" />
          <rect x="106" y="60" width="26" height="20" rx="7" />
          <path d="M94 68 L106 68" />
        </g>
      )}
      {a.accessory === 'bone' && (
        <g>
          <path d="M54 50 Q56 12 100 12 Q144 12 146 50 Z" fill="#dc2626" />
          <path d="M100 46 Q150 44 170 54 Q140 58 100 52 Z" fill="#b91c1c" />
          <circle cx="100" cy="14" r="5" fill="#b91c1c" />
        </g>
      )}
      {a.accessory === 'fone' && (
        <g>
          <path d="M52 66 Q52 8 100 8 Q148 8 148 66" fill="none" stroke="#1f2937" strokeWidth="7" />
          <rect x="42" y="56" width="16" height="26" rx="7" fill="#7c3aed" />
          <rect x="142" y="56" width="16" height="26" rx="7" fill="#7c3aed" />
        </g>
      )}
      {a.accessory === 'coroa' && (
        <path d="M70 26 L76 0 L88 18 L100 -4 L112 18 L124 0 L130 26 Z" fill="#facc15" stroke="#b45309" strokeWidth="2" />
      )}
      {a.accessory === 'laco' && (
        <g fill="#ec4899">
          <path d="M120 20 L140 8 L140 32 Z" />
          <path d="M120 20 L100 8 L100 32 Z" transform="translate(40 0) scale(-1 1) translate(-240 0)" />
          <circle cx="120" cy="20" r="6" fill="#be185d" />
        </g>
      )}
    </g>
  );
}

/** Mascote Lume: um globinho simpático com antena de lâmpada. */
export function LumeSVG({ size = 120, talking = false, mood = 'happy' }: { size?: number; talking?: boolean; mood?: 'happy' | 'wow' | 'think' }) {
  // ids únicos por Lume: com ids repetidos, um Lume escondido (display:none) "roubava" o gradiente e o outro ficava transparente
  const uid = useId().replace(/:/g, '');
  return (
    <svg width={size} height={size} viewBox="0 0 120 130" aria-label="Lume">
      <defs>
        <radialGradient id={`lumeOcean${uid}`} cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#93c5fd" />
          <stop offset="60%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#1d4ed8" />
        </radialGradient>
        <radialGradient id={`lumeBulb${uid}`} cx="40%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#fffbeb" />
          <stop offset="100%" stopColor="#fbbf24" />
        </radialGradient>
      </defs>
      <line x1="60" y1="26" x2="60" y2="12" stroke="#1e3a8a" strokeWidth="4" strokeLinecap="round" />
      <circle cx="60" cy="10" r="9" fill={`url(#lumeBulb${uid})`} stroke="#b45309" strokeWidth="1.5" />
      <g stroke="#fde047" strokeWidth="2.5" strokeLinecap="round">
        <line x1="44" y1="6" x2="40" y2="2" />
        <line x1="76" y1="6" x2="80" y2="2" />
        <line x1="60" y1="-4" x2="60" y2="-1" />
      </g>
      {/* braços e pés */}
      <ellipse cx="14" cy="80" rx="9" ry="14" fill="#2563eb" transform="rotate(25 14 80)" />
      <ellipse cx="106" cy="76" rx="9" ry="14" fill="#2563eb" transform="rotate(-35 106 76)" />
      <ellipse cx="44" cy="122" rx="12" ry="6" fill="#1d4ed8" />
      <ellipse cx="76" cy="122" rx="12" ry="6" fill="#1d4ed8" />
      <circle cx="60" cy="72" r="48" fill={`url(#lumeOcean${uid})`} stroke="#1e3a8a" strokeWidth="3" />
      {/* continentes */}
      <path d="M26 52 Q36 40 50 46 Q56 56 46 62 Q38 70 30 64 Q22 60 26 52 Z" fill="#4ade80" />
      <path d="M72 34 Q88 32 96 44 Q94 54 84 52 Q76 48 72 34 Z" fill="#4ade80" />
      <path d="M82 92 Q96 88 98 100 Q90 112 80 106 Q76 98 82 92 Z" fill="#4ade80" />
      <path d="M22 88 Q28 84 32 92 Q28 98 22 94 Z" fill="#4ade80" />
      {/* rosto */}
      <ellipse cx="46" cy="72" rx="10" ry={mood === 'wow' ? 13 : 12} fill="#fff" />
      <ellipse cx="74" cy="72" rx="10" ry={mood === 'wow' ? 13 : 12} fill="#fff" />
      <circle cx={mood === 'think' ? 44 : 48} cy={mood === 'think' ? 68 : 74} r="5.5" fill="#0f172a" />
      <circle cx={mood === 'think' ? 72 : 76} cy={mood === 'think' ? 68 : 74} r="5.5" fill="#0f172a" />
      <circle cx="50" cy="71" r="2" fill="#fff" />
      <circle cx="78" cy="71" r="2" fill="#fff" />
      <ellipse cx="36" cy="88" rx="6" ry="3.5" fill="#f472b6" opacity="0.55" />
      <ellipse cx="84" cy="88" rx="6" ry="3.5" fill="#f472b6" opacity="0.55" />
      {talking || mood === 'wow' ? (
        <ellipse cx="60" cy="93" rx="8" ry={talking ? 6 : 7} fill="#7f1d1d">
          {talking && <animate attributeName="ry" values="2;7;3;6;2" dur="0.6s" repeatCount="indefinite" />}
        </ellipse>
      ) : (
        <path d="M48 90 Q60 102 72 90" stroke="#0f172a" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      )}
    </svg>
  );
}

export function GuideBubble({ text, compact = false }: { guide?: 'Lume'; text: string; compact?: boolean }) {
  return (
    <div className="guide">
      <div style={{ flexShrink: 0, textAlign: 'center' }}>
        <LumeSVG size={compact ? 70 : 96} talking />
        <div className="chip" style={{ marginTop: 2, background: '#1e40af' }}>Lume</div>
      </div>
      <div className="speech left" style={{ marginBottom: compact ? 20 : 40 }}>{text}</div>
    </div>
  );
}

/** Retrato redondo: usa a ilustração do personagem (com as cores escolhidas) ou o avatar desenhado. */
export function Portrait({ a, size = 46 }: { a: AvatarConfig; size?: number }) {
  const url = useCharacterImage(a);
  // foto (só o retrato): a imagem já é o rosto, sem zoom
  if (a.photo && a.photo.kind !== 'corpo' && url)
    return <img src={url} alt="" width={size} height={size} style={{ width: size, height: size, objectFit: 'contain', objectPosition: '50% 100%', display: 'block' }} />;
  if ((a.preset || a.look || a.photo) && url)
    return (
      <img
        src={url}
        alt=""
        width={size}
        height={size}
        style={{ width: size, height: size, objectFit: 'cover', objectPosition: '50% 0%', transform: 'scale(1.9)', transformOrigin: '50% 22%', display: 'block' }}
      />
    );
  return <AvatarSVG a={a} size={size} full={false} />;
}

/** Corpo inteiro: ilustração do personagem ou avatar desenhado. */
/** Personagem com caminhada em vídeo: anima a folha de quadros (prévia do editor). */
function WalkSprite({ walk, height }: { walk: NonNullable<(typeof BASES)[keyof typeof BASES]['walk']>; height: number }) {
  const [f, setF] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setF((x) => (x + 1) % (walk.cols * walk.rows)), 1000 / (walk.fps * 1.6));
    return () => clearInterval(id);
  }, [walk]);
  const w = Math.round(height * walk.aspect);
  return (
    <div
      role="img"
      aria-label="Seu personagem caminhando"
      style={{ height, width: w, backgroundImage: `url(${walk.url})`, backgroundSize: `${walk.cols * 100}% ${walk.rows * 100}%`, backgroundPosition: `${((f % walk.cols) / (walk.cols - 1)) * 100}% ${(Math.floor(f / walk.cols) / (walk.rows - 1)) * 100}%`, position: 'relative', zIndex: 1, filter: 'drop-shadow(0 10px 16px rgba(0,0,0,0.35))' }}
    />
  );
}

const plainColors = (a: AvatarConfig) => [a.skin, a.hairColor, a.shirt, a.pants, a.shoes, a.glassesColor ?? ''].every((c) => !/^#[0-9a-f]{6}$/i.test(c || ''));

export function CharacterArt({ a, height = 300, className }: { a: AvatarConfig; height?: number; className?: string }) {
  const url = useCharacterImage(a);
  const walk = !a.photo && !a.look && a.preset ? BASES[a.preset]?.walk : undefined;
  if (walk && plainColors(a)) return <WalkSprite walk={walk} height={height} />;
  if ((a.preset || a.look) && url)
    return <img src={url} alt="Seu personagem" className={className} style={{ height, width: 'auto', display: 'block', filter: 'drop-shadow(0 10px 16px rgba(0,0,0,0.35))' }} />;
  return <AvatarSVG a={a} size={height / 1.65} />;
}
