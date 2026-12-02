import { useMemo, useState } from 'react';
import { earn } from './earn';

interface Entry { word: string; clue: string }
const DEFAULT: Entry[] = [
  { word: 'COTA', clue: 'Um "pedacinho" de um fundo de investimento, como uma fatia de pizza.' },
  { word: 'TOKEN', clue: 'Registro digital de algo do mundo real; funciona como um certificado digital.' },
  { word: 'TOKENIZADA', clue: 'Cota que virou um token e pode ser negociada pela internet em pedacinhos menores.' },
  { word: 'OFFSHORE', clue: 'Conta ou empresa aberta em outro país, de forma legal.' },
  { word: 'CARTEIRA', clue: 'Onde ficam reunidos todos os seus ativos.' },
  { word: 'CORRETORA', clue: 'Instituição por onde você compra e vende ativos.' },
];

interface Placed { word: string; clue: string; r: number; c: number; dir: 'h' | 'v'; n: number }

/** Posiciona as palavras cruzando letras em comum (primeira na horizontal, as demais cruzando). */
function build(entries: Entry[]): { placed: Placed[]; rows: number; cols: number } {
  const words = entries.map((e) => ({ ...e, word: e.word.toUpperCase().replace(/[^A-Z]/g, '') })).filter((e) => e.word.length > 1).sort((a, b) => b.word.length - a.word.length);
  const grid = new Map<string, string>();
  const placed: Placed[] = [];
  const key = (r: number, c: number) => `${r},${c}`;
  const fits = (w: string, r: number, c: number, dir: 'h' | 'v') => {
    let cross = 0;
    for (let i = 0; i < w.length; i++) {
      const rr = dir === 'v' ? r + i : r; const cc = dir === 'h' ? c + i : c;
      const g = grid.get(key(rr, cc));
      if (g && g !== w[i]) return -1;
      if (g) cross++;
      else if (dir === 'h' ? (grid.has(key(rr - 1, cc)) || grid.has(key(rr + 1, cc))) : (grid.has(key(rr, cc - 1)) || grid.has(key(rr, cc + 1)))) return -1;
    }
    const before = dir === 'h' ? key(r, c - 1) : key(r - 1, c); const after = dir === 'h' ? key(r, c + w.length) : key(r + w.length, c);
    if (grid.has(before) || grid.has(after)) return -1;
    return cross;
  };
  const put = (e: Entry, r: number, c: number, dir: 'h' | 'v') => { for (let i = 0; i < e.word.length; i++) grid.set(key(dir === 'v' ? r + i : r, dir === 'h' ? c + i : c), e.word[i]); placed.push({ ...e, r, c, dir, n: 0 }); };
  words.forEach((e, idx) => {
    if (idx === 0) { put(e, 0, 0, 'h'); return; }
    let best: [number, number, 'h' | 'v'] | null = null; let bc = 0;
    for (let r = -14; r <= 14; r++) for (let c = -14; c <= 14; c++) for (const dir of ['h', 'v'] as const) {
      const x = fits(e.word, r, c, dir);
      if (x > bc) { bc = x; best = [r, c, dir]; }
    }
    if (best) put(e, best[0], best[1], best[2]);
    else { const maxR = Math.max(...placed.map((p) => (p.dir === 'v' ? p.r + p.word.length : p.r + 1))); put(e, maxR + 1, 0, 'h'); }
  });
  const minR = Math.min(...placed.map((p) => p.r)); const minC = Math.min(...placed.map((p) => p.c));
  placed.forEach((p) => { p.r -= minR; p.c -= minC; });
  placed.sort((a, b) => a.r - b.r || a.c - b.c).forEach((p, i) => (p.n = i + 1));
  const rows = Math.max(...placed.map((p) => (p.dir === 'v' ? p.r + p.word.length : p.r + 1)));
  const cols = Math.max(...placed.map((p) => (p.dir === 'h' ? p.c + p.word.length : p.c + 1)));
  return { placed, rows, cols };
}

