/** Arte da tela inicial: cidade futurista e logotipo com globo e órbita (inspirados nas referências). */

export function FuturisticCity() {
  const towers: [number, number, number, number][] = [
    // x, largura, altura, variação de cor
    [10, 70, 300, 0], [90, 50, 220, 1], [150, 90, 380, 2], [250, 60, 260, 0], [320, 80, 430, 1], [410, 55, 300, 2],
    [760, 60, 320, 1], [830, 95, 460, 0], [935, 55, 280, 2], [1000, 85, 390, 1], [1095, 60, 250, 0], [1160, 90, 340, 2], [1260, 70, 280, 1], [1340, 90, 410, 0],
  ];
  const grads = ['tA', 'tB', 'tC'];
  return (
    <svg className="title-skyline" viewBox="0 0 1440 620" preserveAspectRatio="xMidYMax slice" aria-hidden>
      <defs>
        <linearGradient id="tA" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e0f2fe" />
          <stop offset="45%" stopColor="#60a5fa" />
          <stop offset="100%" stopColor="#1e3a8a" />
        </linearGradient>
        <linearGradient id="tB" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#c7d2fe" />
          <stop offset="50%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#172554" />
        </linearGradient>
        <linearGradient id="tC" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ccfbf1" />
          <stop offset="50%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#1e40af" />
        </linearGradient>
        <radialGradient id="domeG" cx="40%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#f0f9ff" stopOpacity="0.95" />
          <stop offset="60%" stopColor="#7dd3fc" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#2563eb" stopOpacity="0.8" />
        </radialGradient>
        <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7dd3fc" />
          <stop offset="100%" stopColor="#1d4ed8" />
        </linearGradient>
        <linearGradient id="haze" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#bfdbfe" stopOpacity="0" />
          <stop offset="100%" stopColor="#1e3a8a" stopOpacity="0.55" />
        </linearGradient>
      </defs>
      {/* torres ao fundo, mais claras */}
      {towers.map(([x, w, h], i) => (
        <rect key={`b${i}`} x={x + 30} y={540 - h * 0.75} width={w * 0.8} height={h * 0.75} fill="#93c5fd" opacity={0.45} rx={6} />
      ))}
      {/* torres principais */}
      {towers.map(([x, w, h, g], i) => (
        <g key={i}>
          <rect x={x} y={560 - h} width={w} height={h} fill={`url(#${grads[g]})`} rx={8} />
          {/* reflexo de vidro */}
          <rect x={x + w * 0.12} y={560 - h + 10} width={w * 0.18} height={h - 20} fill="#fff" opacity={0.22} rx={4} />
          {Array.from({ length: Math.floor(h / 26) }).map((_, k) => (
            <rect key={k} x={x + 6} y={560 - h + 16 + k * 26} width={w - 12} height={3} fill="#e0f2fe" opacity={0.35} />
          ))}
          {i % 3 === 1 && <polygon points={`${x + w / 2 - 6},${560 - h} ${x + w / 2},${560 - h - 70} ${x + w / 2 + 6},${560 - h}`} fill="#dbeafe" />}
          {i % 4 === 0 && <ellipse cx={x + w / 2} cy={560 - h} rx={w / 2} ry={10} fill="#e0f2fe" opacity={0.8} />}
        </g>
      ))}
      {/* cúpula de vidro central */}
      <ellipse cx="610" cy="560" rx="170" ry="120" fill="url(#domeG)" />
      {Array.from({ length: 7 }).map((_, i) => (
        <path key={i} d={`M ${450 + i * 53} 560 Q 610 ${410 - Math.abs(3 - i) * 4} ${770 - i * 53} 560`} fill="none" stroke="#e0f2fe" strokeOpacity="0.55" strokeWidth="2" />
      ))}
      <path d="M440 520 Q 610 470 780 520" fill="none" stroke="#e0f2fe" strokeOpacity="0.55" strokeWidth="2" />
      {/* monotrilho */}
      <path d="M0 470 Q 360 430 720 470 T 1440 450" fill="none" stroke="#e0f2fe" strokeWidth="6" opacity="0.7" />
      <rect x="980" y="440" width="90" height="16" rx="8" fill="#f8fafc" />
      <rect x="990" y="444" width="70" height="6" rx="3" fill="#38bdf8" />
      {/* carro voador */}
      <g transform="translate(1040 120) rotate(-8)">
        <ellipse cx="0" cy="0" rx="58" ry="14" fill="#e2e8f0" />
        <ellipse cx="-6" cy="-8" rx="26" ry="12" fill="#7dd3fc" />
        <ellipse cx="44" cy="2" rx="10" ry="4" fill="#fde68a" />
        <ellipse cx="-40" cy="10" rx="16" ry="4" fill="#38bdf8" opacity="0.8" />
      </g>
      {/* rio e margens verdes */}
      <rect x="0" y="555" width="1440" height="80" fill="url(#water)" />
      <path d="M0 560 Q 300 540 520 575 L 0 600 Z" fill="#22c55e" />
      <path d="M1440 560 Q 1100 540 860 578 L 1440 600 Z" fill="#22c55e" />
      {[40, 90, 140, 1300, 1360, 1410].map((x) => (
        <g key={x}>
          <rect x={x - 3} y={545} width={6} height={20} fill="#92400e" />
          <circle cx={x} cy={538} r={18} fill="#16a34a" />
          <circle cx={x - 6} cy={532} r={9} fill="#4ade80" />
        </g>
      ))}
      <rect x="0" y="0" width="1440" height="620" fill="url(#haze)" />
    </svg>
  );
}

