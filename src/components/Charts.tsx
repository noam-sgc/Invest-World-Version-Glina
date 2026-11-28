import { useId } from 'react';

export function LineChart({
  data,
  height = 120,
  color,
  showArea = true,
  labels = false,
  format = (v: number) => v.toFixed(2),
}: {
  data: number[];
  height?: number;
  color?: string;
  showArea?: boolean;
  labels?: boolean;
  format?: (v: number) => string;
}) {
  const id = useId().replace(/:/g, '');
  if (data.length < 2) return <div style={{ height }} className="center muted small">Sem dados suficientes ainda</div>;
  const w = 300;
  const pad = labels ? 4 : 2;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const up = data[data.length - 1] >= data[0];
  const c = color ?? (up ? '#16a34a' : '#dc2626');
  const pts = data.map((v, i) => [pad + (i / (data.length - 1)) * (w - pad * 2), pad + (1 - (v - min) / range) * (height - pad * 2 - (labels ? 14 : 0))]);
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  const area = `${d} L${pts[pts.length - 1][0]},${height} L${pts[0][0]},${height} Z`;
  return (
    <svg viewBox={`0 0 ${w} ${height}`} width="100%" height={height} preserveAspectRatio="none" role="img" aria-label="Gráfico de preço">
      <defs>
        <linearGradient id={`g${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={c} stopOpacity="0.35" />
          <stop offset="100%" stopColor={c} stopOpacity="0" />
        </linearGradient>
      </defs>
      {showArea && <path d={area} fill={`url(#g${id})`} />}
      <path d={d} fill="none" stroke={c} strokeWidth="2.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
      {labels && (
        <>
          <text x={w - 2} y={10} textAnchor="end" fontSize="10" fill="#64748b">{format(max)}</text>
          <text x={w - 2} y={height - 2} textAnchor="end" fontSize="10" fill="#64748b">{format(min)}</text>
        </>
      )}
    </svg>
  );
}

export function Sparkline({ data, width = 70, height = 26 }: { data: number[]; width?: number; height?: number }) {
  if (data.length < 2) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const r = max - min || 1;
  const d = data.map((v, i) => `${i ? 'L' : 'M'}${((i / (data.length - 1)) * width).toFixed(1)},${(2 + (1 - (v - min) / r) * (height - 4)).toFixed(1)}`).join(' ');
  const up = data[data.length - 1] >= data[0];
  return (
    <svg width={width} height={height} aria-hidden>
      <path d={d} fill="none" stroke={up ? '#16a34a' : '#dc2626'} strokeWidth="2" />
    </svg>
  );
}

export function Donut({ parts, size = 120, thickness = 22, center }: { parts: { label: string; value: number; color: string }[]; size?: number; thickness?: number; center?: React.ReactNode }) {
  const total = parts.reduce((a, p) => a + Math.max(0, p.value), 0) || 1;
  const r = (size - thickness) / 2;
  const C = 2 * Math.PI * r;
  let acc = 0;
  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#e2e8f0" strokeWidth={thickness} />
        {parts.filter((p) => p.value > 0).map((p) => {
          const len = (p.value / total) * C;
          const el = <circle key={p.label} cx={size / 2} cy={size / 2} r={r} fill="none" stroke={p.color} strokeWidth={thickness} strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-acc} />;
          acc += len;
          return el;
        })}
      </svg>
      {center && <div className="center" style={{ position: 'absolute', inset: 0, flexDirection: 'column', textAlign: 'center' }}>{center}</div>}
    </div>
  );
}

export function Bars({ data, height = 90, color = '#3b82f6' }: { data: { label: string; value: number }[]; height?: number; color?: string }) {
  const max = Math.max(1, ...data.map((d) => Math.abs(d.value)));
  const hasNeg = data.some((d) => d.value < 0);
  const zero = hasNeg ? height / 2 : height;
  return (
    <svg viewBox={`0 0 ${data.length * 20} ${height + 14}`} width="100%" height={height + 14} preserveAspectRatio="none">
      {data.map((d, i) => {
        const h = (Math.abs(d.value) / max) * (hasNeg ? height / 2 : height);
        const y = d.value >= 0 ? zero - h : zero;
        return (
          <g key={i}>
            <rect x={i * 20 + 3} y={y} width={14} height={Math.max(1, h)} rx={3} fill={d.value >= 0 ? color : '#ef4444'} />
            <text x={i * 20 + 10} y={height + 12} fontSize="8" textAnchor="middle" fill="#64748b">{d.label}</text>
          </g>
        );
      })}
      {hasNeg && <line x1={0} x2={data.length * 20} y1={zero} y2={zero} stroke="#94a3b8" strokeWidth={0.5} />}
    </svg>
  );
}

/** Várias séries na mesma escala (para comparações justas). */
export function MultiLine({ series, height = 120, format = (v: number) => v.toFixed(0) }: { series: { data: number[]; color: string; label?: string }[]; height?: number; format?: (v: number) => string }) {
  const all = series.flatMap((s) => s.data);
  if (all.length < 2) return null;
  const w = 300;
  const min = Math.min(...all);
  const max = Math.max(...all);
  const r = max - min || 1;
  return (
    <svg viewBox={`0 0 ${w} ${height}`} width="100%" height={height} preserveAspectRatio="none" role="img" aria-label="Comparação">
      {series.map((s, k) => {
        const d = s.data.map((v, i) => `${i ? 'L' : 'M'}${((i / Math.max(1, s.data.length - 1)) * (w - 4) + 2).toFixed(1)},${(4 + (1 - (v - min) / r) * (height - 18)).toFixed(1)}`).join(' ');
        return <path key={k} d={d} fill="none" stroke={s.color} strokeWidth="2.5" vectorEffect="non-scaling-stroke" />;
      })}
      <text x={w - 2} y={10} textAnchor="end" fontSize="10" fill="#64748b">{format(max)}</text>
      <text x={w - 2} y={height - 2} textAnchor="end" fontSize="10" fill="#64748b">{format(min)}</text>
    </svg>
  );
}