/** Cruzadinha editável dos conceitos importantes: dá para trocar as palavras e as dicas. */
export default function Cruzadinha() {
  const [entries, setEntries] = useState<Entry[]>(DEFAULT);
  const [editing, setEditing] = useState(false);
  const [vals, setVals] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const [paid, setPaid] = useState(false);
  const { placed, rows, cols } = useMemo(() => build(entries), [entries]);
  const solution = useMemo(() => { const m: Record<string, string> = {}; placed.forEach((p) => { for (let i = 0; i < p.word.length; i++) m[`${p.dir === 'v' ? p.r + i : p.r},${p.dir === 'h' ? p.c + i : p.c}`] = p.word[i]; }); return m; }, [placed]);
  const starts = useMemo(() => { const m: Record<string, number> = {}; placed.forEach((p) => (m[`${p.r},${p.c}`] = p.n)); return m; }, [placed]);
  const allRight = Object.keys(solution).every((k) => (vals[k] ?? '') === solution[k]);
  const check = () => { setChecked(true); if (allRight && !paid) { setPaid(true); earn(150, 'Cruzadinha completa!'); } };

  if (editing) {
    return (
      <div className="col" style={{ gap: 6 }}>
        <b>✏️ Editar palavras e dicas</b>
        {entries.map((e, i) => (
          <div key={i} className="row" style={{ gap: 4 }}>
            <input className="input" style={{ width: 130 }} value={e.word} aria-label={`Palavra ${i + 1}`} onChange={(ev) => setEntries(entries.map((x, k) => (k === i ? { ...x, word: ev.target.value } : x)))} />
            <input className="input grow" value={e.clue} aria-label={`Dica ${i + 1}`} onChange={(ev) => setEntries(entries.map((x, k) => (k === i ? { ...x, clue: ev.target.value } : x)))} />
            <button className="btn xs ghost" aria-label="Remover" onClick={() => setEntries(entries.filter((_, k) => k !== i))}>🗑</button>
          </div>
        ))}
        <div className="row" style={{ gap: 6 }}>
          <button className="btn sm ghost" onClick={() => setEntries([...entries, { word: '', clue: '' }])}>+ palavra</button>
          <button className="btn sm yellow" onClick={() => { setVals({}); setChecked(false); setPaid(false); setEditing(false); }}>Montar cruzadinha</button>
        </div>
      </div>
    );
  }
  return (
    <div className="col" style={{ gap: 8 }}>
      <div className="row" style={{ gap: 6, alignItems: 'center' }}>
        <b className="grow">🧩 Cruzadinha dos conceitos importantes</b>
        <button className="btn xs ghost" onClick={() => setEditing(true)}>✏️ Editar palavras</button>
      </div>
      <div className="cw-grid" style={{ gridTemplateColumns: `repeat(${cols}, 30px)` }}>
        {Array.from({ length: rows * cols }, (_, i) => {
          const r = Math.floor(i / cols); const c = i % cols; const k = `${r},${c}`;
          if (!solution[k]) return <span key={k} className="cw-blank" />;
          const v = vals[k] ?? '';
          const cls = checked ? (v === solution[k] ? 'ok' : v ? 'bad' : '') : '';
          return (
            <label key={k} className={`cw-cell ${cls}`}>
              {starts[k] && <sup>{starts[k]}</sup>}
              <input maxLength={1} value={v} aria-label={`Linha ${r + 1} coluna ${c + 1}`} onChange={(e) => { setChecked(false); setVals({ ...vals, [k]: e.target.value.toUpperCase().slice(-1) }); }} />
            </label>
          );
        })}
      </div>
      <ol className="small" style={{ margin: 0, paddingLeft: 18 }}>
        {placed.map((p) => <li key={p.n} value={p.n}><b>{p.dir === 'h' ? '→' : '↓'}</b> {p.clue} <span className="tiny muted">({p.word.length} letras)</span></li>)}
      </ol>
      <div className="row" style={{ gap: 6 }}>
        <button className="btn yellow" onClick={check}>Conferir</button>
        {checked && <span className="small">{allRight ? '🎉 Tudo certo! +150 para investir.' : 'Corrija as letras em vermelho e confira de novo.'}</span>}
      </div>
    </div>
  );
}