export function Logo({ globe = false }: { globe?: boolean }) {
  return (
    <div className="logo-wrap">
      <svg className="logo-globe" viewBox="0 0 400 300" aria-hidden>
        <defs>
          <radialGradient id="lg" cx="35%" cy="30%" r="80%">
            <stop offset="0%" stopColor="#93c5fd" />
            <stop offset="60%" stopColor="#2563eb" />
            <stop offset="100%" stopColor="#1e3a8a" />
          </radialGradient>
          <linearGradient id="ring" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#fde047" />
            <stop offset="100%" stopColor="#f97316" />
          </linearGradient>
        </defs>
        {globe && <circle cx="200" cy="150" r="118" fill="url(#lg)" />}
        {globe && <path d="M110 110 Q140 80 175 95 Q190 120 165 135 Q140 150 120 140 Z M220 70 Q265 65 290 100 Q280 125 250 118 Q228 105 220 70 Z M250 190 Q285 180 292 205 Q270 235 245 222 Z M100 180 Q120 170 135 190 Q120 210 105 200 Z" fill="#4ade80" opacity="0.9" />}
        {globe && <ellipse cx="200" cy="160" rx="190" ry="52" fill="none" stroke="url(#ring)" strokeWidth="10" transform="rotate(-12 200 160)" />}
        {/* gráfico de barras com seta */}
        <g transform="translate(300 40)">
          <rect x="0" y="40" width="16" height="30" rx="3" fill="#22c55e" stroke="#14532d" strokeWidth="2" />
          <rect x="22" y="22" width="16" height="48" rx="3" fill="#22c55e" stroke="#14532d" strokeWidth="2" />
          <rect x="44" y="4" width="16" height="66" rx="3" fill="#22c55e" stroke="#14532d" strokeWidth="2" />
          <path d="M-10 50 L20 20 L36 32 L70 -6" fill="none" stroke="#fbbf24" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M58 -8 L74 -10 L72 6" fill="none" stroke="#fbbf24" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </svg>
      <div className="logo">
        <div className="l1">INVEST</div>
        <div className="l2">WORLD</div>
      </div>
    </div>
  );
}
